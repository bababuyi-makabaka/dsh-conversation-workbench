/**
 * Pure, durable derivation of the files a conversation exchanged: user-sent
 * attachments plus files produced by model tools, image generation, explicit
 * `present` deliveries, and model-authored file links.
 *
 * This module uses only Node built-ins and folds Session events; it never reads
 * the workspace or trusts presentation text as proof of a file's existence.
 */
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

export const CATEGORY_ORDER = [
  'image', 'word', 'presentation', 'spreadsheet', 'pdf', 'text', 'data', 'code',
  'audio', 'video', 'archive', 'other',
]

const EXT_CATEGORY = new Map(Object.entries({
  // Images
  png: 'image', jpg: 'image', jpeg: 'image', webp: 'image', gif: 'image', bmp: 'image',
  svg: 'image', tif: 'image', tiff: 'image', ico: 'image', heic: 'image', heif: 'image',
  avif: 'image', jfif: 'image', psd: 'image',
  // Word-processing documents
  doc: 'word', docx: 'word', docm: 'word', dotx: 'word', rtf: 'word', odt: 'word',
  wps: 'word', pages: 'word',
  // Presentations
  ppt: 'presentation', pptx: 'presentation', pptm: 'presentation', ppsx: 'presentation',
  odp: 'presentation', key: 'presentation', dps: 'presentation',
  // Spreadsheets
  xls: 'spreadsheet', xlsx: 'spreadsheet', xlsm: 'spreadsheet', xlsb: 'spreadsheet',
  xltx: 'spreadsheet', csv: 'spreadsheet', tsv: 'spreadsheet', ods: 'spreadsheet',
  numbers: 'spreadsheet',
  // PDF
  pdf: 'pdf',
  // Plain text and prose
  txt: 'text', md: 'text', markdown: 'text', mdx: 'text', rst: 'text', log: 'text',
  tex: 'text', adoc: 'text', org: 'text',
  // Data and configuration
  json: 'data', jsonl: 'data', ndjson: 'data', yaml: 'data', yml: 'data', toml: 'data',
  xml: 'data', ini: 'data', cfg: 'data', conf: 'data', env: 'data', properties: 'data',
  plist: 'data', sqlite: 'data', db: 'data', parquet: 'data', sql: 'data',
  // Source code and web pages
  js: 'code', mjs: 'code', cjs: 'code', jsx: 'code', ts: 'code', tsx: 'code',
  py: 'code', pyw: 'code', ipynb: 'code', c: 'code', h: 'code', cc: 'code', cpp: 'code',
  cxx: 'code', hpp: 'code', cs: 'code', java: 'code', kt: 'code', kts: 'code', go: 'code',
  rs: 'code', rb: 'code', php: 'code', swift: 'code', m: 'code', mm: 'code', lua: 'code',
  r: 'code', scala: 'code', dart: 'code', sh: 'code', bash: 'code', zsh: 'code',
  fish: 'code', ps1: 'code', psm1: 'code', bat: 'code', cmd: 'code', html: 'code',
  htm: 'code', css: 'code', scss: 'code', sass: 'code', less: 'code', vue: 'code',
  svelte: 'code', astro: 'code', graphql: 'code', gql: 'code', proto: 'code', cmake: 'code',
  makefile: 'code', dockerfile: 'code', gradle: 'code', sol: 'code', v: 'code',
  // Audio
  mp3: 'audio', wav: 'audio', flac: 'audio', aac: 'audio', ogg: 'audio', oga: 'audio',
  m4a: 'audio', opus: 'audio', wma: 'audio', aiff: 'audio', mid: 'audio', midi: 'audio',
  // Video
  mp4: 'video', m4v: 'video', mov: 'video', mkv: 'video', webm: 'video', avi: 'video',
  wmv: 'video', flv: 'video', mpg: 'video', mpeg: 'video', '3gp': 'video', ts: 'code',
  // Archives and disk images
  zip: 'archive', rar: 'archive', '7z': 'archive', tar: 'archive', gz: 'archive',
  tgz: 'archive', bz2: 'archive', xz: 'archive', zst: 'archive', lz4: 'archive',
  iso: 'archive', dmg: 'archive', cab: 'archive',
}))

const RASTER_IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif', 'jfif', 'ico'])
const PREVIEW_TEXT_EXTS = new Set([
  'txt', 'md', 'markdown', 'mdx', 'rst', 'log', 'tex', 'adoc', 'org', 'csv', 'tsv', 'svg',
  'json', 'jsonl', 'ndjson', 'yaml', 'yml', 'toml', 'xml', 'ini', 'cfg', 'conf', 'env', 'properties',
  'plist', 'sql', 'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'py', 'pyw', 'ipynb', 'c', 'h', 'cc',
  'cpp', 'cxx', 'hpp', 'cs', 'java', 'kt', 'kts', 'go', 'rs', 'rb', 'php', 'swift', 'm', 'mm',
  'lua', 'r', 'scala', 'dart', 'sh', 'bash', 'zsh', 'fish', 'ps1', 'psm1', 'bat', 'cmd', 'html',
  'htm', 'css', 'scss', 'sass', 'less', 'vue', 'svelte', 'astro', 'graphql', 'gql', 'proto',
  'cmake', 'makefile', 'dockerfile', 'gradle', 'sol', 'v',
])

/** Lower-case extension without the dot; dotfiles keep their whole name after the dot. */
export function extensionOf(name) {
  const base = String(name ?? '').split(/[\\/]/).pop() ?? ''
  const i = base.lastIndexOf('.')
  return i > 0 ? base.slice(i + 1).toLowerCase() : ''
}

/** Category for one filename. */
export function classifyFile(name) {
  return EXT_CATEGORY.get(extensionOf(name)) ?? 'other'
}

/** Whether a name is a raster image the browser can show in an <img>. */
export function isRasterImageName(name) {
  return RASTER_IMAGE_EXTS.has(extensionOf(name))
}

/** Whether a name is safe and useful to display as plain text inside the preview pane. */
export function isTextPreviewName(name) {
  return PREVIEW_TEXT_EXTS.has(extensionOf(name))
}

/** Whether a name should be previewed as PDF. */
export function isPdfName(name) {
  return extensionOf(name) === 'pdf'
}

const MODEL_WORD = new Map(Object.entries({
  deepseek: 'DeepSeek', gpt: 'GPT', glm: 'GLM', kimi: 'Kimi', qwen: 'Qwen', minimax: 'MiniMax',
  mimo: 'MiMo', claude: 'Claude', gemini: 'Gemini', grok: 'Grok', llama: 'Llama',
  mistral: 'Mistral', doubao: 'Doubao', ernie: 'ERNIE', hunyuan: 'Hunyuan', longcat: 'LongCat',
  image: 'Image', seedream: 'Seedream', wanx: 'Wanx', comfyui: 'ComfyUI', openai: 'OpenAI',
  anthropic: 'Anthropic', moonshot: 'Moonshot', zhipu: 'Zhipu', xai: 'xAI', hy: 'HY',
  ideogram: 'Ideogram', flux: 'FLUX', dall: 'DALL', banana: 'Banana',
  pro: 'Pro', flash: 'Flash', lite: 'Lite', mini: 'Mini', nano: 'Nano', max: 'Max',
  plus: 'Plus', turbo: 'Turbo', preview: 'Preview', free: 'Free', code: 'Code',
  edit: 'Edit', chat: 'Chat', sonnet: 'Sonnet', opus: 'Opus', haiku: 'Haiku',
}))

/** Human-friendly model label derived only from the recorded identifier. */
export function prettyModelName(id) {
  const value = String(id ?? '').trim()
  if (value === '' || value === 'unknown') return ''
  return value.split(/[-_\s/:]+/).filter(Boolean).map((raw) => {
    const lower = raw.toLowerCase()
    const known = MODEL_WORD.get(lower)
    if (known) return known
    if (/^v\d/i.test(raw)) return 'V' + raw.slice(1)
    if (/^\d/.test(raw)) return raw
    if (/^[a-z]{1,3}\d/i.test(raw)) return raw[0].toUpperCase() + raw.slice(1)
    return raw[0].toUpperCase() + raw.slice(1)
  }).join(' ')
}

const USER_OWNER = Object.freeze({ kind: 'user', key: 'user', label: '' })
const UNKNOWN_OWNER = Object.freeze({ kind: 'model', key: 'model:/unknown', provider: '', model: '', label: '' })

function makeOwner(provider, model) {
  const p = typeof provider === 'string' ? provider.trim() : ''
  const m = typeof model === 'string' ? model.trim() : ''
  if (!m || m === 'unknown') return null
  return { kind: 'model', provider: p, model: m, key: `model:${p}/${m}`, label: prettyModelName(m) }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function asFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function normalizeRef(raw) {
  if (!isRecord(raw) || typeof raw.attachmentId !== 'string' || raw.attachmentId === '') return null
  const ref = { attachmentId: raw.attachmentId }
  if (typeof raw.mediaType === 'string') ref.mediaType = raw.mediaType
  if (typeof raw.name === 'string' && raw.name !== '') ref.name = raw.name
  if (typeof raw.bytes === 'number' && Number.isFinite(raw.bytes)) ref.bytes = raw.bytes
  if (typeof raw.width === 'number' && Number.isFinite(raw.width)) ref.width = raw.width
  if (typeof raw.height === 'number' && Number.isFinite(raw.height)) ref.height = raw.height
  if (isRecord(raw.originalDimensions)) {
    const { width, height } = raw.originalDimensions
    if (typeof width === 'number' && typeof height === 'number') ref.originalDimensions = { width, height }
  }
  return ref
}

function displayNameFromRef(ref, kind, fallback) {
  if (ref && typeof ref.name === 'string' && ref.name.trim() !== '' && ref.name !== 'generated-image') {
    return ref.name.trim()
  }
  if (fallback) return fallback
  const short = ref ? ref.attachmentId.replace(/^sha256:/, '').slice(0, 10) : 'file'
  return kind === 'image' ? `image-${short}.png` : `file-${short}`
}

/** Resolve one recorded local path against the Session directory. */
export function resolveLocalPath(raw, cwd) {
  if (typeof raw !== 'string') return null
  let value = raw.trim()
  if (value === '') return null
  if (value.startsWith('<') && value.endsWith('>')) value = value.slice(1, -1).trim()
  if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1).trim()
  if (/^file:\/\//i.test(value)) {
    try { return path.normalize(fileURLToPath(value)) } catch { return null }
  }
  if (/^[a-zA-Z]:[\\/]/.test(value) || value.startsWith('\\\\') || value.startsWith('//')) return path.normalize(value)
  if (value.startsWith('/')) return path.normalize(value)
  if (path.isAbsolute(value)) return path.normalize(value)
  if (typeof cwd === 'string' && cwd.trim() !== '') return path.resolve(cwd, value)
  return null
}

function pathIdentity(absPath) {
  const normalized = path.normalize(absPath)
  return /^[a-zA-Z]:[\\/]/.test(normalized) ? normalized.toLowerCase() : normalized
}

function parseArgs(value) {
  if (isRecord(value)) return value
  if (typeof value !== 'string' || value.trim() === '') return {}
  try {
    const parsed = JSON.parse(value)
    return isRecord(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function textOfContent(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  let out = ''
  for (const block of content) {
    if (isRecord(block) && block.type === 'text' && typeof block.text === 'string') {
      out += block.text + '\n'
      if (out.length > 1024 * 1024) break
    }
  }
  return out
}

function imageBlocksOf(content) {
  if (!Array.isArray(content)) return []
  const refs = []
  for (const block of content) {
    if (isRecord(block) && block.type === 'image') {
      const ref = normalizeRef(block.attachment)
      if (ref) refs.push(ref)
    }
  }
  return refs
}

/** Pull Markdown link and image destinations that look like local files. */
export function extractMarkdownDestinations(text) {
  if (typeof text !== 'string' || text === '' || !text.includes('](')) return []
  // Links shown as code examples are not prose file references.
  const prose = text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\r\n]*`/g, ' ')
  const out = []
  const re = /!?\[[^\]\r\n]*\]\(\s*(<[^>\r\n]+>|[^)\r\n]+?)\s*\)/g
  let match
  while ((match = re.exec(prose)) !== null) {
    let dest = match[1].trim()
    if (dest.startsWith('<') && dest.endsWith('>')) dest = dest.slice(1, -1).trim()
    else dest = dest.split(/\s+(?:"[^"]*"|'[^']*')$/)[0].trim()
    if (dest === '' || dest.startsWith('#') || /^(?:https?|data|blob|mailto|javascript|dsh-resource):/i.test(dest)) continue
    if (dest.includes('://') && !/^file:\/\//i.test(dest)) continue
    // A fragment on a local file link (#L24) is not part of the path.
    const hash = dest.lastIndexOf('#')
    if (hash > 0 && !/^file:\/\//i.test(dest)) dest = dest.slice(0, hash)
    const looksLocal = /^file:\/\//i.test(dest) || /^[a-zA-Z]:[\\/]/.test(dest) || dest.startsWith('\\\\')
      || dest.includes('\\') || dest.includes('/') || /\.[a-zA-Z0-9]{1,10}$/.test(dest)
    if (!looksLocal) continue
    out.push(dest)
  }
  return out
}

/** Extract file targets from this repository's apply_patch dialect. */
export function patchTargets(patchText) {
  if (typeof patchText !== 'string') return []
  const out = []
  let last = null
  for (const line of patchText.split(/\r?\n/)) {
    if (line.startsWith('*** Begin Patch') || line.startsWith('*** End Patch')) { last = null; continue }
    let m = /^\*\*\* (Add File|Update File|Delete File):\s*(.+?)\s*$/.exec(line)
    if (m) {
      if (m[1] === 'Delete File') { last = null; continue }
      last = { kind: m[1], path: m[2] }
      out.push(last)
      continue
    }
    m = /^\*\*\* Move to:\s*(.+?)\s*$/.exec(line)
    if (m && last && last.kind === 'Update File') { last.path = m[1]; continue }
    if (/^\*\*\* /.test(line)) last = null
  }
  return out.map(entry => entry.path).filter(Boolean)
}

const PPT_TOOL_RE = /^(?:ppt_|dsh_ppt_|dsh-ppt)/i
const PPT_EXT_RE = /\.(?:pptx?|html?|json|pdf|png|jpe?g|webp)$/i

/** Find local absolute file paths in a PPT tool's result text. */
export function extractToolTextPaths(text) {
  if (typeof text !== 'string' || text === '') return []
  const found = []
  const seen = new Set()
  const push = (value) => {
    const v = value.trim().replace(/[),.;，。；、]+$/u, '')
    if (!PPT_EXT_RE.test(v)) return
    const key = v.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    found.push(v)
  }
  // Windows drive paths; read until the next line break or a char illegal in Windows filenames.
  const winRe = /[A-Za-z]:[\\/][^\r\n<>"|?*]+?\.(?:pptx?|html?|json|pdf|png|jpe?g|webp)(?=$|[\s),.;，。；、])/gim
  let m
  while ((m = winRe.exec(text)) !== null) push(m[0])
  // POSIX paths on their own line or after a marker.
  const posixRe = /(?:^|[\s：:])(\/[^\r\n<>"|?*]+?\.(?:pptx?|html?|json|pdf|png|jpe?g|webp))(?=$|[\s),.;，。；、])/gim
  while ((m = posixRe.exec(text)) !== null) push(m[1])
  return found
}

function isImageGenerationTool(name) {
  return name === 'generate_image' || name === 'generate_images' || name === 'edit_image'
}

const DOCUMENT_OUTPUT_TOOLS = new Set(['office_convert', 'document_convert', 'office_recalculate', 'document_recalculate'])
const EDIT_EVIDENCE = new Set(['write', 'edit', 'workspace-change'])

function outputPathsFromMeta(meta) {
  if (!isRecord(meta)) return []
  const out = []
  for (const key of ['path', 'file', 'outputPath', 'output']) {
    if (typeof meta[key] === 'string' && meta[key].trim() !== '') out.push(meta[key])
  }
  if (Array.isArray(meta.files)) {
    for (const file of meta.files) {
      if (typeof file === 'string') { out.push(file); continue }
      if (!isRecord(file)) continue
      for (const key of ['path', 'file', 'outputPath', 'output']) {
        if (typeof file[key] === 'string' && file[key].trim() !== '') out.push(file[key])
      }
    }
  }
  return out
}

function insertUnique(list, value) {
  if (value && !list.includes(value)) list.push(value)
}

/**
 * Fold the complete Session log into file records.
 * @param {readonly any[]} events complete Session events in ascending sequence order.
 * @param {{ id?: string, cwd?: string } | undefined} header Session header.
 * @param {{ workspaceSummary?: (seq: number) => any }} [options]
 * @returns {{ sessionId: string, cwd: string | null, items: any[] }}
 */
export function buildFileIndex(events, header, options = {}) {
  const cwd = typeof header?.cwd === 'string' && header.cwd.trim() !== '' ? path.resolve(header.cwd) : null
  const records = new Map()
  let ordinal = 0

  function addRecord({ identityKey, path: absPath = null, name, owner, confidence, evidence, seq, time, turn, description, attachment, attachmentKind, mediaType, taskHint, toolName }) {
    const existing = records.get(identityKey)
    const incomingOwner = owner ?? UNKNOWN_OWNER
    const cleanDesc = typeof description === 'string' && description.trim() !== '' ? description.trim() : undefined
    if (!existing) {
      const record = {
        identityKey,
        ordinal: ordinal++,
        path: absPath,
        name: name || (absPath ? path.basename(absPath) : 'file'),
        attachment: attachment ?? null,
        attachmentKind: attachmentKind ?? (mediaType && mediaType.startsWith('image/') ? 'image' : (attachment ? 'file' : null)),
        mediaType: mediaType ?? attachment?.mediaType ?? null,
        description: cleanDesc,
        owner: incomingOwner,
        ownerConfidence: confidence,
        ownerEvidence: evidence,
        evidence: [evidence],
        contributors: [],
        toolNames: toolName ? [toolName] : [],
        firstSeq: seq,
        lastSeq: seq,
        firstTime: time ?? null,
        lastTime: time ?? null,
        firstTurn: Number.isInteger(turn) ? turn : null,
        categoryHint: taskHint ?? null,
      }
      records.set(identityKey, record)
      return record
    }

    // Higher-trust production evidence takes ownership from a weaker mention/turn record.
    const incomingEdits = EDIT_EVIDENCE.has(evidence)
    if (confidence > existing.ownerConfidence) {
      if (existing.owner.key !== incomingOwner.key) {
        if (existing.owner.kind === 'model' && EDIT_EVIDENCE.has(existing.ownerEvidence)) {
          insertUnique(existing.contributors, existing.owner)
        }
      }
      existing.owner = incomingOwner
      existing.ownerConfidence = confidence
      existing.ownerEvidence = evidence
    } else if (existing.owner.key !== incomingOwner.key && incomingOwner.kind === 'model' && incomingEdits) {
      insertUnique(existing.contributors, incomingOwner)
    }
    insertUnique(existing.evidence, evidence)
    if (toolName) insertUnique(existing.toolNames, toolName)
    if (!existing.description && cleanDesc) existing.description = cleanDesc
    // A regenerated image at the same path supersedes the saved copy from an earlier generation.
    if (attachment && (!existing.attachment || evidence === 'image-generation')) {
      existing.attachment = attachment
      existing.attachmentKind = attachmentKind ?? existing.attachmentKind
      if (!existing.mediaType && mediaType) existing.mediaType = mediaType
    }
    if (!existing.mediaType && mediaType) existing.mediaType = mediaType
    if (!existing.categoryHint && taskHint) existing.categoryHint = taskHint
    if (absPath && !existing.path) existing.path = absPath
    if (typeof seq === 'number' && seq > existing.lastSeq) existing.lastSeq = seq
    if (time !== undefined && time !== null) existing.lastTime = time
    return existing
  }

  function addPath({ rawPath, absPath, name, owner, confidence, evidence, seq, time, turn, description, attachment = null, attachmentKind = null, mediaType = null, taskHint = null, toolName = null }) {
    const resolved = absPath ?? resolveLocalPath(rawPath, cwd)
    if (!resolved) return null
    const finalName = name && name.trim() !== '' ? name.trim() : path.basename(resolved)
    return addRecord({
      identityKey: `path:${pathIdentity(resolved)}`, path: resolved, name: finalName,
      owner, confidence, evidence, seq, time, turn, description, attachment, attachmentKind,
      mediaType: mediaType ?? attachment?.mediaType ?? null, taskHint, toolName,
    })
  }

  function addAttachment({ ref, kind, name, owner, confidence, evidence, seq, time, turn, description, mediaType, taskHint, toolName }) {
    if (!ref) return null
    const finalName = name || displayNameFromRef(ref, kind)
    return addRecord({
      identityKey: `attachment:${ref.attachmentId}`, path: null, name: finalName, owner, confidence,
      evidence, seq, time, turn, description, attachment: ref, attachmentKind: kind,
      mediaType: mediaType ?? ref.mediaType ?? null, taskHint: taskHint ?? (kind === 'image' ? 'image' : null), toolName,
    })
  }

  function addGeneratedImage(entry, fallbackOwner, info, event, options = {}) {
    if (!isRecord(entry)) return
    const ref = normalizeRef(entry.attachment)
    const savedToRaw = typeof entry.savedTo === 'string' && entry.savedTo.trim() !== '' ? entry.savedTo : null
    const imageOwner = makeOwner(entry.provider, entry.model) ?? fallbackOwner
    const savedTo = savedToRaw ? resolveLocalPath(savedToRaw, cwd) : null
    const fallbackName = savedTo ? path.basename(savedTo) : null
    const name = displayNameFromRef(ref, 'image', fallbackName)
    const ev = options.evidence ?? 'image-generation'
    const toolName = options.toolName ?? info.name
    if (savedTo) {
      addPath({
        absPath: savedTo, name, owner: imageOwner, confidence: 3, evidence: ev,
        seq: event.seq, time: event.time, turn: info.turn, description: options.description,
        attachment: ref, attachmentKind: 'image', mediaType: ref?.mediaType ?? null,
        taskHint: 'image', toolName,
      })
    } else if (ref) {
      addAttachment({
        ref, kind: 'image', name, owner: imageOwner, confidence: 3, evidence: ev,
        seq: event.seq, time: event.time, turn: info.turn, description: options.description,
        taskHint: 'image', toolName,
      })
    }
  }

  function processImageMeta(meta, info, event, fallbackOwner) {
    if (!isRecord(meta)) return false
    let handled = false
    if (Array.isArray(meta.images)) {
      for (const entry of meta.images) {
        if (isRecord(entry) && (entry.attachment || entry.savedTo)) {
          addGeneratedImage(entry, fallbackOwner, info, event, { toolName: info.name })
          handled = true
        }
      }
    }
    if (meta.attachment || meta.savedTo) {
      addGeneratedImage(meta, fallbackOwner, info, event, { toolName: info.name })
      handled = true
    }
    return handled
  }

  function ownerForStep(turn, step) {
    return stepOwners.get(`${turn}:${step}`) ?? turnOwners.get(turn) ?? activeOwner
  }

  const callInfo = new Map()
  const stepOwners = new Map()
  const turnOwners = new Map()
  let activeOwner = null
  let currentTurn = null

  function processToolSuccess(info, event, payload) {
    const owner = info.owner ?? ownerForStep(info.turn, info.step) ?? activeOwner ?? turnOwners.get(info.turn) ?? UNKNOWN_OWNER
    const name = info.name
    const args = info.args ?? {}
    const content = payload.content
    const text = textOfContent(content)
    const meta = isRecord(payload.meta) ? payload.meta : null
    const base = { seq: event.seq, time: event.time, turn: info.turn, toolName: name }

    if (name === 'write' || name === 'edit' || name === 'str_replace_editor') {
      const metaPath = meta && typeof meta.path === 'string' ? meta.path : null
      const argPath = name === 'str_replace_editor' ? args.path : args.file_path
      const raw = metaPath ?? (typeof argPath === 'string' ? argPath : null)
      const pathForItem = raw ? resolveLocalPath(raw, cwd) : null
      if (pathForItem) {
        addPath({
          absPath: pathForItem, owner, confidence: 3, evidence: name === 'write' ? 'write' : 'edit',
          ...base,
        })
      }
    }

    if (name === 'apply_patch') {
      let paths = []
      if (meta && Array.isArray(meta.diffs)) {
        paths = meta.diffs.map(diff => isRecord(diff) && typeof diff.path === 'string' ? diff.path : null).filter(Boolean)
      }
      if (paths.length === 0 && typeof args.input === 'string') paths = patchTargets(args.input)
      for (const p of paths) {
        const resolved = resolveLocalPath(p, cwd)
        if (resolved) addPath({ absPath: resolved, owner, confidence: 3, evidence: 'edit', ...base })
      }
    }

    if (DOCUMENT_OUTPUT_TOOLS.has(name) && meta) {
      for (const p of outputPathsFromMeta(meta)) {
        const resolved = resolveLocalPath(p, cwd)
        if (resolved) addPath({ absPath: resolved, owner, confidence: 3, evidence: 'document-tool', ...base })
      }
    }

    let imageHandled = false
    if (meta) imageHandled = processImageMeta(meta, info, event, owner)

    if (isImageGenerationTool(name)) {
      const refs = imageBlocksOf(content)
      if (refs.length > 0 && !imageHandled) {
        for (let index = 0; index < refs.length; index += 1) {
          const ref = refs[index]
          const nameForRef = refs.length === 1 ? displayNameFromRef(ref, ref.mediaType?.startsWith('image/') ? 'image' : 'file') : ref.name || `render-${index + 1}.${(ref.mediaType || 'image/png').split('/')[1] || 'png'}`
          addAttachment({
            ref, kind: ref.mediaType?.startsWith('image/') ? 'image' : 'file', name: nameForRef, owner,
            confidence: 3, evidence: 'image-generation', ...base, taskHint: ref.mediaType?.startsWith('image/') ? 'image' : null,
          })
        }
      } else if (!imageHandled && refs.length === 0 && text.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(text.trim())
          if (isRecord(parsed)) processImageMeta(parsed, info, event, owner)
        } catch { /* not structured JSON; no attachment proof */ }
      }
    }

    if (PPT_TOOL_RE.test(name)) {
      const rawPaths = extractToolTextPaths(text)
      for (const raw of rawPaths) {
        const resolved = resolveLocalPath(raw, cwd)
        if (!resolved) continue
        addPath({ absPath: resolved, owner, confidence: 3, evidence: 'ppt-tool', ...base })
      }
    }
  }

  for (const event of events) {
    if (!isRecord(event)) continue
    const type = event.type
    const data = isRecord(event.data) ? event.data : {}
    const seq = typeof event.seq === 'number' ? event.seq : 0
    const time = typeof event.time === 'number' ? event.time : null

    if (type === 'user/message') {
      const content = Array.isArray(data.content) ? data.content : []
      for (const block of content) {
        if (!isRecord(block)) continue
        if (block.type === 'image') {
          const ref = normalizeRef(block.attachment)
          if (!ref) continue
          addAttachment({
            ref, kind: 'image', name: ref.name || '', owner: USER_OWNER, confidence: 3,
            evidence: 'user-upload', seq, time, turn: currentTurn, mediaType: ref.mediaType ?? null,
            taskHint: 'image', toolName: 'user-attachment',
          })
        } else if (block.type === 'file') {
          const ref = normalizeRef(block.attachment)
          if (!ref) continue
          addAttachment({
            ref, kind: 'file', name: ref.name || 'file', owner: USER_OWNER, confidence: 3,
            evidence: 'user-upload', seq, time, turn: currentTurn, mediaType: null,
            toolName: 'user-attachment',
          })
        }
      }
      continue
    }

    if (type === 'turn/start') {
      if (Number.isInteger(data.turn)) currentTurn = data.turn
      continue
    }
    if (type === 'request/context') {
      const owner = makeOwner(data.provider, data.model)
      if (owner) activeOwner = owner
      continue
    }
    if (type === 'assistant/message') {
      const message = isRecord(data.message) ? data.message : {}
      const source = isRecord(message.source) ? message.source : {}
      const owner = makeOwner(source.provider, source.model) ?? activeOwner
      if (owner) {
        activeOwner = owner
        stepOwners.set(`${data.turn}:${data.step}`, owner)
        if (Number.isInteger(data.turn)) { turnOwners.set(data.turn, owner); currentTurn = data.turn }
      }
      const content = Array.isArray(message.content) ? message.content : []
      for (const block of content) {
        if (!isRecord(block)) continue
        if (block.type === 'tool-call' && typeof block.id === 'string') {
          callInfo.set(block.id, {
            name: typeof block.name === 'string' ? block.name : 'unknown',
            args: parseArgs(block.arguments), turn: data.turn, step: data.step, owner: owner ?? activeOwner,
          })
        } else if (block.type === 'text' && typeof block.text === 'string') {
          for (const dest of extractMarkdownDestinations(block.text)) {
            const resolved = resolveLocalPath(dest, cwd)
            if (resolved) {
              addPath({
                absPath: resolved, owner: owner ?? activeOwner ?? UNKNOWN_OWNER, confidence: 1, evidence: 'mention',
                seq, time, turn: data.turn, toolName: 'markdown-link',
              })
            }
          }
        }
      }
      continue
    }
    if (type === 'tool/call') {
      const owner = callInfo.get(data.callId)?.owner ?? ownerForStep(data.turn, data.step) ?? activeOwner
      callInfo.set(data.callId, {
        name: typeof data.name === 'string' ? data.name : 'unknown',
        args: parseArgs(data.arguments), turn: data.turn, step: data.step, owner,
      })
      if (owner) {
        activeOwner = owner
        if (Number.isInteger(data.turn)) { turnOwners.set(data.turn, owner); currentTurn = data.turn }
      }
      continue
    }
    if (type === 'tool/ptc-dispatch-start') {
      const rootId = data.rootCallId
      const parentId = data.parentCallId
      const rootInfo = callInfo.get(rootId) ?? callInfo.get(parentId)
      const owner = rootInfo?.owner ?? activeOwner ?? turnOwners.get(currentTurn) ?? null
      callInfo.set(data.subCallId, {
        name: typeof data.name === 'string' ? data.name : 'unknown',
        args: parseArgs(data.arguments), turn: Number.isInteger(data.turn) ? data.turn : currentTurn,
        step: Number.isInteger(data.step) ? data.step : null, owner, nested: true,
      })
      continue
    }
    if (type === 'tool/ptc-dispatch') {
      const info = callInfo.get(data.subCallId) ?? callInfo.get(data.parentCallId) ?? callInfo.get(data.rootCallId)
      if (!info || data.isError === true) continue
      processToolSuccess(info, event, { content: data.content, meta: data.meta })
      continue
    }
    if (type === 'tool/result') {
      const message = isRecord(data.message) ? data.message : {}
      const callId = message.toolCallId ?? message.source?.callId
      const info = callInfo.get(callId) ?? { name: 'unknown', args: {}, turn: data.turn, step: data.step, owner: ownerForStep(data.turn, data.step) }
      if (message.isError === true || data.isError === true) continue
      processToolSuccess(info, event, { content: message.content, meta: data.meta })
      continue
    }
    if (type === 'deliverables/presented') {
      const owner = callInfo.get(data.callId)?.owner ?? turnOwners.get(data.turn) ?? activeOwner ?? ownerForStep(undefined, undefined) ?? UNKNOWN_OWNER
      const files = Array.isArray(data.files) ? data.files : []
      for (const file of files) {
        if (!isRecord(file) || typeof file.path !== 'string') continue
        const resolved = resolveLocalPath(file.path, cwd)
        if (!resolved) continue
        addPath({
          absPath: resolved, owner, confidence: 2, evidence: 'present', seq, time, turn: data.turn,
          description: typeof file.description === 'string' ? file.description : undefined, toolName: 'present',
        })
      }
      continue
    }
    if (type === 'workspace/changes') {
      let summary = null
      try { summary = typeof options.workspaceSummary === 'function' ? options.workspaceSummary(seq) : null } catch { summary = null }
      if (!isRecord(summary) || !Array.isArray(summary.files)) continue
      const owner = turnOwners.get(data.turn) ?? activeOwner ?? UNKNOWN_OWNER
      const baseDir = typeof summary.cwd === 'string' && summary.cwd.trim() !== '' ? summary.cwd : cwd
      for (const file of summary.files) {
        if (!isRecord(file) || typeof file.path !== 'string') continue
        const resolved = resolveLocalPath(file.path, baseDir)
        if (!resolved) continue
        addPath({ absPath: resolved, owner, confidence: 2, evidence: 'workspace-change', seq, time, turn: data.turn })
      }
    }
  }

  const items = [...records.values()].map((record) => {
    const ext = extensionOf(record.name)
    let category = classifyFile(record.name)
    if (record.categoryHint === 'image' && (record.attachmentKind === 'image' || ext === '')) category = 'image'
    const id = `f_${createHash('sha256').update(record.identityKey).digest('hex').slice(0, 20)}`
    return {
      id,
      identityKey: record.identityKey,
      name: record.name,
      ext,
      category,
      origin: record.owner.kind === 'user' ? 'user' : 'model',
      owner: record.owner,
      contributors: record.contributors,
      path: record.path,
      attachment: record.attachment,
      attachmentKind: record.attachmentKind,
      mediaType: record.mediaType,
      description: record.description,
      evidence: record.evidence,
      toolNames: record.toolNames,
      ownerConfidence: record.ownerConfidence,
      ordinal: record.ordinal,
      firstSeq: record.firstSeq,
      lastSeq: record.lastSeq,
      firstTime: record.firstTime,
      lastTime: record.lastTime,
      turn: record.firstTurn,
    }
  }).sort((a, b) => a.ordinal - b.ordinal)

  return { sessionId: typeof header?.id === 'string' ? header.id : '', cwd, items }
}

export { USER_OWNER, UNKNOWN_OWNER, PREVIEW_TEXT_EXTS }
