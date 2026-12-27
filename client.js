window.__ModuleLoader__.load({
  id: '@local/conversation-workbench',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React
    const NS = 'conversation-workbench'

    const DICT = {
      zh: {
        'tab.label': '工作台',
        'page.title': '文件工作台',
        'page.subtitle': '这个对话里，模型生成的文件和你发送的文件都在这里。',
        'page.refresh': '刷新',
        'page.refreshing': '正在刷新…',
        'stats.all': '全部文件',
        'stats.user': '我提供的',
        'stats.model': '模型生成',
        'source.word': 'Word 排版预览',
        'word.open': '在右栏打开 {name}',
        'word.download': '无法打开预览，已改为下载 PDF。',
        'word.failed': '无法读取这份 PDF，请刷新工作台或重新生成预览。',
        'filter.sources': '来源',
        'filter.types': '类型',
        'filter.allSources': '全部来源',
        'filter.allTypes': '全部类型',
        'source.user': '我提供的',
        'source.unknownModel': '未知模型',
        'source.youTag': '你',
        'source.count': '{count} 个文件',
        'source.collapse': '收起这个来源',
        'source.expand': '展开这个来源',
        'category.image': '图片',
        'category.word': 'Word 文档',
        'category.presentation': '演示文稿（PPT）',
        'category.spreadsheet': '表格',
        'category.pdf': 'PDF',
        'category.text': '文本与 Markdown',
        'category.data': '数据与配置',
        'category.code': '代码与网页',
        'category.audio': '音频',
        'category.video': '视频',
        'category.archive': '压缩包',
        'category.other': '其他',
        'evidence.userUpload': '我发送的',
        'evidence.modelOutput': '模型生成',
        'evidence.present': '已交付',
        'evidence.imageGeneration': 'AI 生成图像',
        'evidence.pptTool': 'PPT 工具生成',
        'evidence.documentTool': '文档工具生成',
        'evidence.workspaceChange': '对话中改动',
        'evidence.mention': '回复中引用',
        'evidence.fileCreate': '文件工具创建',
        'evidence.fileEdit': '文件工具修改',
        'evidence.generic': '模型生成',
        'card.openDetails': '查看 {name} 的详情',
        'card.preview': '预览',
        'card.open': '打开',
        'card.download': '下载',
        'card.missing': '文件已不在原位置',
        'card.attachmentOnly': '随消息发送的附件',
        'card.fromAttachment': '来自会话附件',
        'card.attachmentFallback': '原工作区文件已移除，仍可查看保存在会话里的副本。',
        'state.loadingTitle': '正在整理文件…',
        'state.loadingDesc': '正在读取本对话中的附件、生成结果和文件改动。',
        'state.errorTitle': '暂时无法读取这个对话的文件',
        'state.errorDesc': '请检查连接后重试。',
        'state.retry': '重试',
        'state.refreshError': '刷新失败，当前显示的是上一次整理的结果。',
        'state.emptyTitle': '这个对话里还没有文件',
        'state.emptyDesc': '你发送的附件，以及模型生成的图片、文档和代码，都会自动出现在这里。',
        'state.emptyFilterTitle': '当前筛选下没有文件',
        'state.emptyFilterDesc': '试试切换到全部来源或全部类型。',
        'state.noSessionTitle': '还没有选中的对话',
        'state.noSessionDesc': '打开一个对话后，再来查看其中的文件。',
        'running.hint': '对话进行中，文件会自动更新',
        'detail.back': '返回工作台',
        'detail.backList': '返回文件列表',
        'detail.preview': '文件预览',
        'detail.source': '来源',
        'detail.type': '类型',
        'detail.size': '大小',
        'detail.time': '时间',
        'detail.path': '路径',
        'detail.note': '说明',
        'detail.evidence': '收录依据',
        'detail.collaborators': '共同修改',
        'detail.unknown': '未知',
        'detail.noPreviewTitle': '这类文件暂不支持页内预览',
        'detail.noPreviewDesc': '下载文件，或用系统应用打开查看。',
        'detail.missingTitle': '原文件已不可用',
        'detail.missingDesc': '生成它的记录还在，但文件已被移动或删除。',
        'detail.imageFailed': '图片无法显示，请下载后查看。',
        'detail.previewLoading': '正在加载预览…',
        'detail.previewFailed': '预览加载失败。',
        'detail.previewTooLarge': '文件较大，请下载后查看。',
        'detail.textTruncated': '仅显示文件开头的一部分内容。',
        'detail.openSystem': '用系统应用打开',
        'detail.opening': '正在打开…',
        'detail.download': '下载文件',
        'detail.attachmentNoOpen': '会话附件可下载后查看。',
        'detail.imageAlt': '{name} 的预览',
        'detail.pdfTitle': '{name} 的 PDF 预览',
        'detail.noPath': '会话附件（无工作区路径）',
        'detail.footNote': '文件来自本对话的持久记录，并按当前工作区状态核对。',
        'action.openFailed': '无法用系统应用打开，请尝试下载后查看。',
        'action.desktopUnavailable': '当前环境不支持直接打开，请下载后查看。',
        'action.openUnavailable': '文件已不可用或无法打开，请刷新后重试。',
        'state.sessionNotFoundTitle': '找不到这个对话的记录',
        'state.sessionNotFoundDesc': '它可能已被移除。请换一个对话后再试。',
      },
      en: {
        'tab.label': 'Workbench',
        'page.title': 'File workbench',
        'page.subtitle': 'Every file shared in this conversation — yours and the models’ — in one place.',
        'page.refresh': 'Refresh',
        'page.refreshing': 'Refreshing…',
        'stats.all': 'All files',
        'stats.user': 'From you',
        'stats.model': 'Model outputs',
        'source.word': 'Word layout previews',
        'word.open': 'Open {name} in the sidebar',
        'word.download': 'Preview unavailable. Downloading the PDF instead.',
        'word.failed': 'Cannot read this PDF. Refresh the workbench or generate the preview again.',
        'filter.sources': 'Source',
        'filter.types': 'Type',
        'filter.allSources': 'All sources',
        'filter.allTypes': 'All types',
        'source.user': 'From you',
        'source.unknownModel': 'Unknown model',
        'source.youTag': 'You',
        'source.count': '{count} files',
        'source.collapse': 'Collapse this source',
        'source.expand': 'Expand this source',
        'category.image': 'Images',
        'category.word': 'Word documents',
        'category.presentation': 'Presentations (PPT)',
        'category.spreadsheet': 'Spreadsheets',
        'category.pdf': 'PDF',
        'category.text': 'Text & Markdown',
        'category.data': 'Data & config',
        'category.code': 'Code & web',
        'category.audio': 'Audio',
        'category.video': 'Video',
        'category.archive': 'Archives',
        'category.other': 'Other',
        'evidence.userUpload': 'Sent by you',
        'evidence.modelOutput': 'Model output',
        'evidence.present': 'Delivered',
        'evidence.imageGeneration': 'AI-generated image',
        'evidence.pptTool': 'Generated by PPT tool',
        'evidence.documentTool': 'Generated by document tool',
        'evidence.workspaceChange': 'Changed in chat',
        'evidence.mention': 'Linked in reply',
        'evidence.fileCreate': 'Created by file tool',
        'evidence.fileEdit': 'Edited by file tool',
        'evidence.generic': 'Model output',
        'card.openDetails': 'View details for {name}',
        'card.preview': 'Preview',
        'card.open': 'Open',
        'card.download': 'Download',
        'card.missing': 'File is no longer at its original path',
        'card.attachmentOnly': 'Attachment sent with a message',
        'card.fromAttachment': 'From conversation attachment',
        'card.attachmentFallback': 'The original workspace file was removed; the copy saved in this conversation is still available.',
        'state.loadingTitle': 'Organizing files…',
        'state.loadingDesc': 'Reading attachments, generated results, and file changes in this conversation.',
        'state.errorTitle': 'Could not read files for this conversation',
        'state.errorDesc': 'Check the connection and try again.',
        'state.retry': 'Retry',
        'state.refreshError': 'Refresh failed; showing the last result.',
        'state.emptyTitle': 'No files in this conversation yet',
        'state.emptyDesc': 'Attachments you send and images, documents, and code produced by models will appear here automatically.',
        'state.emptyFilterTitle': 'No files match these filters',
        'state.emptyFilterDesc': 'Try all sources or all types.',
        'state.noSessionTitle': 'No conversation selected',
        'state.noSessionDesc': 'Open a conversation to see its files here.',
        'running.hint': 'Conversation in progress — files refresh automatically',
        'detail.back': 'Back to workbench',
        'detail.backList': 'Back to files',
        'detail.preview': 'File preview',
        'detail.source': 'Source',
        'detail.type': 'Type',
        'detail.size': 'Size',
        'detail.time': 'Time',
        'detail.path': 'Path',
        'detail.note': 'Note',
        'detail.evidence': 'Included because',
        'detail.collaborators': 'Also edited by',
        'detail.unknown': 'Unknown',
        'detail.noPreviewTitle': 'No inline preview for this type',
        'detail.noPreviewDesc': 'Download it or open it in its system app.',
        'detail.missingTitle': 'The original file is unavailable',
        'detail.missingDesc': 'It was produced in this conversation, but the file has since been moved or deleted.',
        'detail.imageFailed': 'The image could not be displayed. Download it to view it.',
        'detail.previewLoading': 'Loading preview…',
        'detail.previewFailed': 'Preview failed to load.',
        'detail.previewTooLarge': 'This file is too large to preview here. Download it to read it.',
        'detail.textTruncated': 'Showing only the beginning of the file.',
        'detail.openSystem': 'Open in system app',
        'detail.opening': 'Opening…',
        'detail.download': 'Download file',
        'detail.attachmentNoOpen': 'Conversation attachments can be downloaded to view.',
        'detail.imageAlt': 'Preview of {name}',
        'detail.pdfTitle': 'PDF preview of {name}',
        'detail.noPath': 'Conversation attachment (no workspace path)',
        'detail.footNote': 'Files come from this conversation’s durable record and are checked against the current workspace.',
        'action.openFailed': 'Could not open in its system app. Try downloading the file instead.',
        'action.desktopUnavailable': 'Opening in a system app is unavailable here. Download the file instead.',
        'action.openUnavailable': 'The file is no longer available or cannot be opened. Refresh and try again.',
        'state.sessionNotFoundTitle': 'This conversation could not be found',
        'state.sessionNotFoundDesc': 'It may have been removed. Open another conversation and try again.',
      },
    }

    const CATEGORY_ORDER = ['image', 'word', 'presentation', 'spreadsheet', 'pdf', 'text', 'data', 'code', 'audio', 'video', 'archive', 'other']
    const MAX_TEXT_PREVIEW_BYTES = 512 * 1024
    const MAX_TEXT_PREVIEW_CHARS = 200000

    const STYLE = `
.cw-root{height:100%;min-height:0;overflow-y:auto;overflow-x:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:14px;line-height:1.5;scrollbar-gutter:stable}
.cw-root *,.cw-root *::before,.cw-root *::after{box-sizing:border-box}
.cw-shell{width:100%;max-width:1180px;min-height:100%;margin:0 auto;padding:26px clamp(16px,3.5vw,40px) 56px;display:flex;flex-direction:column;gap:16px}
.cw-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.cw-heading{display:flex;align-items:flex-start;gap:12px;min-width:0}
.cw-logo{flex:0 0 auto;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1));border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));color:var(--dsw-alias-brand-primary)}
.cw-title{margin:0;font-size:21px;line-height:1.3;font-weight:650;letter-spacing:-.01em}
.cw-subtitle{margin:4px 0 0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.5}
.cw-headerActions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cw-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:32px;padding:5px 11px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;font-weight:550;line-height:1.2;text-decoration:none;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.cw-btn:hover{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.cw-btn:focus-visible,.cw-chip:focus-visible,.cw-cardHit:focus-visible,.cw-miniBtn:focus-visible,.cw-groupToggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.cw-btn:disabled{opacity:.55;cursor:default}
.cw-btnPrimary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.cw-btnPrimary:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 88%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 88%,var(--dsw-alias-label-primary))}
.cw-spin{animation:cw-spin .9s linear infinite}
.cw-banner{display:flex;gap:8px;align-items:flex-start;padding:9px 12px;border-radius:9px;font-size:12.5px;line-height:1.55;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary)}
.cw-banner > svg{flex:none;margin-top:2px}
.cw-bannerInfo{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary)}
.cw-bannerWarn{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 35%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 9%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary)}
.cw-bannerError{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary)}
.cw-runningDot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-brand-primary);display:inline-block;flex:none;margin-top:6px;animation:cw-pulse 1.5s ease-in-out infinite}
.cw-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.cw-statsWord{grid-template-columns:repeat(4,minmax(0,1fr))}
@media (max-width:720px){.cw-statsWord{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cw-stat{display:flex;align-items:center;gap:10px;min-width:0;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.cw-statIcon{width:32px;height:32px;flex:none;border-radius:9px;display:grid;place-items:center;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary)}
.cw-statIconBrand{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary)}
.cw-statText{min-width:0;display:flex;flex-direction:column;gap:1px}
.cw-statLabel{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cw-statValue{font-size:22px;font-weight:650;line-height:1.15;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.cw-filters{display:flex;flex-direction:column;gap:9px;padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.cw-filterRow{display:flex;align-items:flex-start;gap:10px;min-width:0}
.cw-filterLabel{flex:0 0 42px;padding-top:5px;font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-secondary);line-height:1.3}
.cw-chips{display:flex;flex-wrap:wrap;gap:6px;min-width:0;flex:1}
.cw-chip{appearance:none;display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:4px 9px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1.4;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.cw-chip:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}
.cw-chip[aria-pressed="true"]{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary);font-weight:600}
.cw-chipLabel{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px}
.cw-chipCount{font-size:10.5px;font-variant-numeric:tabular-nums;opacity:.82}
.cw-groups{display:flex;flex-direction:column;gap:20px}
.cw-group{min-width:0}
.cw-groupHeader{display:flex;align-items:center;min-width:0}
.cw-groupToggle{appearance:none;flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:6px 4px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.cw-groupBadge{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1)}
.cw-groupBadgeModel{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1))}
.cw-groupTitles{min-width:0;display:flex;flex-direction:column;gap:1px;flex:1}
.cw-groupTitleRow{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.cw-groupTitle{font-size:14.5px;font-weight:650;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.cw-groupProvider{font-size:11px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:5px;padding:1px 5px;line-height:1.4;white-space:nowrap}
.cw-groupCount{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.35;font-variant-numeric:tabular-nums}
.cw-groupChevron{flex:none;color:var(--dsw-alias-label-secondary);transition:transform .16s ease}
.cw-groupChevron[data-collapsed="true"]{transform:rotate(-90deg)}
.cw-cat{min-width:0;margin-top:8px}
.cw-catHeader{display:flex;align-items:center;gap:7px;margin:0 2px 8px;min-width:0}
.cw-catTitle{font-size:12px;font-weight:650;color:var(--dsw-alias-label-secondary);line-height:1.4;white-space:nowrap}
.cw-catCount{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;border-radius:999px;padding:0 6px;line-height:1.55;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
.cw-catLine{flex:1;height:1px;background:var(--dsw-alias-border-l1);min-width:12px}
.cw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:11px;align-items:stretch}
.cw-card{min-width:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;overflow:hidden;transition:border-color .16s ease}
.cw-card:hover{border-color:var(--dsw-alias-border-l2)}
.cw-cardMissing{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 72%,var(--dsw-alias-bg-base))}
.cw-cardHit{appearance:none;display:flex;flex-direction:column;flex:1;min-width:0;width:100%;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.cw-thumb{position:relative;width:100%;height:108px;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-2)),var(--dsw-alias-bg-layer-2) 62%);overflow:hidden;border-bottom:1px solid var(--dsw-alias-border-l1)}
.cw-typeArt{display:flex;align-items:center;justify-content:center;color:color-mix(in srgb,var(--dsw-alias-brand-primary) 72%,var(--dsw-alias-label-primary));opacity:.88}
.cw-cardMissing .cw-typeArt{opacity:.5}
.cw-thumbImg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;background:var(--dsw-alias-bg-layer-2)}
.cw-extBadge{position:absolute;right:9px;bottom:8px;padding:1px 5px;border-radius:5px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:9.5px;font-weight:700;letter-spacing:.045em;line-height:1.55;text-transform:uppercase;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cw-body{display:flex;flex-direction:column;gap:5px;flex:1;min-width:0;padding:10px 11px 8px}
.cw-name{font-size:13px;font-weight:600;line-height:1.42;word-break:break-word;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cw-sub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.35}
.cw-path{font-size:11px;line-height:1.4;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.cw-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:1px}
.cw-tag{display:inline-flex;align-items:center;max-width:100%;padding:1px 6px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10.5px;line-height:1.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cw-tagEvidence{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,var(--dsw-alias-bg-layer-1));color:color-mix(in srgb,var(--dsw-alias-brand-primary) 78%,var(--dsw-alias-label-primary))}
.cw-tagMissing{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary)}
.cw-cardActions{display:flex;align-items:center;gap:2px;flex-wrap:wrap;padding:1px 6px 7px;margin-top:auto}
.cw-miniBtn{appearance:none;display:inline-flex;align-items:center;gap:4px;padding:4px 6px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;font-weight:550;line-height:1.35;text-decoration:none;cursor:pointer;white-space:nowrap}
.cw-miniBtn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cw-miniBtn:disabled{opacity:.55;cursor:default}
.cw-state{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:7px;padding:52px 22px;border:1px dashed var(--dsw-alias-border-l2);border-radius:14px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 65%,transparent);min-height:260px}
.cw-stateIcon{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);margin-bottom:4px}
.cw-stateIconError{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary)}
.cw-stateTitle{margin:0;font-size:15px;font-weight:650;line-height:1.4}
.cw-stateDesc{margin:0;max-width:470px;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.cw-stateActions{margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.cw-loadingHead{display:flex;align-items:center;gap:9px;color:var(--dsw-alias-label-secondary)}
.cw-loadingHeadIcon{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary)}
.cw-loadingTitle{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);line-height:1.4}
.cw-loadingDesc{font-size:12px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.cw-progress{width:100%;height:3px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;margin-top:2px}
.cw-progressBar{width:36%;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);animation:cw-indeterminate 1.25s ease-in-out infinite}
.cw-skeletonGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:11px;width:100%}
.cw-skeletonCard{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;overflow:hidden;background:var(--dsw-alias-bg-layer-1)}
.cw-skeletonThumb{height:108px;background:var(--dsw-alias-bg-layer-2);animation:cw-pulse 1.6s ease-in-out infinite}
.cw-skeletonLines{padding:12px;display:flex;flex-direction:column;gap:8px}
.cw-skeletonLine{height:9px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);animation:cw-pulse 1.6s ease-in-out infinite}
.cw-skeletonLineShort{width:42%}
.cw-detailTop{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}
.cw-detailHeading{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.cw-detailTitle{margin:0;font-size:18px;font-weight:650;line-height:1.4;word-break:break-word}
.cw-detailTags{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.cw-detailLayout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(260px,1fr);gap:14px;align-items:start}
.cw-panel{border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);min-width:0}
.cw-previewPanel{padding:12px;min-height:320px;display:flex;flex-direction:column;justify-content:center}
.cw-previewStage{width:100%;display:flex;align-items:center;justify-content:center;min-height:300px;max-height:68vh;background:var(--dsw-alias-bg-layer-2);border-radius:9px;overflow:hidden}
.cw-previewImage{display:block;max-width:100%;max-height:68vh;width:auto;height:auto;object-fit:contain}
.cw-previewFrame{display:block;width:100%;height:min(68vh,720px);border:0;border-radius:9px;background:var(--dsw-alias-bg-layer-2)}
.cw-previewText{margin:0;width:100%;max-height:68vh;overflow:auto;padding:14px 15px;border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:12px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2}
.cw-previewMeta{margin:8px 2px 0;font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.cw-previewEmpty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:7px;padding:40px 18px;min-height:296px}
.cw-previewEmptyIcon{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);margin-bottom:3px}
.cw-previewEmptyTitle{margin:0;font-size:14px;font-weight:650;line-height:1.45}
.cw-previewEmptyDesc{margin:0;max-width:390px;font-size:12px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.cw-previewLoading{display:flex;align-items:center;justify-content:center;gap:8px;min-height:240px;color:var(--dsw-alias-label-secondary);font-size:12.5px}
.cw-infoPanel{padding:14px;display:flex;flex-direction:column;gap:13px}
.cw-infoActions{display:flex;flex-wrap:wrap;gap:8px}
.cw-infoActions .cw-btn{flex:1 1 auto}
.cw-infoHint{margin:0;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.cw-desc{padding:10px 11px;border-radius:9px;background:var(--dsw-alias-bg-layer-2);font-size:12.5px;line-height:1.65;word-break:break-word;white-space:pre-wrap}
.cw-fields{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px 12px;margin:0;font-size:12px;line-height:1.5}
.cw-fields dt{color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cw-fields dd{margin:0;min-width:0;overflow-wrap:anywhere;word-break:break-word;color:var(--dsw-alias-label-primary)}
.cw-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:11.5px;line-height:1.6}
.cw-footNote{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);border-top:1px solid var(--dsw-alias-border-l1);padding-top:10px}
@keyframes cw-spin{to{transform:rotate(360deg)}}
@keyframes cw-pulse{0%,100%{opacity:.55}50%{opacity:.95}}
@keyframes cw-indeterminate{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}
@media (max-width: 820px){.cw-detailLayout{grid-template-columns:minmax(0,1fr)}.cw-previewPanel{min-height:220px}.cw-previewStage{min-height:200px}}
@media (max-width: 640px){.cw-shell{padding:18px 14px 40px;gap:13px}.cw-title{font-size:18px}.cw-stats{gap:7px}.cw-stat{padding:9px 10px;gap:7px}.cw-statValue{font-size:19px}.cw-statIcon{display:none}.cw-filterRow{gap:8px}.cw-filterLabel{flex-basis:36px}.cw-grid,.cw-skeletonGrid{grid-template-columns:repeat(auto-fill,minmax(164px,1fr));gap:9px}.cw-thumb,.cw-skeletonThumb{height:96px}.cw-cardActions{gap:0;padding:1px 4px 6px}.cw-miniBtn{padding:4px 5px;font-size:10.5px}.cw-previewText{font-size:11.5px}.cw-previewFrame{height:60vh}.cw-groupToggle{gap:8px}.cw-detailTitle{font-size:16px}}
@media (prefers-reduced-motion: reduce){.cw-spin,.cw-runningDot,.cw-progressBar,.cw-skeletonThumb,.cw-skeletonLine{animation:none}.cw-progressBar{width:100%}}
`

    const ICONS = {
      workbench: [h('rect', { key: 'a', x: 3, y: 3, width: 7.5, height: 7.5, rx: 1.8 }), h('rect', { key: 'b', x: 13.5, y: 3, width: 7.5, height: 7.5, rx: 1.8 }), h('rect', { key: 'c', x: 3, y: 13.5, width: 7.5, height: 7.5, rx: 1.8 }), h('path', { key: 'd', d: 'M13.5 17.25h7.5M17.25 13.5v7.5' })],
      refresh: [h('path', { key: 'a', d: 'M20 11a8 8 0 0 0-14.5-3.5' }), h('path', { key: 'b', d: 'M4 4v4h4' }), h('path', { key: 'c', d: 'M4 13a8 8 0 0 0 14.5 3.5' }), h('path', { key: 'd', d: 'M20 20v-4h-4' })],
      download: [h('path', { key: 'a', d: 'M12 4v11' }), h('path', { key: 'b', d: 'm8 11 4 4 4-4' }), h('path', { key: 'c', d: 'M5 19h14' })],
      openExternal: [h('path', { key: 'a', d: 'M14 5h5v5' }), h('path', { key: 'b', d: 'M19 5l-8 8' }), h('path', { key: 'c', d: 'M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4' })],
      eye: [h('path', { key: 'a', d: 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z' }), h('circle', { key: 'b', cx: 12, cy: 12, r: 2.7 })],
      arrowLeft: [h('path', { key: 'a', d: 'M19 12H5' }), h('path', { key: 'b', d: 'm11 6-6 6 6 6' })],
      chevronDown: [h('path', { key: 'a', d: 'm6 9 6 6 6-6' })],
      user: [h('circle', { key: 'a', cx: 12, cy: 8, r: 3.5 }), h('path', { key: 'b', d: 'M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5' })],
      upload: [h('path', { key: 'a', d: 'M12 16V5' }), h('path', { key: 'b', d: 'm8 9 4-4 4 4' }), h('path', { key: 'c', d: 'M5 19h14' })],
      sparkles: [h('path', { key: 'a', d: 'M11 3l1.6 4.4L17 9l-4.4 1.6L11 15l-1.6-4.4L5 9l4.4-1.6L11 3Z' }), h('path', { key: 'b', d: 'M18.5 14l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z' }), h('path', { key: 'c', d: 'M4.5 15.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5L2.5 18l1.5-.5.5-1.5Z' })],
      image: [h('rect', { key: 'a', x: 3, y: 4, width: 18, height: 16, rx: 2.5 }), h('circle', { key: 'b', cx: 8.5, cy: 9.5, r: 1.5 }), h('path', { key: 'c', d: 'm4 17 5-4.5 4 3.5 3-2.5 4 3.5' })],
      doc: [h('path', { key: 'a', d: 'M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z' }), h('path', { key: 'b', d: 'M14 3v5h4' }), h('path', { key: 'c', d: 'M9 12h6M9 16h6' })],
      word: [h('path', { key: 'a', d: 'M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z' }), h('path', { key: 'b', d: 'M14 3v5h4' }), h('path', { key: 'c', d: 'm8.2 11.7 1.2 4 1.6-3.1 1.6 3.1 1.2-4' })],
      presentation: [h('rect', { key: 'a', x: 3, y: 5, width: 18, height: 13, rx: 2 }), h('path', { key: 'b', d: 'M8 18l-1.5 2.5M16 18l1.5 2.5' }), h('path', { key: 'c', d: 'M8.5 14v-2.5M12 14V9M15.5 14v-4' })],
      spreadsheet: [h('rect', { key: 'a', x: 4, y: 4, width: 16, height: 16, rx: 2 }), h('path', { key: 'b', d: 'M4 10h16M4 15h16M10 4v16' })],
      text: [h('path', { key: 'a', d: 'M5 6h14M5 11h14M5 16h9' })],
      data: [h('path', { key: 'a', d: 'M8 4H7a2 2 0 0 0-2 2v3a2 2 0 0 1-2 3 2 2 0 0 1 2 3v3a2 2 0 0 0 2 2h1' }), h('path', { key: 'b', d: 'M16 4h1a2 2 0 0 1 2 2v3a2 2 0 0 0 2 3 2 2 0 0 0-2 3v3a2 2 0 0 1-2 2h-1' })],
      code: [h('path', { key: 'a', d: 'm8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14' })],
      audio: [h('path', { key: 'a', d: 'M9 18V6l10-2v12' }), h('circle', { key: 'b', cx: 6.5, cy: 18, r: 2.5 }), h('circle', { key: 'c', cx: 16.5, cy: 16, r: 2.5 })],
      video: [h('rect', { key: 'a', x: 3, y: 5, width: 18, height: 14, rx: 2.5 }), h('path', { key: 'b', d: 'm10 9 5 3-5 3V9Z' })],
      archive: [h('path', { key: 'a', d: 'M4 7h16v13H4zM3 4h18v3H3zM10 11h4' })],
      other: [h('path', { key: 'a', d: 'M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z' }), h('path', { key: 'b', d: 'M14 3v5h4' }), h('path', { key: 'c', d: 'M9 13h.01M12 13h.01M15 13h.01' })],
      alert: [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M12 7.5v5.5M12 16.2v.1' })],
      info: [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M12 11v5M12 7.7v.1' })],
      folder: [h('path', { key: 'a', d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z' })],
      check: [h('path', { key: 'a', d: 'm5 12.5 4.2 4.2L19 7' })],
      retry: [h('path', { key: 'a', d: 'M20 11a8 8 0 0 0-14.5-3.5' }), h('path', { key: 'b', d: 'M4 4v4h4' }), h('path', { key: 'c', d: 'M4 13a8 8 0 0 0 14.5 3.5' }), h('path', { key: 'd', d: 'M20 20v-4h-4' })],
    }

    const CATEGORY_ICON = {
      image: 'image', word: 'word', presentation: 'presentation', spreadsheet: 'spreadsheet', pdf: 'doc',
      text: 'text', data: 'data', code: 'code', audio: 'audio', video: 'video', archive: 'archive', other: 'other',
    }

    function Icon(props) {
      const { name, size = 18, className, strokeWidth = 1.8 } = props
      return h('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', width: size, height: size,
        fill: 'none', stroke: 'currentColor', strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false', className,
      }, ...(ICONS[name] || ICONS.other))
    }

    function TypeGlyph(props) {
      return h(Icon, { name: CATEGORY_ICON[props.category] || 'other', size: props.size || 40, strokeWidth: 1.55 })
    }

    function fallbackTranslate(lang) {
      return (key, params) => {
        let text = (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key
        if (params) text = text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
        return text
      }
    }

    function useLocaleTick(locale) {
      const subscribe = useCallback((callback) => {
        if (!locale || typeof locale.subscribe !== 'function') return () => {}
        try {
          const off = locale.subscribe(callback)
          return typeof off === 'function' ? off : () => {}
        } catch { return () => {} }
      }, [locale])
      const getSnapshot = useCallback(() => {
        try {
          const snap = locale && typeof locale.getSnapshot === 'function' ? locale.getSnapshot() : null
          return snap ? `${snap.revision}:${snap.active}` : '0'
        } catch { return '0' }
      }, [locale])
      useSyncExternalStore(subscribe, getSnapshot, () => '0')
    }

    function localeTagOf(locale) {
      try {
        const snap = locale && typeof locale.getSnapshot === 'function' ? locale.getSnapshot() : null
        if (snap && typeof snap.active === 'string' && snap.active) return snap.active
      } catch { /* use fallback */ }
      return 'zh'
    }

    function groupLabel(group, t) {
      if (group.kind === 'word') return t('source.word')
      if (group.kind === 'user') return t('source.user')
      return group.label || group.model || t('source.unknownModel')
    }

    function formatBytes(bytes, t) {
      if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) return t('detail.unknown')
      if (bytes < 1024) return `${Math.round(bytes)} B`
      const units = ['KB', 'MB', 'GB', 'TB']
      let value = bytes / 1024
      let unit = 0
      while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit += 1 }
      const rounded = value >= 100 ? Math.round(value) : Math.round(value * 10) / 10
      return `${rounded} ${units[unit]}`
    }

    function formatTime(ms, tag, t) {
      if (typeof ms !== 'number' || !Number.isFinite(ms)) return t('detail.unknown')
      try {
        const date = new Date(ms)
        if (Number.isNaN(date.getTime())) return t('detail.unknown')
        return new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date)
      } catch { return t('detail.unknown') }
    }

    function evidenceLabelKey(code) {
      switch (code) {
        case 'user-upload': return 'evidence.userUpload'
        case 'write': return 'evidence.fileCreate'
        case 'edit': return 'evidence.fileEdit'
        case 'present': return 'evidence.present'
        case 'image-generation': return 'evidence.imageGeneration'
        case 'ppt-tool': return 'evidence.pptTool'
        case 'document-tool': return 'evidence.documentTool'
        case 'workspace-change': return 'evidence.workspaceChange'
        case 'mention': return 'evidence.mention'
        default: return null
      }
    }

    function primaryEvidenceKey(item) {
      if (item.storage === 'word') return 'source.word'
      const evidence = Array.isArray(item.evidence) ? item.evidence : []
      if (item.origin === 'user' || evidence.includes('user-upload')) return 'evidence.userUpload'
      if (evidence.includes('image-generation')) return 'evidence.imageGeneration'
      if (evidence.includes('present')) return 'evidence.present'
      if (evidence.includes('write') || evidence.includes('edit')) return 'evidence.modelOutput'
      if (evidence.includes('ppt-tool')) return 'evidence.pptTool'
      if (evidence.includes('document-tool')) return 'evidence.documentTool'
      if (evidence.includes('workspace-change')) return 'evidence.workspaceChange'
      if (evidence.includes('mention')) return 'evidence.mention'
      return 'evidence.generic'
    }

    function evidenceSummary(item, t) {
      const evidence = Array.isArray(item.evidence) ? item.evidence : []
      const out = []
      for (const code of evidence) {
        const key = evidenceLabelKey(code)
        if (!key) continue
        const label = t(key)
        if (!out.includes(label)) out.push(label)
      }
      return out.join(' · ') || t(primaryEvidenceKey(item))
    }

    // Word owns the session index. Never enumerate a shared folder or trust paths from events.
    function withWordPreviews(history, roster, sessionId) {
      if (!history || history.sessionId !== sessionId) return null
      if (roster?.sessionId !== sessionId || !Array.isArray(roster.files)) return history
      const pathKey = value => /^[A-Za-z]:[\\/]/.test(value) ? value.replace(/\\/g, '/').toLowerCase() : value
      const seen = new Set(history.groups.flatMap(group => group.items.filter(item => item.available && item.path).map(item => pathKey(item.path))))
      const items = []
      for (const file of roster.files) {
        if (file?.legacy || typeof file?.name !== 'string' || !/^[^\\/\x00-\x1f]+\.pdf$/i.test(file.name) || typeof file.path !== 'string'
            || !/^(?:[a-z]:[\\/]|\/)/i.test(file.path) || /(?:^|[\\/])\.\.?(?:[\\/]|$)/.test(file.path)
            || file.path.split(/[\\/]/).pop() !== file.name || seen.has(pathKey(file.path))) continue
        seen.add(pathKey(file.path))
        items.push({ id: `word:${encodeURIComponent(file.path)}`, name: file.name, path: file.path, displayPath: file.path,
          storage: 'word', available: true, ext: 'pdf', category: 'pdf', size: file.size,
          mtimeMs: Number.isFinite(file.createdAt) ? file.createdAt : 0 })
      }
      if (!items.length) return history
      items.sort((a,b) => b.mtimeMs - a.mtimeMs)
      const group = { key: 'word-layout', kind: 'word', count: items.length, items }
      return { ...history, total: history.total + items.length, wordCount: items.length, groups: [group, ...history.groups] }
    }

    function wordAddress(sessionId, path) {
      const encoded = path.replace(/\\/g, '/').split('/').map(part => encodeURIComponent(part).replace(/%3A/gi, ':')).join('/')
      return `dsh-resource://file/session/${encodeURIComponent(sessionId)}/${encoded}`
    }

    function assetUrl(sessionId, item, disposition) {
      if (item.storage === 'word') return `api/word-revision.pdf?${new URLSearchParams({ sessionId, name: item.name, disposition })}`
      const query = new URLSearchParams({ sessionId, id: item.id, disposition })
      const version = `${item.lastSeq || 0}${item.mtimeMs ? `-${Math.round(item.mtimeMs)}` : ''}`
      if (version !== '0') query.set('v', version)
      return `api/workbench.asset?${query.toString()}`
    }

    function findInGroups(groups, id) {
      for (const group of groups) {
        for (const item of group.items) {
          if (item.id === id) return { group, item }
        }
      }
      return null
    }

    function countCategories(groups) {
      const counts = new Map()
      for (const group of groups) {
        for (const item of group.items) counts.set(item.category, (counts.get(item.category) || 0) + 1)
      }
      return counts
    }

    function SourceBanner(props) {
      const { kind, icon, text } = props
      return h('div', { className: `cw-banner ${kind === 'error' ? 'cw-bannerError' : kind === 'warn' ? 'cw-bannerWarn' : 'cw-bannerInfo'}`, role: kind === 'error' ? 'alert' : 'status' },
        kind === 'running' ? h('span', { className: 'cw-runningDot', 'aria-hidden': 'true' }) : h(Icon, { name: icon || 'info', size: 16 }),
        h('span', null, text))
    }

    function EmptyState(props) {
      const { icon, title, desc, action, children } = props
      return h('div', { className: 'cw-state', role: props.alert ? 'alert' : undefined },
        h('div', { className: `cw-stateIcon${props.error ? ' cw-stateIconError' : ''}` }, h(Icon, { name: icon || 'folder', size: 23 })),
        h('h2', { className: 'cw-stateTitle' }, title),
        h('p', { className: 'cw-stateDesc' }, desc),
        children || null,
        action ? h('div', { className: 'cw-stateActions' }, action) : null)
    }

    function LoadingState(props) {
      const { t } = props
      return h('div', { className: 'cw-loadingWrap', 'aria-live': 'polite', 'aria-busy': 'true' },
        h('div', { className: 'cw-loadingHead' },
          h('div', { className: 'cw-loadingHeadIcon' }, h(Icon, { name: 'workbench', size: 18 })),
          h('div', null,
            h('div', { className: 'cw-loadingTitle' }, t('state.loadingTitle')),
            h('div', { className: 'cw-loadingDesc' }, t('state.loadingDesc')))),
        h('div', { className: 'cw-progress', role: 'progressbar', 'aria-label': t('state.loadingTitle') }, h('div', { className: 'cw-progressBar' })),
        h('div', { className: 'cw-skeletonGrid', 'aria-hidden': 'true' },
          ...Array.from({ length: 4 }, (_, index) => h('div', { className: 'cw-skeletonCard', key: index },
            h('div', { className: 'cw-skeletonThumb' }),
            h('div', { className: 'cw-skeletonLines' },
              h('div', { className: 'cw-skeletonLine' }),
              h('div', { className: 'cw-skeletonLine cw-skeletonLineShort' }))))))
    }

    function FileCard(props) {
      const { item, sessionId, t, canOpen, openingId, onOpenDetail, onOpenNative } = props
      const unavailable = !item.available
      const isImage = !unavailable && item.previewKind === 'image'
      const extLabel = String(item.ext || '').toUpperCase()
      const evidenceKey = primaryEvidenceKey(item)
      const downloadHref = assetUrl(sessionId, item, 'attachment')
      const word = item.storage === 'word'
      const cardTitle = t(word ? 'word.open' : 'card.openDetails', { name: item.name })
      return h('article', { className: `cw-card${unavailable ? ' cw-cardMissing' : ''}` },
        h('button', {
          type: 'button', className: 'cw-cardHit', onClick: () => onOpenDetail(item.id),
          'aria-label': cardTitle, title: word ? item.path : item.name,
          'data-cw-card-id': item.id,
        },
          h('div', { className: 'cw-thumb' },
            h('div', { className: 'cw-typeArt' }, h(TypeGlyph, { category: item.category, size: 42 })),
            extLabel ? h('span', { className: 'cw-extBadge' }, extLabel.slice(0, 7)) : null,
            isImage ? h('img', {
              className: 'cw-thumbImg', src: assetUrl(sessionId, item, 'inline'), alt: '', loading: 'lazy', decoding: 'async',
              onError: (event) => { event.currentTarget.style.visibility = 'hidden' },
            }) : null),
          h('div', { className: 'cw-body' },
            h('div', { className: 'cw-name' }, item.name),
            h('div', { className: 'cw-sub' },
              h('span', null, unavailable ? t('card.missing') : formatBytes(item.size, t)),
              word && item.mtimeMs ? h('span', null, '· ', formatTime(item.mtimeMs, undefined, t)) : null,
              item.storage === 'attachment' && !unavailable ? h('span', null, '·') : null,
              item.storage === 'attachment' && !unavailable ? h('span', null, t('card.fromAttachment')) : null),
            h('div', { className: 'cw-path', title: item.displayPath || item.name }, item.displayPath || t('card.attachmentOnly')),
            h('div', { className: 'cw-tags' },
              unavailable
                ? h('span', { className: 'cw-tag cw-tagMissing' }, t('card.missing'))
                : h('span', { className: 'cw-tag cw-tagEvidence' }, t(evidenceKey)),
              h('span', { className: 'cw-tag' }, t(`category.${item.category}`))))),
        h('div', { className: 'cw-cardActions' },
          h('button', { type: 'button', className: 'cw-miniBtn', onClick: () => onOpenDetail(item.id), title: t('card.preview'), 'aria-label': cardTitle },
            h(Icon, { name: 'eye', size: 13 }), h('span', null, t('card.preview'))),
          canOpen && item.storage === 'file' && !unavailable
            ? h('button', { type: 'button', className: 'cw-miniBtn', onClick: () => onOpenNative(item), disabled: openingId === item.id, title: t('card.open') },
              h(Icon, { name: 'openExternal', size: 13 }), h('span', null, openingId === item.id ? t('detail.opening') : t('card.open')))
            : null,
          word ? h('button', { type: 'button', className: 'cw-miniBtn', onClick: () => onOpenNative(item), disabled: openingId === item.id },
            h(Icon, { name: 'download', size: 13 }), h('span', null, t('card.download'))) : !unavailable
            ? h('a', { className: 'cw-miniBtn', href: downloadHref, download: item.name, title: t('card.download'), 'aria-label': t('card.download') },
              h(Icon, { name: 'download', size: 13 }), h('span', null, t('card.download')))
            : null))
    }

    function GroupSection(props) {
      const { group, sessionId, t, canOpen, collapsed, onToggle, categoryFilter, openingId, onOpenDetail, onOpenNative } = props
      const counts = new Map()
      for (const item of group.items) counts.set(item.category, (counts.get(item.category) || 0) + 1)
      const categories = CATEGORY_ORDER.filter(id => counts.has(id) && (categoryFilter === 'all' || categoryFilter === id))
      const itemsByCategory = new Map(categories.map(id => [id, group.items.filter(item => item.category === id)]))
      const visibleCount = categories.reduce((sum, id) => sum + (counts.get(id) || 0), 0)
      const isUser = group.kind === 'user'
      const title = groupLabel(group, t)
      return h('section', { className: 'cw-group', 'aria-label': title },
        h('div', { className: 'cw-groupHeader' },
          h('button', {
            type: 'button', className: 'cw-groupToggle', onClick: () => onToggle(group.key), 'aria-expanded': !collapsed,
            title: collapsed ? t('source.expand') : t('source.collapse'),
          },
            h('span', { className: `cw-groupBadge${isUser ? '' : ' cw-groupBadgeModel'}` }, h(Icon, { name: isUser ? 'user' : group.kind === 'word' ? 'doc' : 'sparkles', size: 16 })),
            h('span', { className: 'cw-groupTitles' },
              h('span', { className: 'cw-groupTitleRow' },
                h('span', { className: 'cw-groupTitle' }, title),
                !isUser && group.provider ? h('span', { className: 'cw-groupProvider', title: group.provider }, group.provider) : null,
                isUser ? h('span', { className: 'cw-groupProvider' }, t('source.youTag')) : null),
              h('span', { className: 'cw-groupCount' }, t('source.count', { count: visibleCount }))),
            h(Icon, { name: 'chevronDown', size: 16, className: 'cw-groupChevron', 'data-collapsed': collapsed ? 'true' : 'false' })),
        ),
        collapsed ? null : h('div', null, ...categories.map(category => h('div', { className: 'cw-cat', key: category },
          h('div', { className: 'cw-catHeader' },
            h('span', { className: 'cw-catTitle' }, t(`category.${category}`)),
            h('span', { className: 'cw-catCount' }, String(counts.get(category))),
            h('span', { className: 'cw-catLine', 'aria-hidden': 'true' })),
          h('div', { className: 'cw-grid' }, ...itemsByCategory.get(category).map(item => h(FileCard, {
            key: item.id, item, sessionId, t, canOpen, openingId, onOpenDetail, onOpenNative,
          })))))))
    }

    function DetailPanel(props) {
      const { item, group, sessionId, t, tag, canOpen, openingId, onOpenNative, onBack } = props
      const [imageFailed, setImageFailed] = useState(false)
      const [textState, setTextState] = useState({ kind: 'idle' })
      const [reloadKey, setReloadKey] = useState(0)
      const backRef = useRef(null)
      const inlineUrl = assetUrl(sessionId, item, 'inline')
      const previewKind = item.available ? item.previewKind : 'none'

      useEffect(() => {
        if (backRef.current && typeof backRef.current.focus === 'function') {
          backRef.current.focus({ preventScroll: true })
        }
      }, [item.id])
      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
          event.preventDefault()
          onBack()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [onBack])
      useEffect(() => { setImageFailed(false) }, [inlineUrl, previewKind])
      useEffect(() => {
        let controller = null
        if (previewKind !== 'text') { setTextState({ kind: 'idle' }); return undefined }
        if (typeof item.size === 'number' && item.size > MAX_TEXT_PREVIEW_BYTES) { setTextState({ kind: 'toolarge' }); return undefined }
        setTextState({ kind: 'loading' })
        controller = new AbortController()
        fetch(inlineUrl, { signal: controller.signal, credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'text/plain' } })
          .then(async (response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return await response.text()
          })
          .then((text) => {
            if (controller.signal.aborted) return
            const truncated = text.length > MAX_TEXT_PREVIEW_CHARS
            setTextState({ kind: 'text', text: truncated ? text.slice(0, MAX_TEXT_PREVIEW_CHARS) : text, truncated })
          })
          .catch(() => {
            if (!controller.signal.aborted) setTextState({ kind: 'failed' })
          })
        return () => controller.abort()
      }, [inlineUrl, previewKind, item.size, item.id, item.lastSeq, item.mtimeMs, reloadKey])

      function previewMessage(icon, title, desc) {
        return h('div', { className: 'cw-previewEmpty' },
          h('div', { className: 'cw-previewEmptyIcon' }, h(Icon, { name: icon, size: 24 })),
          h('h3', { className: 'cw-previewEmptyTitle' }, title),
          h('p', { className: 'cw-previewEmptyDesc' }, desc))
      }

      function renderPreview() {
        if (!item.available) return previewMessage('alert', t('detail.missingTitle'), t('detail.missingDesc'))
        if (previewKind === 'image') {
          if (imageFailed) return previewMessage('image', t('detail.imageFailed'), item.displayPath || item.name)
          return h('div', { className: 'cw-previewStage' },
            h('img', {
              className: 'cw-previewImage', src: inlineUrl, alt: t('detail.imageAlt', { name: item.name }),
              onError: () => setImageFailed(true),
            }))
        }
        if (previewKind === 'pdf') {
          return h('iframe', { className: 'cw-previewFrame', src: inlineUrl, title: t('detail.pdfTitle', { name: item.name }) })
        }
        if (previewKind === 'text') {
          if (textState.kind === 'loading' || textState.kind === 'idle') {
            return h('div', { className: 'cw-previewLoading', role: 'status' },
              h(Icon, { name: 'refresh', size: 16, className: 'cw-spin' }), h('span', null, t('detail.previewLoading')))
          }
          if (textState.kind === 'toolarge') return previewMessage('doc', t('detail.previewTooLarge'), item.displayPath || item.name)
          if (textState.kind === 'failed') {
            return h('div', { className: 'cw-previewEmpty' },
              h('div', { className: 'cw-previewEmptyIcon' }, h(Icon, { name: 'alert', size: 24 })),
              h('h3', { className: 'cw-previewEmptyTitle' }, t('detail.previewFailed')),
              h('div', { className: 'cw-stateActions' },
                h('button', { type: 'button', className: 'cw-btn', onClick: () => setReloadKey(value => value + 1) }, h(Icon, { name: 'retry', size: 14 }), h('span', null, t('state.retry')))))
          }
          return h(React.Fragment, null,
            h('pre', { className: 'cw-previewText', tabIndex: 0 }, textState.text || ''),
            textState.truncated ? h('div', { className: 'cw-previewMeta', role: 'status' }, t('detail.textTruncated')) : null)
        }
        return previewMessage('doc', t('detail.noPreviewTitle'), t('detail.noPreviewDesc'))
      }

      const hasFile = canOpen && item.storage === 'file' && item.available
      const time = item.mtimeMs ?? item.firstTime
      const sourceText = group.kind === 'user' ? t('source.user') : `${groupLabel(group, t)}${group.provider ? ` · ${group.provider}` : ''}`
      const pathText = item.displayPath || item.path || t('detail.noPath')
      const evidenceText = evidenceSummary(item, t)
      const collaborators = Array.isArray(item.contributors) ? item.contributors : []
      const collaboratorNames = []
      for (const person of collaborators) {
        const name = (person && (person.label || person.model)) || ''
        if (name && !collaboratorNames.includes(name)) collaboratorNames.push(name)
      }
      const fields = [
        [t('detail.source'), sourceText],
        [t('detail.type'), t(`category.${item.category}`)],
        [t('detail.size'), item.available ? formatBytes(item.size, t) : t('detail.unknown')],
        [t('detail.time'), formatTime(time, tag, t)],
        [t('detail.path'), pathText],
      ]
      if (collaboratorNames.length > 0) fields.push([t('detail.collaborators'), collaboratorNames.join('、')])
      fields.push([t('detail.evidence'), evidenceText])

      return h('div', { className: 'cw-detail' },
        h('div', { className: 'cw-detailTop' },
          h('button', { type: 'button', className: 'cw-btn cw-backBtn', ref: backRef, onClick: onBack, title: t('detail.backList') },
            h(Icon, { name: 'arrowLeft', size: 15 }), h('span', null, t('detail.back'))),
          h('div', { className: 'cw-detailHeading' },
            h('h1', { className: 'cw-detailTitle' }, item.name),
            h('div', { className: 'cw-detailTags' },
              h('span', { className: 'cw-tag cw-tagEvidence' }, t(primaryEvidenceKey(item))),
              h('span', { className: 'cw-tag' }, t(`category.${item.category}`)),
              item.ext ? h('span', { className: 'cw-tag' }, String(item.ext).toUpperCase()) : null))),
        h('div', { className: 'cw-detailLayout' },
          h('section', { className: 'cw-panel cw-previewPanel', 'aria-label': t('detail.preview') }, renderPreview()),
          h('aside', { className: 'cw-panel cw-infoPanel' },
            item.description ? h('div', { className: 'cw-desc' }, item.description) : null,
            h('div', { className: 'cw-infoActions' },
              hasFile
                ? h('button', { type: 'button', className: 'cw-btn cw-btnPrimary', onClick: () => onOpenNative(item), disabled: openingId === item.id },
                  h(Icon, { name: 'openExternal', size: 15 }), h('span', null, openingId === item.id ? t('detail.opening') : t('detail.openSystem')))
                : null,
              item.available
                ? h('a', { className: `cw-btn${hasFile ? '' : ' cw-btnPrimary'}`, href: assetUrl(sessionId, item, 'attachment'), download: item.name, title: t('detail.download') },
                  h(Icon, { name: 'download', size: 15 }), h('span', null, t('detail.download')))
                : null),
            !hasFile && item.available && item.storage === 'attachment' ? h('p', { className: 'cw-infoHint' }, t('detail.attachmentNoOpen')) : null,
            item.storage === 'attachment' && item.available && item.pathMissing ? h('p', { className: 'cw-infoHint' }, t('card.attachmentFallback')) : null,
            h('dl', { className: 'cw-fields' }, ...fields.flatMap(([label, value], index) => [
              h('dt', { key: `dt-${index}` }, label),
              h('dd', { key: `dd-${index}`, className: label === t('detail.path') && value !== t('detail.noPath') ? 'cw-mono' : undefined }, value),
            ])),
            h('div', { className: 'cw-footNote' }, t('detail.footNote')))))
    }

    function WorkbenchView(props) {
      const { locale, translate, sessionId } = props
      useLocaleTick(locale)
      const tag = localeTagOf(locale)
      const t = typeof translate === 'function' ? translate : fallbackTranslate(/^en/i.test(tag) ? 'en' : 'zh')
      const useSession = props.useSession
      const session = typeof useSession === 'function' ? useSession(snapshot => snapshot) : undefined
      const running = session && session.running === true

      const [history, setData] = useState(null)
      const [roster, setRoster] = useState(null)
      const data = useMemo(() => withWordPreviews(history, roster, sessionId), [history, roster, sessionId])
      const pdfFetch = useRef(null)
      const wordFetch = useRef(null)
      const [status, setStatus] = useState(sessionId ? 'loading' : 'idle')
      const [refreshing, setRefreshing] = useState(false)
      const [refreshError, setRefreshError] = useState(false)
      const [loadFailure, setLoadFailure] = useState('generic')
      const [actionError, setActionError] = useState(null)
      const [openingId, setOpeningId] = useState(null)
      const [sourceFilter, setSourceFilter] = useState('all')
      const [categoryFilter, setCategoryFilter] = useState('all')
      const [selectedId, setSelectedId] = useState(null)
      const [collapsed, setCollapsed] = useState({})

      const dataRef = useRef(null)
      const abortRef = useRef(null)
      const requestRef = useRef(0)
      const inFlightRef = useRef(false)
      const rootRef = useRef(null)
      const listScrollRef = useRef(0)
      const wasRunningRef = useRef(false)
      const selectedIdRef = useRef(null)
      selectedIdRef.current = selectedId

      const fetchWord = useCallback(async () => {
        if (!sessionId) return
        wordFetch.current?.abort()
        const controller = new AbortController()
        wordFetch.current = controller
        try {
          const response = await fetch(`api/word-revision.previews?${new URLSearchParams({ sessionId })}`, {
            credentials: 'same-origin', cache: 'no-store', signal: controller.signal, headers: { Accept: 'application/json' },
          })
          const result = response.ok ? await response.json() : null
          if (!controller.signal.aborted) setRoster(result && (!result.sessionId || result.sessionId === sessionId)
            ? { sessionId, files: result.files } : null)
        } catch { /* Optional integration. Keep conversation history usable if Word is unavailable. */ }
      }, [sessionId])

      useEffect(() => {
        if (!sessionId) return undefined
        const onPreview = event => { if (event.detail?.sessionId === sessionId) void fetchWord() }
        window.addEventListener('word-revision:preview', onPreview)
        window.addEventListener('focus', fetchWord)
        void fetchWord()
        return () => {
          window.removeEventListener('word-revision:preview', onPreview)
          window.removeEventListener('focus', fetchWord)
          wordFetch.current?.abort(); pdfFetch.current?.abort()
        }
      }, [sessionId, fetchWord])

      const fetchFiles = useCallback((mode) => {
        if (!sessionId) {
          setData(null); dataRef.current = null; setStatus('idle')
          return Promise.resolve()
        }
        if (mode === 'background' && inFlightRef.current) return Promise.resolve()
        abortRef.current?.abort()
        const controller = new AbortController()
        abortRef.current = controller
        const token = requestRef.current + 1
        requestRef.current = token
        inFlightRef.current = true
        if (mode === 'initial') {
          setStatus('loading'); setRefreshError(false); setLoadFailure('generic'); setData(null); dataRef.current = null
        } else if (mode === 'manual') {
          void fetchWord()
          setRefreshing(true)
          setActionError(null)
        }
        const query = new URLSearchParams({ sessionId })
        if (mode === 'manual') query.set('fresh', '1')
        return fetch(`api/workbench.list?${query.toString()}`, {
          method: 'GET', credentials: 'same-origin', cache: 'no-store',
          headers: { Accept: 'application/json' }, signal: controller.signal,
        }).then(async (response) => {
          if (!response.ok) {
            let code = null
            try { const payload = await response.json(); code = payload && typeof payload.error === 'string' ? payload.error : null } catch { /* body is not JSON */ }
            const failure = new Error(`HTTP ${response.status}`)
            failure.code = code
            throw failure
          }
          const body = await response.json()
          if (!body || !Array.isArray(body.groups)) throw new Error('Invalid workbench response')
          if (token !== requestRef.current) return
          dataRef.current = body
          setData(body)
          setStatus('ready')
          setRefreshError(false)
        }).catch((error) => {
          if (controller.signal.aborted || token !== requestRef.current) return
          if (mode === 'initial' || dataRef.current === null) {
            setStatus('error')
            setLoadFailure(error && error.code === 'session-not-found' ? 'session-not-found' : 'generic')
          } else {
            setRefreshError(true)
          }
        }).finally(() => {
          if (token !== requestRef.current) return
          inFlightRef.current = false
          if (mode !== 'background') setRefreshing(false)
        })
      }, [sessionId, fetchWord])

      // Session switch: clear all view state, fetch once, cancel any old request.
      useEffect(() => {
        setSelectedId(null); setSourceFilter('all'); setCategoryFilter('all'); setCollapsed({})
        setActionError(null); setOpeningId(null); setRefreshError(false); setLoadFailure('generic'); setRefreshing(false)
        inFlightRef.current = false
        if (!sessionId) {
          requestRef.current += 1
          abortRef.current?.abort()
          dataRef.current = null; setData(null); setStatus('idle')
          return undefined
        }
        fetchFiles('initial')
        return () => { abortRef.current?.abort() }
      }, [sessionId, fetchFiles])

      // While a turn runs, poll for new files; when it finishes, read once more.
      useEffect(() => {
        if (!sessionId) return undefined
        if (!running) {
          if (wasRunningRef.current) fetchFiles('background')
          wasRunningRef.current = false
          return undefined
        }
        wasRunningRef.current = true
        if (dataRef.current !== null) fetchFiles('background')
        const timer = setInterval(() => {
          if (typeof document !== 'undefined' && document.hidden) return
          fetchFiles('background')
        }, 4000)
        return () => clearInterval(timer)
      }, [running, sessionId, fetchFiles])

      // Refresh stale view when the user returns to the window.
      useEffect(() => {
        if (!sessionId) return undefined
        const onFocus = () => { if (!document.hidden && dataRef.current !== null) fetchFiles('background') }
        const onVisibility = () => { if (!document.hidden && dataRef.current !== null) fetchFiles('background') }
        window.addEventListener('focus', onFocus)
        document.addEventListener('visibilitychange', onVisibility)
        return () => {
          window.removeEventListener('focus', onFocus)
          document.removeEventListener('visibilitychange', onVisibility)
        }
      }, [sessionId, fetchFiles])

      // Clear stale selections and filters after a refresh changes the roster.
      useEffect(() => {
        if (!data) return
        if (selectedId && !findInGroups(data.groups, selectedId)) setSelectedId(null)
        if (sourceFilter !== 'all' && !data.groups.some(group => group.key === sourceFilter)) setSourceFilter('all')
        if (categoryFilter !== 'all') {
          const exists = data.groups.some(group => (sourceFilter === 'all' || group.key === sourceFilter)
            && group.items.some(item => item.category === categoryFilter))
          if (!exists) setCategoryFilter('all')
        }
      }, [data, selectedId, sourceFilter, categoryFilter])

      useEffect(() => {
        if (selectedId && rootRef.current && typeof rootRef.current.scrollTo === 'function') rootRef.current.scrollTo({ top: 0 })
      }, [selectedId, sessionId])

      const groups = data && Array.isArray(data.groups) ? data.groups : []
      const selectedEntry = useMemo(() => (selectedId ? findInGroups(groups, selectedId) : null), [groups, selectedId])
      const sourceGroups = useMemo(() => (sourceFilter === 'all' ? groups : groups.filter(group => group.key === sourceFilter)), [groups, sourceFilter])
      const categoryCounts = useMemo(() => countCategories(sourceGroups), [sourceGroups])
      const visibleGroups = useMemo(() => sourceGroups.map(group => ({
        ...group,
        items: categoryFilter === 'all' ? group.items : group.items.filter(item => item.category === categoryFilter),
      })).filter(group => group.items.length > 0), [sourceGroups, categoryFilter])
      const visibleCategories = useMemo(() => CATEGORY_ORDER.filter(id => categoryCounts.has(id)), [categoryCounts])

      const canOpen = Boolean(data && data.canOpen)
      const openWord = useCallback(async (item, preview) => {
        if (!sessionId || data?.sessionId !== sessionId || item.storage !== 'word') return
        pdfFetch.current?.abort()
        const controller = new AbortController()
        pdfFetch.current = controller
        setActionError(null); setOpeningId(item.id)
        try {
          if (preview) {
            try { if (await props.openWordPdf(wordAddress(sessionId, item.path)) !== false) return }
            catch { /* Sidebar may not be available. Fall back to the authenticated PDF. */ }
          }
          if (controller.signal.aborted) return
          const response = await fetch(assetUrl(sessionId, item, 'attachment'), {
            credentials: 'same-origin', cache: 'no-store', signal: controller.signal, headers: { Accept: 'application/pdf' },
          })
          if (!response.ok || !/^application\/pdf\b/i.test(response.headers.get('content-type') || '')) throw Error()
          const blob = await response.blob()
          if (controller.signal.aborted) return
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob); link.download = item.name
          try { link.click() } finally { setTimeout(() => URL.revokeObjectURL(link.href), 30000) }
          if (preview) setActionError(t('word.download'))
        } catch { if (!controller.signal.aborted) setActionError(t('word.failed')) }
        finally { if (!controller.signal.aborted) setOpeningId(null) }
      }, [sessionId, data, t, props.openWordPdf])
      const openDetail = useCallback((id) => {
        if (id.startsWith('word:')) {
          const hit = findInGroups(groups, id)
          if (hit) void openWord(hit.item, true)
          return
        }
        listScrollRef.current = rootRef.current ? rootRef.current.scrollTop : 0
        setActionError(null)
        setSelectedId(id)
      }, [groups, openWord])
      const closeDetail = useCallback(() => {
        const closingId = selectedIdRef.current
        setActionError(null)
        setSelectedId(null)
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            const root = rootRef.current
            if (!root) return
            root.scrollTop = listScrollRef.current
            if (closingId && typeof root.querySelector === 'function') {
              const origin = root.querySelector(`[data-cw-card-id="${closingId}"]`)
              if (origin && typeof origin.focus === 'function') origin.focus({ preventScroll: true })
            }
          })
        }
      }, [])
      const toggleGroup = useCallback((key) => {
        setCollapsed(current => ({ ...current, [key]: !current[key] }))
      }, [])

      const openNative = useCallback(async (item) => {
        if (!sessionId) return
        if (item.storage === 'word') return openWord(item, false)
        if (!data || data.canOpen !== true) {
          setActionError(t('action.desktopUnavailable'))
          return
        }
        setOpeningId(item.id)
        setActionError(null)
        try {
          const query = new URLSearchParams({ sessionId, id: item.id })
          const response = await fetch(`api/workbench.open?${query.toString()}`, {
            method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' },
          })
          if (!response.ok) {
            let code = null
            try { const payload = await response.json(); code = payload && typeof payload.error === 'string' ? payload.error : null } catch { /* body is not JSON */ }
            if (code === 'desktop-unavailable') setActionError(t('action.desktopUnavailable'))
            else if (code === 'file-unavailable' || code === 'file-not-openable' || code === 'file-not-in-session') setActionError(t('action.openUnavailable'))
            else setActionError(t('action.openFailed'))
          }
        } catch {
          setActionError(t('action.openFailed'))
        } finally {
          setOpeningId(null)
        }
      }, [sessionId, data, t, openWord])

      const banners = []
      if (actionError) banners.push(h(SourceBanner, { key: 'action-error', kind: 'error', text: actionError }))
      if (refreshError && data) banners.push(h(SourceBanner, { key: 'refresh-error', kind: 'warn', icon: 'alert', text: t('state.refreshError') }))
      if (running) banners.push(h(SourceBanner, { key: 'running', kind: 'running', text: t('running.hint') }))
      if (!actionError && data && data.total > 0 && !data.canOpen
        && data.groups.some(group => group.items.some(item => item.storage === 'file' && item.available))) {
        banners.push(h(SourceBanner, { key: 'desktop-hint', kind: 'info', icon: 'info', text: t('action.desktopUnavailable') }))
      }

      let content
      if (selectedEntry) {
        content = h(DetailPanel, {
          item: selectedEntry.item, group: selectedEntry.group, sessionId, t, tag, canOpen, openingId, onOpenNative: openNative, onBack: closeDetail,
        })
      } else if (!sessionId) {
        content = h(EmptyState, { icon: 'folder', title: t('state.noSessionTitle'), desc: t('state.noSessionDesc') })
      } else if (status === 'loading' && !data) {
        content = h(LoadingState, { t })
      } else if (status === 'error' && !data) {
        content = h(EmptyState, {
          icon: 'alert', error: true, alert: true,
          title: t(loadFailure === 'session-not-found' ? 'state.sessionNotFoundTitle' : 'state.errorTitle'),
          desc: t(loadFailure === 'session-not-found' ? 'state.sessionNotFoundDesc' : 'state.errorDesc'),
          action: h('button', { type: 'button', className: 'cw-btn cw-btnPrimary', onClick: () => fetchFiles('initial') },
            h(Icon, { name: 'retry', size: 15 }), h('span', null, t('state.retry'))),
        })
      } else if (data) {
        const hasAny = data.total > 0
        const filters = hasAny ? h('div', { className: 'cw-filters' },
          h('div', { className: 'cw-filterRow' },
            h('span', { className: 'cw-filterLabel' }, t('filter.sources')),
            h('div', { className: 'cw-chips', role: 'group', 'aria-label': t('filter.sources') },
              h('button', { type: 'button', className: 'cw-chip', 'aria-pressed': sourceFilter === 'all', onClick: () => setSourceFilter('all') },
                h('span', { className: 'cw-chipLabel' }, t('filter.allSources')), h('span', { className: 'cw-chipCount' }, String(data.total))),
              ...groups.map(group => h('button', {
                key: group.key, type: 'button', className: 'cw-chip', 'aria-pressed': sourceFilter === group.key,
                title: group.kind === 'model' && group.provider ? `${groupLabel(group, t)} · ${group.provider}` : groupLabel(group, t),
                onClick: () => setSourceFilter(group.key),
              }, h('span', { className: 'cw-chipLabel' }, groupLabel(group, t)), h('span', { className: 'cw-chipCount' }, String(group.count)))))),
          h('div', { className: 'cw-filterRow' },
            h('span', { className: 'cw-filterLabel' }, t('filter.types')),
            h('div', { className: 'cw-chips', role: 'group', 'aria-label': t('filter.types') },
              h('button', { type: 'button', className: 'cw-chip', 'aria-pressed': categoryFilter === 'all', onClick: () => setCategoryFilter('all') },
                h('span', { className: 'cw-chipLabel' }, t('filter.allTypes'))),
              ...visibleCategories.map(category => h('button', {
                key: category, type: 'button', className: 'cw-chip', 'aria-pressed': categoryFilter === category,
                onClick: () => setCategoryFilter(category),
              }, h('span', { className: 'cw-chipLabel' }, t(`category.${category}`)), h('span', { className: 'cw-chipCount' }, String(categoryCounts.get(category)))))))) : null

        let body
        if (!hasAny) {
          body = h(EmptyState, { icon: 'folder', title: t('state.emptyTitle'), desc: t('state.emptyDesc') })
        } else if (visibleGroups.length === 0) {
          body = h(EmptyState, { icon: 'folder', title: t('state.emptyFilterTitle'), desc: t('state.emptyFilterDesc') })
        } else {
          body = h('div', { className: 'cw-groups' }, ...visibleGroups.map(group => h(GroupSection, {
            key: group.key, group, sessionId, t, canOpen, collapsed: Boolean(collapsed[group.key]), onToggle: toggleGroup,
            categoryFilter, openingId, onOpenDetail: openDetail, onOpenNative: openNative,
          })))
        }
        content = h(React.Fragment, null, filters, body)
      } else {
        content = h(LoadingState, { t })
      }

      const showHeader = !selectedEntry
      const header = showHeader ? h('header', { className: 'cw-header' },
        h('div', { className: 'cw-heading' },
          h('div', { className: 'cw-logo' }, h(Icon, { name: 'workbench', size: 22 })),
          h('div', null,
            h('h1', { className: 'cw-title' }, t('page.title')),
            h('p', { className: 'cw-subtitle' }, t('page.subtitle')))),
        h('div', { className: 'cw-headerActions' },
          h('button', {
            type: 'button', className: 'cw-btn cw-refreshBtn', onClick: () => fetchFiles('manual'),
            disabled: refreshing || !sessionId || (status === 'loading' && !data), 'aria-label': t('page.refresh'), title: t('page.refresh'),
          },
            h(Icon, { name: 'refresh', size: 15, className: refreshing ? 'cw-spin' : undefined }),
            h('span', null, refreshing ? t('page.refreshing') : t('page.refresh'))))) : null

      const stats = showHeader && data && data.total > 0 ? h('div', { className: data.wordCount ? 'cw-stats cw-statsWord' : 'cw-stats', 'aria-label': t('tab.label') },
        h('div', { className: 'cw-stat' },
          h('div', { className: 'cw-statIcon cw-statIconBrand' }, h(Icon, { name: 'workbench', size: 17 })),
          h('div', { className: 'cw-statText' }, h('span', { className: 'cw-statLabel' }, t('stats.all')), h('span', { className: 'cw-statValue' }, String(data.total)))),
        h('div', { className: 'cw-stat' },
          h('div', { className: 'cw-statIcon' }, h(Icon, { name: 'upload', size: 17 })),
          h('div', { className: 'cw-statText' }, h('span', { className: 'cw-statLabel' }, t('stats.user')), h('span', { className: 'cw-statValue' }, String(data.userCount)))),
        h('div', { className: 'cw-stat' },
          h('div', { className: 'cw-statIcon cw-statIconBrand' }, h(Icon, { name: 'sparkles', size: 17 })),
          h('div', { className: 'cw-statText' }, h('span', { className: 'cw-statLabel' }, t('stats.model')), h('span', { className: 'cw-statValue' }, String(data.modelCount)))),
        data.wordCount ? h('div', { className: 'cw-stat' },
          h('div', { className: 'cw-statIcon' }, h(Icon, { name: 'doc', size: 17 })),
          h('div', { className: 'cw-statText' }, h('span', { className: 'cw-statLabel' }, t('source.word')), h('span', { className: 'cw-statValue' }, String(data.wordCount)))) : null) : null

      return h('div', { className: 'cw-root', ref: rootRef, 'data-workbench-root': 'true' },
        h('style', null, STYLE),
        h('div', { className: 'cw-shell' }, header, stats, ...banners, content))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICT), 'conversation-workbench: dictionaries')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view',
          id: 'workbench',
          order: 30,
          label: () => t('tab.label'),
          locale: NS,
          inject: () => ({ locale: ctx.locale, translate: t,
            openWordPdf: address => {
              const sidebar = ctx.get?.('sidebarRight')
              return sidebar ? sidebar.openResource(address, { kind: 'text' }) : false
            },
          }),
        }, WorkbenchView))
      },
    }
  },
})
