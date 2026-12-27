# 文件工作台（Conversation Workbench）

在 DSH 对话页的「对话」「画廊」之后增加一个「工作台」标签。打开后可以看到当前对话里：

- **你发送的文件**：随用户消息上传的图片和文件附件。
- **Word 排版预览**（可选）：启用兼容的 Word AI 修订插件后，当前对话的新 PDF 快照会单独置顶，并纳入 PDF 类型筛选。点卡片在右栏预览，或直接下载。重复的已有对话文件保留原来源。
- **模型产生的文件**：模型通过文件工具创建或修改的文件、生图结果、`present` 显式交付的文件、PPT 工具生成的演示文稿与渲染产物、Office 转换或重算工具的输出文件、会话仍在运行时记录到的本轮工作区改动，以及模型在回复中用 Markdown 链接明确引用、且位于当前对话工作区内的文件。

文件先按**来源**分开：可选的「Word 排版预览」、「我提供的」和各个实际生成或交付文件的模型（生图结果归入真正执行生成的图像模型），再按**文件类型**分组：图片、Word 文档、演示文稿（PPT）、表格、PDF、文本与 Markdown、数据与配置、代码与网页、音频、视频、压缩包、其他。

## 使用

1. 打开任意对话。
2. 点击会话顶部「对话」「画廊」旁的 **工作台**。
3. 用「来源」「类型」两行筛选按钮缩小范围；点击某个来源分组的标题可以折叠或展开。
4. 点击文件卡片查看详情：PNG/JPEG/WebP/GIF/BMP/AVIF 图片、PDF 和文本类文件可在页内预览；也可下载文件，或在 Host 桌面可用时用系统应用打开工作区文件。
5. 对话运行中工作台会自动刷新；空闲时可点右上角「刷新」。

## 数据与限制

- 常规文件清单由会话的持久事件日志推导，因此重新打开历史对话后仍然可用。Word 预览清单与下载则由 Word 插件的认证接口提供，不扫描共享目录。旧版未标明会话的快照请在原 Word 文档的排版预览里找，或重新生成。工作台在收到本会话的预览事件或手动刷新时重新查询清单。
- 生图结果优先使用保存到工作区的文件；如果该文件已被移除，仍可从会话附件中查看或下载。
- 仅由命令行临时生成、且没有文件工具记录、没有 `present` 交付、没有生图元数据、也没有出现在回复链接中的文件，无法可靠归属于某个模型，可能不会列出。单纯出现在回复 Markdown 链接里的文件必须位于当前对话工作区内才会入库。
- 工作区改动摘要只在当前 Host 进程仍保留该会话时可用；历史会话中只保留文件工具、交付和引用等持久记录。
- 文件访问通过已认证的 Host 路由，只提供由本会话事件推导出的文件，不接受任意路径读取。工作区文件在列示和读取时都会核对规范路径；索引后被替换为指向别处的符号链接会被拒绝。

## 在另一台电脑安装

本目录**就是完整的插件包根目录**：`package.json`、`cordis.patch.yml`、Host 和 Client 代码都在这里；没有运行时 npm 依赖，也没有构建步骤，不需要上传 `node_modules`。目标电脑需要安装 DSH `0.4.0-rc.1` 或更高版本；本包声明 `engines.dsh: ">=0.4.0-rc.1"`，不设上限，后续版本若出现接口变化再单独适配。

在目标电脑打开 **插件 → 添加插件（Add plugin）**，输入框支持包名、Git 地址、tarball 或本机绝对路径。可选方式：

### 方式 A：本地目录（最简单，适合 U 盘/网盘拷贝）

把整个 `conversation-workbench` 目录复制到目标电脑，在 **添加插件** 中填入该目录的绝对路径（例如 `D:\dsh-plugins\conversation-workbench`），安装并启用。

### 方式 B：GitHub 仓库（直接拉取）

1. 在 GitHub 新建一个仓库（公开仓库最省事）。
2. 让**仓库根目录就是本目录**：上传本目录全部内容，使仓库根下直接有 `package.json`。仓库名例如 `dsh-conversation-workbench`。
3. 在目标电脑的 **插件 → 添加插件** 中填入：

   ```text
   https://github.com/bababuyi-makabaka/dsh-conversation-workbench.git
   ```

   也可以使用 `git+https://github.com/bababuyi-makabaka/dsh-conversation-workbench.git`。目标电脑需要有可用的 Git；私有仓库还需要可用的 Git 凭据（credential helper 或 SSH）。从 Git 地址安装时，内置 Plugin Manager 不会提供版本列表或直接的 Update 按钮；更新时用同一地址重新安装，或改为从 npm registry 安装（见方式 D）。

### 方式 C：GitHub Release 的 `.tgz`（推荐，目标电脑不需要 Git）

1. 生成包文件。可在本目录执行 `pnpm pack`（或 `npm pack`），得到按包名生成的 `.tgz`；也可以直接上传已打好的 `conversation-workbench-1.1.0.tgz`。
2. 在 GitHub 仓库创建 Release（例如 `v1.1.0`），把 `.tgz` 作为 Release 附件上传。
3. 在目标电脑的 **插件 → 添加插件** 中粘贴附件的下载地址，例如：

   ```text
   https://github.com/bababuyi-makabaka/dsh-conversation-workbench/releases/download/v1.1.0/conversation-workbench-1.1.0.tgz
   ```

   Release 附件地址安装只依赖 pnpm 下载 tarball，不需要目标电脑安装 Git。发布新版本时，先更新 `package.json` 的 `version`、重新打包并创建新的 Release。**从 Release 附件安装的副本不能在插件管理里直接点 Update**：需要先移除旧版，再把新版本 Release 的 `.tgz` 地址添加为插件。

### 方式 D：发布到 npm（可选）

当前包名 `@local/conversation-workbench` 带 `private: true`，默认用于本地/Git/Release 安装，尚未发布到公共 npm。**只有从 npm registry 安装的包**才能在插件详情页使用 **Versions / Update** 检查并直接升级；若要启用这条路径，需要改成一个你拥有的 npm scope 包名、移除 `private: true`，执行 `npm publish --access public`，然后在另一台电脑的 **添加插件** 中填该 npm 包名。发布前先确认 npm 账号和该 scope 的发布权限。

公开仓库或 Release 前请自行决定并添加合适的 `LICENSE`。私有仓库的 Release 附件地址通常需要认证，目标电脑的 pnpm 需要相应的凭据或访问令牌；不想处理认证时，使用方式 A 或把包发布到受支持的 registry。

## 开发验证

包内 `test/` 为开发用测试，不属于安装运行所需文件：

测试文件可直接用 Node 运行；每个文件用 `node:test` 输出结果，不依赖额外测试框架。在本机可用 DSH 自带的 Electron 作为 Node：先设置环境变量 `ELECTRON_RUN_AS_NODE=1`，再用 `D:\DSH\DeepSeek Harness.exe` 依次执行 `test/extract.test.mjs`、`test/host.test.mjs`、`test/routes.test.mjs`、`test/client.test.mjs`（每次只运行一个文件，并等待其退出）。
