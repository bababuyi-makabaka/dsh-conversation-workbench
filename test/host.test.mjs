import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { createWorkbenchService } from '../lib/host.js'

const BASE = 'http://127.0.0.1:65535'
const url = (route, params) => `${BASE}${route}?${new URLSearchParams(params)}`

function makeEvents(root, outsideFile) {
  let seq = 0
  const log = []
  const push = (type, data) => { seq += 1; log.push({ type, seq, time: 1_800_000_000_000 + seq, data }); return seq }
  const step = (turn, s, provider, model, call = null, text = null) => {
    const content = []
    if (text) content.push({ type: 'text', text })
    if (call) content.push({ type: 'tool-call', id: call.id, name: call.name, arguments: JSON.stringify(call.args ?? {}) })
    push('assistant/message', { turn, step: s, message: { role: 'assistant', source: { kind: 'model', provider, model }, content } })
    if (call) push('tool/call', { turn, step: s, callId: call.id, name: call.name, arguments: JSON.stringify(call.args ?? {}) })
  }
  const ok = (turn, s, callId, meta, content = [{ type: 'text', text: 'ok' }]) => {
    return push('tool/result', { turn, step: s, meta, message: { role: 'tool', toolCallId: callId, isError: false, content } })
  }

  push('user/message', {
    role: 'user',
    content: [
      { type: 'text', text: '请处理这些附件' },
      { type: 'image', attachment: { attachmentId: 'sha256:userimg', mediaType: 'image/png', width: 10, height: 10, bytes: 5, name: 'upload.png' } },
      { type: 'file', attachment: { attachmentId: 'sha256:userdoc', name: 'brief.docx', bytes: 10 } },
    ],
  })
  push('turn/start', { turn: 1 })
  step(1, 1, 'acme', 'model-a', { id: 'c1', name: 'write', args: { file_path: 'docs/report.docx' } })
  ok(1, 1, 'c1', { path: path.join(root, 'docs', 'report.docx'), operation: 'create' })
  step(1, 2, 'acme', 'model-a', { id: 'c2', name: 'present', args: { files: [{ path: path.join(root, 'docs', 'report.docx'), description: '最终报告' }] } })
  push('deliverables/presented', { turn: 1, callId: 'c2', files: [{ path: path.join(root, 'docs', 'report.docx'), description: '最终报告' }] })
  ok(1, 2, 'c2', null)

  push('turn/start', { turn: 2 })
  step(2, 1, 'other', 'model-b', { id: 'c3', name: 'edit', args: { file_path: 'docs/report.docx' } })
  ok(2, 1, 'c3', { path: path.join(root, 'docs', 'report.docx'), operation: 'update' })
  step(2, 2, 'acme', 'model-a', { id: 'c4', name: 'generate_image', args: { prompt: 'hidden' } })
  ok(2, 2, 'c4', {
    kind: 'dsh-image-gen', provider: 'imagecloud', model: 'gpt-image-2.6-flare',
    attachment: { attachmentId: 'sha256:genimg', mediaType: 'image/png', width: 16, height: 16, bytes: 8, name: 'generated-image' },
    savedTo: path.join(root, 'out', 'figure.png'),
  })
  // Nested PTC write of draft.md
  step(2, 3, 'acme', 'model-a', { id: 'root', name: 'run_code', args: {} })
  push('tool/ptc-dispatch-start', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:1', name: 'write', arguments: { file_path: 'draft.md', content: '# draft' } })
  push('tool/ptc-dispatch', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:1', name: 'write', arguments: { file_path: 'draft.md', content: '# draft' }, isError: false, content: [{ type: 'text', text: 'Created file' }] })
  ok(2, 3, 'root', null)

  // A PPT render whose listed files exist.
  step(2, 4, 'acme', 'model-a', { id: 'c5', name: 'ppt_render', args: {} })
  ok(2, 4, 'c5', null, [{ type: 'text', text: `逐页 PNG：\n${path.join(root, 'slides', 'page-0001.png')}\n渲染收据：${path.join(root, 'slides', 'render-receipt.json')}` }])

  // A model-authored link to a file that exists, then a mention of a missing file that must not appear.
  step(2, 5, 'acme', 'model-a', null, `见 [链接文件](<${path.join(root, 'linked.md')}>) 与 [不存在](<${path.join(root, 'ghost.md')}>) 与 [外部文件](<${outsideFile}>)`)

  // Live workspace summary: a spreadsheet edited through a shell script.
  push('workspace/changes', { turn: 2 })
  return { log, summarySeq: seq }
}

async function setupWorld(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-workbench-test-'))
  t.after(async () => { await rm(root, { recursive: true, force: true }) })
  const outsideDir = await mkdtemp(path.join(os.tmpdir(), 'dsh-workbench-outside-'))
  t.after(async () => { await rm(outsideDir, { recursive: true, force: true }) })
  const outsideFile = path.join(outsideDir, 'private.txt')
  await writeFile(outsideFile, 'must not be exposed by a reply link')
  await mkdir(path.join(root, 'docs'), { recursive: true })
  await mkdir(path.join(root, 'out'), { recursive: true })
  await mkdir(path.join(root, 'slides'), { recursive: true })
  await mkdir(path.join(root, 'tables'), { recursive: true })
  await writeFile(path.join(root, 'docs', 'report.docx'), Buffer.from('fake-docx-bytes'))
  await writeFile(path.join(root, 'out', 'figure.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]))
  await writeFile(path.join(root, 'draft.md'), '# draft')
  await writeFile(path.join(root, 'slides', 'page-0001.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47, 9, 9]))
  await writeFile(path.join(root, 'slides', 'render-receipt.json'), '{"ok":true}')
  await writeFile(path.join(root, 'linked.md'), '# linked')
  await writeFile(path.join(root, 'tables', 'budget.xlsx'), Buffer.from('fake-xlsx'))
  const { log, summarySeq } = makeEvents(root, outsideFile)

  const userImage = Buffer.from([0x89, 0x50, 0x4e, 0x47, 42])
  const userDoc = Buffer.from('user brief')
  const summaryCalls = []
  const opened = []
  const ctx = {
    sessionQuery: {
      async readSession(id) {
        if (id !== 'session-1') { const error = new Error(`Session ${id} not found`); error.code = 'SESSION_QUERY_SESSION_NOT_FOUND'; throw error }
        return { session: { id, cwd: root }, inheritedEventCount: 0, events: log }
      },
    },
    workspaceChanges: {
      summary(id, s) {
        summaryCalls.push([id, s])
        return s === summarySeq ? { turn: 2, cwd: root, files: [{ path: 'tables/budget.xlsx' }] } : undefined
      },
    },
    attachments: {
      async readImage(ref, signal) {
        if (ref.attachmentId === 'sha256:userimg') return { ref, data: userImage }
        if (ref.attachmentId === 'sha256:genimg') return { ref, data: Buffer.from([0x89, 0x50, 0x4e, 0x47, 7, 7, 7, 7]) }
        const error = new Error('missing attachment'); error.code = 'ATTACHMENT_NOT_FOUND'; throw error
      },
      async *readFileStream(ref, signal) {
        if (ref.attachmentId !== 'sha256:userdoc') { const error = new Error('missing'); error.code = 'ATTACHMENT_NOT_FOUND'; throw error }
        yield userDoc.subarray(0, 4)
        yield userDoc.subarray(4)
      },
    },
    desktopFiles: {
      hostDesktop() { return { name: 'Windows', available: true, fileManager: 'explorer' } },
      async open(request, signal) { opened.push(request.path); return { opened: true } },
    },
    get(key) { return this[key] },
  }
  return { root, ctx, events: log, userImage, userDoc, opened, summaryCalls }
}

test('lists user and model files, categorizes them, and preserves ownership', async (t) => {
  const { ctx, root, summaryCalls } = await setupWorld(t)
  const service = createWorkbenchService(ctx)
  const response = await service.handleList(new Request(url('/api/workbench.list', { sessionId: 'session-1' })))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const data = await response.json()
  assert.equal(data.sessionId, 'session-1')
  assert.equal(data.canOpen, true)
  assert.equal(data.groups[0].kind, 'user')
  assert.equal(data.groups[0].items.length, 2)
  assert.deepEqual(data.groups[0].items.map(i => i.name).sort(), ['brief.docx', 'upload.png'])
  assert.equal(data.groups[0].items.find(i => i.name === 'brief.docx').category, 'word')
  assert.equal(data.groups[0].items.find(i => i.name === 'upload.png').storage, 'attachment')

  const all = data.groups.flatMap(g => g.items)
  assert.equal(all.some(i => i.name === 'ghost.md'), false, 'unbacked Markdown mentions never reach the list')
  assert.equal(all.some(i => i.name === 'private.txt'), false, 'Markdown mentions outside the workspace never reach the list')
  assert.equal(all.some(i => i.name === 'linked.md'), true)
  const report = all.find(i => i.name === 'report.docx')
  assert.equal(report.ownerKey, 'model:acme/model-a')
  assert.equal(report.category, 'word')
  assert.equal(report.storage, 'file')
  assert.equal(report.available, true)
  assert.equal(report.size, 15)
  assert.equal(report.description, '最终报告')
  assert.deepEqual(report.contributors.map(o => o.label), ['Model B'])
  assert.equal(report.displayPath, 'docs/report.docx')
  assert.equal(report.evidence.includes('present'), true)

  const figure = all.find(i => i.name === 'figure.png')
  assert.equal(figure.ownerKey, 'model:imagecloud/gpt-image-2.6-flare')
  assert.equal(figure.owner.label, 'GPT Image 2.6 Flare')
  assert.equal(figure.category, 'image')
  assert.equal(figure.previewKind, 'image')
  assert.equal('prompt' in figure, false)

  assert.equal(all.find(i => i.name === 'draft.md').category, 'text')
  assert.equal(all.find(i => i.name === 'page-0001.png').category, 'image')
  assert.equal(all.find(i => i.name === 'render-receipt.json').category, 'data')
  assert.equal(all.find(i => i.name === 'budget.xlsx').category, 'spreadsheet')
  assert.equal(all.find(i => i.name === 'budget.xlsx').evidence.includes('workspace-change'), true)
  assert.equal(all.some(i => i.name === 'budget.xlsx' && i.ownerKey === 'model:acme/model-a'), true)
  assert.equal(summaryCalls.length, 1)
  assert.equal(data.total, all.length)
  assert.equal(data.userCount, 2)
  assert.equal(data.modelCount, all.length - 2)
  // Prompts and internal attachments never leak through the list response.
  assert.equal(JSON.stringify(data).includes('hidden'), false)
  assert.equal('_attachment' in all[0], false)
})

test('serves only derived files and attachments with safe preview headers', async (t) => {
  const { ctx, userImage, userDoc, root } = await setupWorld(t)
  const service = createWorkbenchService(ctx)
  const list = await (await service.handleList(new Request(url('/api/workbench.list', { sessionId: 'session-1' })))).json()
  const all = list.groups.flatMap(g => g.items)
  const byName = (name) => all.find(i => i.name === name)
  const asset = (item, disposition = 'inline') => service.handleAsset(new Request(url('/api/workbench.asset', { sessionId: 'session-1', id: item.id, disposition })))

  const figureRes = await asset(byName('figure.png'))
  assert.equal(figureRes.status, 200)
  assert.equal(figureRes.headers.get('content-type'), 'image/png')
  assert.equal(figureRes.headers.get('x-content-type-options'), 'nosniff')
  assert.match(figureRes.headers.get('content-disposition'), /^inline;/)
  assert.deepEqual(Buffer.from(await figureRes.arrayBuffer()), await (await import('node:fs/promises')).readFile(path.join(root, 'out', 'figure.png')))

  const mdRes = await asset(byName('draft.md'))
  assert.equal(mdRes.status, 200)
  assert.equal(mdRes.headers.get('content-type'), 'text/plain; charset=utf-8')
  assert.match(mdRes.headers.get('content-security-policy'), /sandbox/)
  assert.equal(await mdRes.text(), '# draft')

  const mdDownload = await asset(byName('draft.md'), 'attachment')
  assert.equal(mdDownload.headers.get('content-type'), 'application/octet-stream')
  assert.match(mdDownload.headers.get('content-disposition'), /^attachment;/)

  const imageUpload = byName('upload.png')
  const uploadRes = await asset(imageUpload)
  assert.equal(uploadRes.status, 200)
  assert.equal(uploadRes.headers.get('content-type'), 'image/png')
  assert.deepEqual(Buffer.from(await uploadRes.arrayBuffer()), userImage)

  const docUpload = byName('brief.docx')
  const docRes = await asset(docUpload)
  assert.equal(docRes.status, 200)
  assert.equal(docRes.headers.get('content-type'), 'application/octet-stream')
  assert.match(docRes.headers.get('content-disposition'), /^attachment;/)
  assert.deepEqual(Buffer.from(await docRes.arrayBuffer()), userDoc)

  // An id that is not part of the session is refused even if it resembles a path.
  const forged = await service.handleAsset(new Request(url('/api/workbench.asset', { sessionId: 'session-1', id: path.join(root, 'docs', 'report.docx'), disposition: 'inline' })))
  assert.equal(forged.status, 404)
  assert.equal((await forged.json()).error, 'file-not-in-session')

  // Once the generated image disappears from disk, its durable attachment still serves it.
  await rm(path.join(root, 'out', 'figure.png'))
  const fallback = await asset(byName('figure.png'))
  assert.equal(fallback.status, 200)
  assert.equal(fallback.headers.get('content-type'), 'image/png')
  assert.deepEqual(Buffer.from(await fallback.arrayBuffer()), Buffer.from([0x89, 0x50, 0x4e, 0x47, 7, 7, 7, 7]))
})

test('opens only workspace-backed files after verifying them and reports missing sessions', async (t) => {
  const { ctx, root, opened } = await setupWorld(t)
  const service = createWorkbenchService(ctx)
  const list = await (await service.handleList(new Request(url('/api/workbench.list', { sessionId: 'session-1' })))).json()
  const all = list.groups.flatMap(g => g.items)
  const report = all.find(i => i.name === 'report.docx')
  const upload = all.find(i => i.name === 'upload.png')

  const ok = await service.handleOpen(new Request(url('/api/workbench.open', { sessionId: 'session-1', id: report.id }), { method: 'POST' }))
  assert.equal(ok.status, 200)
  assert.deepEqual(await ok.json(), { ok: true })
  assert.deepEqual(opened, [path.join(root, 'docs', 'report.docx')])

  const attachmentOnly = await service.handleOpen(new Request(url('/api/workbench.open', { sessionId: 'session-1', id: upload.id }), { method: 'POST' }))
  assert.equal(attachmentOnly.status, 409)
  assert.equal((await attachmentOnly.json()).error, 'file-not-openable')

  const missing = await service.handleList(new Request(url('/api/workbench.list', { sessionId: 'session-missing' })))
  assert.equal(missing.status, 404)
  assert.equal((await missing.json()).error, 'session-not-found')

  const bad = await service.handleList(new Request(`${BASE}/api/workbench.list`))
  assert.equal(bad.status, 400)
})

test('reuses a live session list until its sequence changes and honors manual refresh', async (t) => {
  const { ctx, events } = await setupWorld(t)
  let reads = 0
  const originalRead = ctx.sessionQuery.readSession
  ctx.sessionQuery.readSession = async (id) => { reads += 1; return originalRead(id) }
  // Session.seq is the next sequence number (the log length); this fixture starts at seq 1.
  let liveSeq = events[events.length - 1].seq + 1
  ctx.sessions = { get(id) { return id === 'session-1' ? { seq: liveSeq } : undefined } }
  const service = createWorkbenchService(ctx)
  const listUrl = url('/api/workbench.list', { sessionId: 'session-1' })
  assert.equal((await service.handleList(new Request(listUrl))).status, 200)
  assert.equal(reads, 1)

  // No new Session event: the cached list answers without re-reading the log.
  assert.equal((await service.handleList(new Request(listUrl))).status, 200)
  assert.equal(reads, 1)

  // The explicit refresh button bypasses the cache.
  assert.equal((await service.handleList(new Request(`${listUrl}&fresh=1`))).status, 200)
  assert.equal(reads, 2)

  // A new live sequence invalidates the list even without a manual refresh.
  liveSeq += 1
  assert.equal((await service.handleList(new Request(listUrl))).status, 200)
  assert.equal(reads, 3)
})

test('reads optional services without direct Cordis property access', async (t) => {
  const { ctx } = await setupWorld(t)
  const originalGet = ctx.get
  ctx.get = function (key) {
    if (['workspaceChanges', 'desktopFiles', 'attachments', 'sessions'].includes(key)) return undefined
    return originalGet.call(this, key)
  }
  for (const key of ['workspaceChanges', 'desktopFiles', 'attachments', 'sessions']) {
    Object.defineProperty(ctx, key, {
      configurable: true,
      get() { throw new Error(`${key} is not declared in this plugin's inject`) },
    })
  }
  const service = createWorkbenchService(ctx)
  const response = await service.handleList(new Request(url('/api/workbench.list', { sessionId: 'session-1' })))
  assert.equal(response.status, 200)
  const data = await response.json()
  assert.ok(data.total > 0)
  assert.equal(data.canOpen, false)
  assert.equal(data.groups.flatMap(g => g.items).some(i => i.name === 'budget.xlsx'), false)
})
