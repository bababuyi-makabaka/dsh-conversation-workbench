/**
 * Host half of the workbench: authenticated read-only routes that derive a
 * conversation's files from its Session log, enrich them with live filesystem
 * metadata, and stream only files that derivation proved belong to the log.
 */
import { createReadStream } from 'node:fs'
import { realpath as realPath, stat as statFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import {
  buildFileIndex, CATEGORY_ORDER, extensionOf, isPdfName, isTextPreviewName,
  prettyModelName,
} from './extract.js'

const LIST_PATH = '/api/workbench.list'
const ASSET_PATH = '/api/workbench.asset'
const OPEN_PATH = '/api/workbench.open'

const RASTER_MIME = new Map(Object.entries({
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', jfif: 'image/jpeg', webp: 'image/webp',
  gif: 'image/gif', bmp: 'image/bmp', avif: 'image/avif', ico: 'image/x-icon',
}))
const SAFE_RASTER_MEDIA = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])

const NO_STORE = { 'Cache-Control': 'no-store' }

function jsonError(status, code, message) {
  return Response.json({ error: code, message }, { status, headers: NO_STORE })
}

function isAbort(error, signal) {
  return signal?.aborted === true || error?.name === 'AbortError'
}

function isMissingSession(error) {
  const code = typeof error?.code === 'string' ? error.code : ''
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /not[-_ ]?found/i.test(code) || /session.*not[-_ ]?found|not[-_ ]?found.*session|no such session|session does not exist/i.test(message)
}

function pathKey(absPath) {
  const normalized = path.normalize(absPath)
  return /^[a-zA-Z]:[\\/]/.test(normalized) ? normalized.toLowerCase() : normalized
}

function isPathInside(child, root) {
  const rel = path.relative(root, child)
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel))
}

/** Resolve a path to its canonical file location at indexing time. */
async function canonicalRegularFile(absPath) {
  if (typeof absPath !== 'string' || absPath === '') return null
  try {
    const real = await realPath(absPath)
    const info = await statFile(real)
    return info.isFile() ? { realPath: real, info } : null
  } catch {
    return null
  }
}

/** A workspace-backed item is only usable while its path still resolves to the indexed file. */
async function verifiedCurrentFile(item) {
  if (!item || item.storage !== 'file' || typeof item.path !== 'string' || typeof item._realPath !== 'string') return null
  try {
    const current = await realPath(item.path)
    if (pathKey(current) !== pathKey(item._realPath)) return null
    const info = await statFile(current)
    return info.isFile() ? { realPath: current, info } : null
  } catch {
    return null
  }
}

function previewKindFor(name, attachmentKind) {
  const ext = extensionOf(name)
  if (RASTER_MIME.has(ext)) return 'image'
  if (attachmentKind === 'image' && ext === '') return 'image'
  if (isPdfName(name)) return 'pdf'
  if (isTextPreviewName(name)) return 'text'
  return 'none'
}

function displayPathFor(absPath, cwd) {
  if (!absPath) return null
  if (!cwd) return absPath
  const rel = path.relative(cwd, absPath)
  if (rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel)) {
    return rel.split(path.sep).join('/')
  }
  return absPath
}

function ownerPublic(owner) {
  if (!owner || owner.kind === 'user') return { kind: 'user', provider: '', model: '', label: '' }
  const model = typeof owner.model === 'string' ? owner.model : ''
  return {
    kind: 'model', provider: typeof owner.provider === 'string' ? owner.provider : '', model,
    label: model && model !== 'unknown' ? (owner.label || prettyModelName(model)) : '',
  }
}

function contentDisposition(disposition, name) {
  const safeName = String(name || 'file').replace(/[\r\n]/g, ' ')
  const ascii = safeName.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_').slice(0, 150) || 'file'
  return `${disposition}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(safeName)}`
}

function baseHeaders(item, disposition, size) {
  const ext = item.ext || ''
  let type
  if (disposition === 'attachment') type = 'application/octet-stream'
  else if (item.previewKind === 'image') {
    type = (item._attachmentKind === 'image' && SAFE_RASTER_MEDIA.has(item._attachment?.mediaType))
      ? item._attachment.mediaType
      : (RASTER_MIME.get(ext) ?? 'application/octet-stream')
  } else if (item.previewKind === 'pdf') type = 'application/pdf'
  else type = 'text/plain; charset=utf-8'

  const headers = {
    'Content-Type': type,
    'Content-Disposition': contentDisposition(disposition, item.name),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': disposition === 'attachment' ? 'private, no-store' : 'private, max-age=30',
    'Accept-Ranges': 'none',
  }
  if (disposition === 'inline' && type.startsWith('text/plain')) {
    headers['Content-Security-Policy'] = "default-src 'none'; sandbox"
  }
  if (typeof size === 'number' && Number.isFinite(size) && size >= 0) headers['Content-Length'] = String(size)
  return headers
}

function iterableToWebStream(iterable) {
  let iterator = null
  return new ReadableStream({
    async pull(controller) {
      try {
        if (iterator === null) iterator = iterable[Symbol.asyncIterator]()
        const { value, done } = await iterator.next()
        if (done) controller.close()
        else controller.enqueue(value instanceof Uint8Array ? value : new Uint8Array(value))
      } catch (error) {
        controller.error(error)
      }
    },
    async cancel() {
      try { await iterator?.return?.() } catch { /* stream already failed */ }
    },
  })
}

/**
 * Build the workbench service around one Host context.
 * @param {any} ctx Host Cordis context (or a minimal test double).
 * @param {{ cacheTtlMs?: number, cacheMax?: number }} [config]
 */
export function createWorkbenchService(ctx, config = {}) {
  const ttl = Number.isFinite(config.cacheTtlMs) ? Math.max(0, config.cacheTtlMs) : 30_000
  const maxEntries = Number.isFinite(config.cacheMax) ? Math.max(1, config.cacheMax) : 48
  const cache = new Map()
  const inflight = new Map()

  /**
   * Optional services must be read through ctx.get: Cordis throws on a direct
   * property read when the service was not declared in this plugin's inject.
   */
  const service = (key) => {
    try {
      if (typeof ctx?.get === 'function') {
        const value = ctx.get(key)
        if (value !== undefined && value !== null) return value
      }
    } catch { /* fall through to a plain test double */ }
    try {
      return ctx && typeof ctx === 'object' && key in ctx ? ctx[key] : undefined
    } catch {
      return undefined
    }
  }

  function cacheSet(sessionId, entry) {
    cache.delete(sessionId)
    cache.set(sessionId, entry)
    while (cache.size > maxEntries) {
      const oldest = cache.keys().next().value
      if (oldest === undefined) break
      cache.delete(oldest)
    }
  }

  function getCached(sessionId) {
    const entry = cache.get(sessionId)
    if (!entry) return null
    if (entry.expiresAt <= Date.now()) { cache.delete(sessionId); return null }
    return entry
  }

  async function enrich(rawItem, cwd, workspaceReal) {
    let file = null
    if (rawItem.path) {
      file = await canonicalRegularFile(rawItem.path)
      if (file) {
        const mentionOnly = rawItem.evidence.length === 1 && rawItem.evidence[0] === 'mention'
        // A model-authored Markdown link is weak evidence: only workspace files may rely on it alone.
        if (mentionOnly && !(workspaceReal && isPathInside(file.realPath, workspaceReal))) return null
      }
    }
    const fileInfo = file ? file.info : null
    const hasAttachment = rawItem.attachment !== null && rawItem.attachment !== undefined
    // Mentions and turn-change entries never survive when no file or attachment backs them.
    if (!fileInfo && !hasAttachment && rawItem.ownerConfidence < 2) return null
    let storage = 'none'
    let available = false
    let size = null
    let mtimeMs = null
    if (fileInfo) {
      storage = 'file'; available = true; size = fileInfo.size; mtimeMs = fileInfo.mtimeMs
    } else if (hasAttachment) {
      storage = 'attachment'; available = true; size = typeof rawItem.attachment.bytes === 'number' ? rawItem.attachment.bytes : null
    }
    const previewKind = available ? previewKindFor(rawItem.name, rawItem.attachmentKind) : 'none'
    return {
      id: rawItem.id,
      name: rawItem.name,
      ext: rawItem.ext,
      category: rawItem.category,
      origin: rawItem.origin,
      ownerKey: rawItem.owner.key,
      owner: ownerPublic(rawItem.owner),
      contributors: (rawItem.contributors ?? []).filter(owner => owner.kind === 'model' && owner.key !== rawItem.owner.key).map(ownerPublic),
      path: rawItem.path ?? null,
      displayPath: rawItem.path ? displayPathFor(rawItem.path, cwd) : null,
      description: rawItem.description ?? null,
      evidence: rawItem.evidence,
      toolNames: rawItem.toolNames,
      firstSeq: rawItem.firstSeq,
      lastSeq: rawItem.lastSeq,
      firstTime: rawItem.firstTime,
      lastTime: rawItem.lastTime,
      turn: rawItem.turn,
      storage,
      available,
      pathMissing: !fileInfo && rawItem.path !== null,
      size,
      mtimeMs,
      previewKind,
      _attachment: rawItem.attachment,
      _attachmentKind: rawItem.attachmentKind,
      _ownerConfidence: rawItem.ownerConfidence,
      _realPath: file ? file.realPath : null,
    }
  }

  function compose(sessionId, cwd, enrichedItems) {
    const groups = new Map()
    const byId = new Map()
    for (const item of enrichedItems) {
      if (!item) continue
      byId.set(item.id, item)
      let group = groups.get(item.ownerKey)
      if (!group) {
        group = {
          key: item.ownerKey,
          kind: item.owner.kind,
          provider: item.owner.kind === 'model' ? item.owner.provider : '',
          model: item.owner.kind === 'model' ? item.owner.model : '',
          label: item.owner.kind === 'model' ? (item.owner.label || item.owner.model) : '',
          items: [],
          _firstSeq: item.firstSeq,
          _rank: item.owner.kind === 'user' ? -1 : Infinity,
        }
        groups.set(item.ownerKey, group)
      }
      group.items.push(item)
      group._rank = Math.min(group._rank, item.firstSeq)
    }
    const categoryRank = new Map(CATEGORY_ORDER.map((id, index) => [id, index]))
    const orderedGroups = [...groups.values()].sort((a, b) => {
      if (a.kind === 'user' && b.kind !== 'user') return -1
      if (b.kind === 'user' && a.kind !== 'user') return 1
      return a._rank - b._rank
    })
    let total = 0
    let userCount = 0
    const publicGroups = orderedGroups.map((group) => {
      group.items.sort((a, b) => (categoryRank.get(a.category) ?? 99) - (categoryRank.get(b.category) ?? 99)
        || b.firstSeq - a.firstSeq || a.name.localeCompare(b.name))
      total += group.items.length
      if (group.kind === 'user') userCount += group.items.length
      return {
        key: group.key,
        kind: group.kind,
        provider: group.provider,
        model: group.model,
        label: group.label,
        count: group.items.length,
        items: group.items.map(({ _attachment, _attachmentKind, _ownerConfidence, _realPath, ...item }) => item),
      }
    })
    let canOpen = false
    try {
      const desktopFiles = service('desktopFiles')
      canOpen = desktopFiles?.hostDesktop?.().available === true
    } catch { canOpen = false }
    return {
      result: {
        sessionId,
        generatedAt: Date.now(),
        total,
        userCount,
        modelCount: total - userCount,
        canOpen,
        groups: publicGroups,
      },
      byId,
    }
  }

  function liveSequence(sessionId) {
    try {
      const sessions = service('sessions')
      const live = sessions && typeof sessions.get === 'function' ? sessions.get(sessionId) : undefined
      return typeof live?.seq === 'number' && Number.isFinite(live.seq) ? live.seq : null
    } catch {
      return null
    }
  }

  async function build(sessionId) {
    const query = service('sessionQuery')
    if (!query || typeof query.readSession !== 'function') {
      const error = new Error('Session query service unavailable')
      error.code = 'WORKBENCH_SESSION_QUERY_UNAVAILABLE'
      throw error
    }
    const snapshot = await query.readSession(sessionId)
    const events = Array.isArray(snapshot?.events) ? snapshot.events : []
    const header = snapshot?.session ?? snapshot?.header ?? { id: sessionId }
    const changes = service('workspaceChanges')
    const raw = buildFileIndex(events, header, {
      workspaceSummary: changes && typeof changes.summary === 'function'
        ? (seq) => changes.summary(sessionId, seq)
        : undefined,
    })
    let workspaceReal = null
    if (raw.cwd) {
      try { workspaceReal = await realPath(raw.cwd) } catch { workspaceReal = raw.cwd }
    }
    const enriched = await Promise.all(raw.items.map(item => enrich(item, raw.cwd, workspaceReal)))
    const composed = compose(sessionId, raw.cwd, enriched)
    let lastSeq = -1
    for (const event of events) {
      if (typeof event?.seq === 'number' && event.seq > lastSeq) lastSeq = event.seq
    }
    // Session.seq is the next sequence number (log length), not the last event's seq.
    return { ...composed, asOfSeq: lastSeq + 1 }
  }

  async function getFresh(sessionId) {
    const pending = inflight.get(sessionId)
    if (pending) return await pending
    const promise = build(sessionId).then((entry) => {
      const stored = { ...entry, expiresAt: Date.now() + ttl }
      cacheSet(sessionId, stored)
      return stored
    }).finally(() => {
      if (inflight.get(sessionId) === promise) inflight.delete(sessionId)
    })
    inflight.set(sessionId, promise)
    return await promise
  }

  async function getListEntry(sessionId, forceFresh) {
    if (!forceFresh) {
      const cached = getCached(sessionId)
      if (cached) {
        const liveSeq = liveSequence(sessionId)
        // A live Session's sequence is a cheap invalidation witness; stored Sessions use the short TTL.
        if (liveSeq === null || liveSeq === cached.asOfSeq) return cached
      }
    }
    return await getFresh(sessionId)
  }

  async function handleList(request) {
    try {
      const params = new URL(request.url).searchParams
      const sessionId = params.get('sessionId')?.trim() ?? ''
      if (sessionId === '' || sessionId.length > 300) return jsonError(400, 'bad-session-id', 'A sessionId query parameter is required.')
      const entry = await getListEntry(sessionId, params.get('fresh') === '1')
      request.signal?.throwIfAborted?.()
      return Response.json(entry.result, { headers: NO_STORE })
    } catch (error) {
      if (isAbort(error, request.signal)) return new Response(null, { status: 499 })
      if (isMissingSession(error)) return jsonError(404, 'session-not-found', 'This session was not found.')
      return jsonError(500, 'workbench-unavailable', 'The workbench could not read this session.')
    }
  }

  function attachmentReadError(error, signal) {
    if (isAbort(error, signal)) return new Response(null, { status: 499 })
    return jsonError(404, 'file-unavailable', 'The attached file is no longer available.')
  }

  async function serveAttachment(item, disposition, request) {
    const attachments = service('attachments')
    if (!attachments) return jsonError(503, 'attachments-unavailable', 'The attachment service is unavailable.')
    const ref = item._attachment
    if (!ref) return jsonError(404, 'file-unavailable', 'The file is no longer available.')
    try {
      if (item._attachmentKind === 'image') {
        if (typeof attachments.readImage !== 'function') return jsonError(503, 'attachments-unavailable', 'Image attachments cannot be read here.')
        const stored = await attachments.readImage(ref, request.signal)
        const bytes = stored?.data instanceof Uint8Array ? stored.data : new Uint8Array(stored?.data ?? [])
        const headers = baseHeaders(item, disposition, bytes.byteLength)
        return new Response(bytes, { status: 200, headers })
      }
      if (typeof attachments.readFileStream !== 'function') return jsonError(503, 'attachments-unavailable', 'File attachments cannot be read here.')
      const stream = attachments.readFileStream(ref, request.signal)
      const headers = baseHeaders(item, disposition, null)
      return new Response(iterableToWebStream(stream), { status: 200, headers })
    } catch (error) {
      return attachmentReadError(error, request.signal)
    }
  }

  async function handleAsset(request) {
    const params = new URL(request.url).searchParams
    const sessionId = params.get('sessionId')?.trim() ?? ''
    const itemId = params.get('id')?.trim() ?? ''
    if (sessionId === '' || itemId === '' || sessionId.length > 300 || itemId.length > 120) {
      return jsonError(400, 'bad-coordinates', 'sessionId and id are required.')
    }
    const wanted = params.get('disposition') === 'attachment' ? 'attachment' : 'inline'
    try {
      let entry = getCached(sessionId)
      let item = entry?.byId.get(itemId)
      if (!item) {
        entry = await getFresh(sessionId)
        item = entry.byId.get(itemId)
      }
      if (!item) return jsonError(404, 'file-not-in-session', 'This file is not part of the conversation.')
      if (!item.available) return jsonError(404, 'file-unavailable', 'This file is no longer available.')
      request.signal?.throwIfAborted?.()
      const disposition = wanted === 'inline' && item.previewKind === 'none' ? 'attachment' : wanted
      if (item.storage === 'file') {
        const current = await verifiedCurrentFile(item)
        if (!current) {
          if (item._attachment) return await serveAttachment(item, disposition, request)
          return jsonError(404, 'file-unavailable', 'This file no longer exists.')
        }
        const headers = baseHeaders(item, disposition, null)
        const body = Readable.toWeb(createReadStream(current.realPath))
        return new Response(body, { status: 200, headers })
      }
      return await serveAttachment(item, disposition, request)
    } catch (error) {
      if (isAbort(error, request.signal)) return new Response(null, { status: 499 })
      if (isMissingSession(error)) return jsonError(404, 'session-not-found', 'This session was not found.')
      return jsonError(500, 'workbench-unavailable', 'The file could not be served.')
    }
  }

  async function handleOpen(request) {
    const params = new URL(request.url).searchParams
    const sessionId = params.get('sessionId')?.trim() ?? ''
    const itemId = params.get('id')?.trim() ?? ''
    if (sessionId === '' || itemId === '' || sessionId.length > 300 || itemId.length > 120) {
      return jsonError(400, 'bad-coordinates', 'sessionId and id are required.')
    }
    try {
      const desktopFiles = service('desktopFiles')
      if (!desktopFiles || typeof desktopFiles.open !== 'function' || desktopFiles.hostDesktop?.().available !== true) {
        return jsonError(409, 'desktop-unavailable', 'No Host desktop is available to open files.')
      }
      const entry = getCached(sessionId) ?? await getFresh(sessionId)
      let item = entry.byId.get(itemId)
      if (!item) {
        const fresh = await getFresh(sessionId)
        item = fresh.byId.get(itemId)
      }
      if (!item) return jsonError(404, 'file-not-in-session', 'This file is not part of the conversation.')
      if (item.storage !== 'file' || !item.available) return jsonError(409, 'file-not-openable', 'Only existing workspace files can be opened here.')
      const current = await verifiedCurrentFile(item)
      if (!current) return jsonError(404, 'file-unavailable', 'This file no longer exists.')
      await desktopFiles.open({ path: current.realPath }, request.signal)
      return Response.json({ ok: true }, { headers: NO_STORE })
    } catch (error) {
      if (isAbort(error, request.signal)) return new Response(null, { status: 499 })
      if (isMissingSession(error)) return jsonError(404, 'session-not-found', 'This session was not found.')
      return jsonError(409, 'open-failed', 'The file could not be opened in its default application.')
    }
  }

  function clearCache() { cache.clear() }

  return { handleList, handleAsset, handleOpen, clearCache }
}

export { LIST_PATH, ASSET_PATH, OPEN_PATH }
