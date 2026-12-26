import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import {
  buildFileIndex, classifyFile, extractMarkdownDestinations, extractToolTextPaths, patchTargets,
  prettyModelName, CATEGORY_ORDER,
} from '../lib/extract.js'

const CWD = 'C:\\work\\demo'

function makeLog() {
  let seq = 0
  const log = []
  function push(type, data, extra = {}) {
    seq += 1
    const event = { type, seq, time: 1_700_000_000_000 + seq * 1000, data, ...extra }
    log.push(event)
    return event
  }
  function modelStep(turn, step, provider, model, call = null, text = null) {
    const content = []
    if (text !== null) content.push({ type: 'text', text })
    if (call !== null) content.push({ type: 'tool-call', id: call.id, name: call.name, arguments: JSON.stringify(call.args ?? {}) })
    push('assistant/message', {
      turn, step, stream: [], usage: undefined,
      message: { id: `m${seq}`, role: 'assistant', content, source: { kind: 'model', provider, model } },
    })
    if (call !== null) push('tool/call', { turn, step, callId: call.id, name: call.name, arguments: JSON.stringify(call.args ?? {}) })
  }
  function okResult(turn, step, callId, meta, content = [{ type: 'text', text: 'ok' }]) {
    push('tool/result', {
      turn, step, meta,
      message: { id: `t${seq}`, role: 'tool', source: { kind: 'tool', callId }, toolCallId: callId, content, isError: false },
    })
  }
  return { log, push, modelStep, okResult }
}

test('classifies images, Word, presentations, spreadsheets and code', () => {
  assert.equal(classifyFile('figure.PNG'), 'image')
  assert.equal(classifyFile('论文.docx'), 'word')
  assert.equal(classifyFile('deck.pptx'), 'presentation')
  assert.equal(classifyFile('table.xlsx'), 'spreadsheet')
  assert.equal(classifyFile('paper.pdf'), 'pdf')
  assert.equal(classifyFile('notes.md'), 'text')
  assert.equal(classifyFile('data.json'), 'data')
  assert.equal(classifyFile('build.py'), 'code')
  assert.equal(classifyFile('no-extension'), 'other')
  assert.deepEqual([...CATEGORY_ORDER].slice(0, 4), ['image', 'word', 'presentation', 'spreadsheet'])
  assert.equal(prettyModelName('deepseek-v4.1-flash'), 'DeepSeek V4.1 Flash')
  assert.equal(prettyModelName('gpt-image-2.6-flare'), 'GPT Image 2.6 Flare')
})

test('extracts local destinations from Markdown links and images only', () => {
  const text = [
    '[报告](<C:\\work\\demo\\out\\年度 报告.docx>)',
    '![chart](</tmp/chart.png>)',
    '[web](https://example.com/a.docx)',
    '[anchor](#section)',
    '`[code](C:\\ignored.txt)`',
    '[relative](out/table.xlsx)',
    '[anchor file](<C:\\work\\demo\\doc.md#L12>)',
  ].join(' ')
  assert.deepEqual(extractMarkdownDestinations(text), [
    'C:\\work\\demo\\out\\年度 报告.docx', '/tmp/chart.png', 'out/table.xlsx', 'C:\\work\\demo\\doc.md',
  ])
})

test('parses apply_patch targets and PPT output paths', () => {
  const patch = [
    '*** Begin Patch', '*** Add File: a/one.md', '+x', '*** Update File: b/two.py', '@@', '-a', '+b',
    '*** Move to: c/three.py', '*** Delete File: d/four.txt', '*** End Patch',
  ].join('\n')
  assert.deepEqual(patchTargets(patch), ['a/one.md', 'c/three.py'])
  const ppt = [
    '打开演示文稿：D:\\work\\demo\\deck\\方案.html',
    '可直接修改的 PPTX：D:\\work\\demo\\deck\\方案.pptx',
    '可继续编辑的项目：D:\\work\\demo\\deck\\方案.json',
    '逐页 PNG：', 'D:\\work\\demo\\deck\\render\\page-0001.png',
    '/home/me/deck/方案.pptx', '不是文件：D:\\work\\demo\\deck\\readme.txt',
  ].join('\n')
  assert.deepEqual(extractToolTextPaths(ppt), [
    'D:\\work\\demo\\deck\\方案.html', 'D:\\work\\demo\\deck\\方案.pptx', 'D:\\work\\demo\\deck\\方案.json',
    'D:\\work\\demo\\deck\\render\\page-0001.png', '/home/me/deck/方案.pptx',
  ])
})

test('collects user attachments, tool outputs, deliveries and image-generation models', () => {
  const { log, push, modelStep, okResult } = makeLog()
  const imageRef = { attachmentId: 'sha256:userimage', mediaType: 'image/png', width: 800, height: 600, bytes: 1234, name: 'upload.png' }
  const fileRef = { attachmentId: 'sha256:userfile', name: 'brief.docx', bytes: 2345 }
  push('user/message', { role: 'user', content: [{ type: 'image', attachment: imageRef }, { type: 'file', attachment: fileRef }] })
  push('turn/start', { turn: 1 })

  const docPath = CWD + '\\out\\report.docx'
  modelStep(1, 1, 'acme', 'model-a', { id: 'c1', name: 'write', args: { file_path: 'out/report.docx' } })
  okResult(1, 1, 'c1', { path: docPath, operation: 'create', diffs: [] })
  modelStep(1, 2, 'acme', 'model-a', { id: 'c2', name: 'present', args: { files: [{ path: docPath, description: '最终报告' }] } })
  push('deliverables/presented', { turn: 1, callId: 'c2', files: [{ path: docPath, description: '最终报告' }] })
  okResult(1, 2, 'c2', undefined)

  push('turn/start', { turn: 2 })
  modelStep(2, 1, 'other', 'model-b', { id: 'c3', name: 'edit', args: { file_path: 'out/report.docx' } })
  okResult(2, 1, 'c3', { path: docPath, operation: 'update', diffs: [] })

  modelStep(2, 2, 'acme', 'model-a', { id: 'c4', name: 'generate_images', args: { prompts: ['a', 'b'] } })
  const genRef = { attachmentId: 'sha256:genimage', mediaType: 'image/png', bytes: 9999, width: 1536, height: 1024, name: 'generated-image' }
  okResult(2, 2, 'c4', {
    kind: 'dsh-image-gen-batch',
    images: [{ kind: 'dsh-image-gen', provider: 'imagecloud', model: 'gpt-image-2.6-flare', attachment: genRef, savedTo: CWD + '\\out\\figure.png', prompt: 'secret prompt' }],
  })

  modelStep(2, 3, 'acme', 'model-a', { id: 'c5', name: 'write', args: { file_path: 'draft.md' } })
  okResult(2, 3, 'c5', { path: CWD + '\\draft.md', operation: 'create' })

  const result = buildFileIndex(log, { id: 's1', cwd: CWD })
  const byName = new Map(result.items.map(item => [item.name, item]))
  assert.equal(result.items.length, 5)
  assert.equal(byName.get('upload.png').origin, 'user')
  assert.equal(byName.get('upload.png').owner.key, 'user')
  assert.equal(byName.get('upload.png').category, 'image')
  assert.deepEqual(byName.get('upload.png').evidence, ['user-upload'])
  assert.equal(byName.get('brief.docx').category, 'word')
  assert.equal(byName.get('brief.docx').attachment.bytes, 2345)

  const report = byName.get('report.docx')
  assert.equal(report.owner.key, 'model:acme/model-a')
  assert.equal(report.description, '最终报告')
  assert.deepEqual(report.evidence, ['write', 'present', 'edit'])
  assert.deepEqual(report.contributors.map(owner => owner.key), ['model:other/model-b'])

  const figure = byName.get('figure.png')
  assert.equal(figure.category, 'image')
  assert.equal(figure.owner.key, 'model:imagecloud/gpt-image-2.6-flare')
  assert.equal(figure.evidence.includes('image-generation'), true)
  assert.equal(JSON.stringify(result.items).includes('secret prompt'), false, 'prompts are never returned')

  const draft = byName.get('draft.md')
  assert.equal(draft.owner.key, 'model:acme/model-a')
  assert.equal(draft.category, 'text')
  assert.equal(draft.path, CWD + '\\draft.md')

  // Re-sending the same attachment appears once.
  const second = buildFileIndex([...log, { type: 'user/message', seq: 999, time: 1, data: { role: 'user', content: [{ type: 'image', attachment: imageRef }] } }], { id: 's1', cwd: CWD })
  assert.equal(second.items.length, 5)
})

test('attributes nested PTC dispatches and present events to the calling model', () => {
  const { log, push, modelStep, okResult } = makeLog()
  push('turn/start', { turn: 1 })
  modelStep(1, 1, 'acme', 'model-a', { id: 'root', name: 'run_code', args: {} })
  push('tool/ptc-dispatch-start', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:1', name: 'write', arguments: { file_path: 'nested/notes.txt', content: 'hello' } })
  push('tool/ptc-dispatch', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:1', name: 'write', arguments: { file_path: 'nested/notes.txt', content: 'hello' }, isError: false, content: [{ type: 'text', text: 'Created file' }] })
  push('tool/ptc-dispatch-start', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:2', name: 'generate_image', arguments: { prompt: 'x' } })
  const ref = { attachmentId: 'sha256:nestedimage', mediaType: 'image/png', bytes: 55, width: 10, height: 10, name: 'generated-image' }
  push('tool/ptc-dispatch', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:2', name: 'generate_image', arguments: { prompt: 'x' }, isError: false, content: [{ type: 'image', attachment: ref }] })
  push('tool/ptc-dispatch-start', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:3', name: 'present', arguments: { files: [{ path: 'nested/notes.txt' }] } })
  push('deliverables/presented', { turn: 1, callId: 'root:ptc:3', files: [{ path: 'nested/notes.txt', description: 'nested delivery' }] })
  push('tool/ptc-dispatch', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:3', name: 'present', arguments: { files: [{ path: 'nested/notes.txt' }] }, isError: false, content: [{ type: 'text', text: 'Presented' }] })
  push('tool/ptc-dispatch-start', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:4', name: 'write', arguments: { file_path: 'nested/failed.txt', content: 'x' } })
  push('tool/ptc-dispatch', { rootCallId: 'root', parentCallId: 'root', subCallId: 'root:ptc:4', name: 'write', arguments: { file_path: 'nested/failed.txt', content: 'x' }, isError: true, content: [{ type: 'text', text: 'denied' }] })
  okResult(1, 1, 'root', undefined)

  const result = buildFileIndex(log, { id: 's2', cwd: CWD })
  const notes = result.items.find(item => item.name === 'notes.txt')
  assert.equal(notes.path, path.join(CWD, 'nested', 'notes.txt'))
  assert.equal(notes.owner.key, 'model:acme/model-a')
  assert.equal(notes.description, 'nested delivery')
  assert.deepEqual(notes.evidence, ['write', 'present'])
  assert.equal(result.items.some(item => item.name === 'failed.txt'), false)
  const image = result.items.find(item => item.attachment?.attachmentId === ref.attachmentId)
  assert.equal(image.owner.key, 'model:acme/model-a')
  assert.equal(image.category, 'image')
})

test('uses live workspace summaries and lets direct production outrank a Markdown mention', () => {
  const { log, push, modelStep, okResult } = makeLog()
  push('turn/start', { turn: 1 })
  modelStep(1, 1, 'acme', 'model-a', { id: 'link', name: 'read', args: {} }, '保存为 [演示](<C:\\work\\demo\\out\\slides.pptx>)')
  push('workspace/changes', { turn: 1 })
  const result = buildFileIndex(log, { id: 's3', cwd: CWD }, {
    workspaceSummary: seq => ({ cwd: CWD, turn: 1, files: [{ path: 'out/slides.pptx' }, { path: 'out/table.xlsx' }], seq }),
  })
  const slides = result.items.find(item => item.name === 'slides.pptx')
  assert.equal(slides.owner.key, 'model:acme/model-a')
  assert.equal(slides.ownerConfidence, 2)
  assert.deepEqual(slides.evidence, ['mention', 'workspace-change'])
  assert.equal(result.items.find(item => item.name === 'table.xlsx').category, 'spreadsheet')

  // A mention attributed to model-a followed by a direct creation from model-b hands ownership to model-b.
  const events = [
    { type: 'assistant/message', seq: 1, time: 1, data: { turn: 1, step: 1, message: { role: 'assistant', source: { kind: 'model', provider: 'p', model: 'model-a' }, content: [{ type: 'text', text: '[x](C:\\work\\demo\\x.bin)' }] } } },
    { type: 'tool/call', seq: 2, time: 2, data: { turn: 1, step: 2, callId: 'c', name: 'write', arguments: '{}' } },
    { type: 'tool/result', seq: 3, time: 3, data: { turn: 1, step: 2, meta: { path: 'C:\\work\\demo\\x.bin' }, message: { role: 'tool', toolCallId: 'c', isError: false, content: [] } } },
  ]
  const owned = buildFileIndex(events, { id: 's4', cwd: CWD }).items.find(item => item.name === 'x.bin')
  assert.equal(owned.owner.key, 'model:p/model-a') // the tool call had no model metadata, so it inherits the current model
  const eventsB = structuredClone(events)
  eventsB[0].data.message.source.model = 'model-a'
  eventsB[1].seq = 2
  const stepB = { type: 'assistant/message', seq: 1.5, time: 1.5, data: { turn: 1, step: 2, message: { role: 'assistant', source: { kind: 'model', provider: 'p', model: 'model-b' }, content: [] } } }
  const mixed = buildFileIndex([events[0], stepB, { ...events[1], seq: 2 }, events[2]], { id: 's5', cwd: CWD }).items.find(item => item.name === 'x.bin')
  assert.equal(mixed.owner.key, 'model:p/model-b')
  // Model A only linked the path; it did not edit it, so it is not a contributor.
  assert.deepEqual(mixed.contributors.map(o => o.key), [])
})

test('successful ppt tool text yields local artifacts but failed results do not', () => {
  const { log, modelStep, okResult, push } = makeLog()
  push('turn/start', { turn: 1 })
  modelStep(1, 1, 'acme', 'model-a', { id: 'p1', name: 'ppt_create', args: {} })
  okResult(1, 1, 'p1', undefined, [{ type: 'text', text: '可直接修改的 PPTX：C:\\work\\demo\\deck\\方案.pptx\n可继续编辑的项目：C:\\work\\demo\\deck\\方案.json' }])
  modelStep(1, 2, 'acme', 'model-a', { id: 'p2', name: 'ppt_render', args: {} })
  push('tool/result', { turn: 1, step: 2, message: { role: 'tool', toolCallId: 'p2', isError: true, content: [{ type: 'text', text: '失败：C:\\work\\demo\\deck\\broken.pptx' }] } })
  const result = buildFileIndex(log, { id: 's6', cwd: CWD })
  assert.deepEqual(result.items.map(item => item.name).sort(), ['方案.json', '方案.pptx'])
  assert.equal(result.items.find(item => item.name === '方案.pptx').category, 'presentation')
  assert.equal(result.items.every(item => item.evidence.includes('ppt-tool')), true)
})

test('includes document conversion outputs and excludes transient render previews', () => {
  const { log, modelStep, okResult, push } = makeLog()
  push('turn/start', { turn: 1 })
  modelStep(1, 1, 'acme', 'model-a', { id: 'office1', name: 'office_convert', args: {} })
  okResult(1, 1, 'office1', { path: CWD + '\\out\\converted.html', file: CWD + '\\out\\converted.html' })
  modelStep(1, 2, 'acme', 'model-a', { id: 'render1', name: 'office_render', args: {} })
  okResult(1, 2, 'render1', null, [{ type: 'image', attachment: { attachmentId: 'sha256:renderpreview', mediaType: 'image/png', bytes: 10, width: 10, height: 10, name: 'render-1.png' } }])
  modelStep(1, 3, 'acme', 'model-a', { id: 'office2', name: 'document_recalculate', args: {} })
  okResult(1, 3, 'office2', { path: CWD + '\\out\\budget.xlsx' })

  const result = buildFileIndex(log, { id: 's7', cwd: CWD })
  assert.deepEqual(result.items.map(item => item.name).sort(), ['budget.xlsx', 'converted.html'])
  const converted = result.items.find(item => item.name === 'converted.html')
  assert.equal(converted.owner.key, 'model:acme/model-a')
  assert.deepEqual(converted.evidence, ['document-tool'])
  assert.equal(result.items.some(item => item.name === 'render-1.png'), false)
  assert.equal(result.items.some(item => item.evidence.includes('image-generation')), false)
})

test('a regenerated image at the same path replaces the saved attachment copy', () => {
  const { log, modelStep, okResult, push } = makeLog()
  push('turn/start', { turn: 1 })
  const first = { attachmentId: 'sha256:firstcopy', mediaType: 'image/png', bytes: 10, width: 8, height: 8, name: 'generated-image' }
  const second = { attachmentId: 'sha256:secondcopy', mediaType: 'image/png', bytes: 20, width: 8, height: 8, name: 'generated-image' }
  modelStep(1, 1, 'acme', 'model-a', { id: 'g1', name: 'generate_image', args: {} })
  okResult(1, 1, 'g1', { kind: 'dsh-image-gen', provider: 'imagecloud', model: 'image-model', attachment: first, savedTo: CWD + '\\out\\figure.png' })
  modelStep(1, 2, 'acme', 'model-a', { id: 'g2', name: 'generate_image', args: {} })
  okResult(1, 2, 'g2', { kind: 'dsh-image-gen', provider: 'imagecloud', model: 'image-model', attachment: second, savedTo: CWD + '\\out\\figure.png' })

  const result = buildFileIndex(log, { id: 's8', cwd: CWD })
  assert.equal(result.items.length, 1)
  const figure = result.items[0]
  assert.equal(figure.name, 'figure.png')
  assert.equal(figure.attachment.attachmentId, 'sha256:secondcopy')
  assert.equal(figure.owner.key, 'model:imagecloud/image-model')
})
