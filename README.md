# 文件工作台（Conversation Workbench）

在 DSH 对话页的「对话」「画廊」之后增加一个「工作台」标签。打开后可以看到当前对话里：

- **你发送的文件**：随用户消息上传的图片和文件附件。
- **模型产生的文件**：模型通过文件工具创建或修改的文件、生图结果、`present` 显式交付的文件、PPT 工具生成的演示文稿与渲染产物、Office 转换或重算工具的输出文件、会话仍在运行时记录到的本轮工作区改动，以及模型在回复中用 Markdown 链接明确引用、且位于当前对话工作区内的文件。

文件先按**来源**分开：最前面是「我提供的」，之后是各个实际生成或交付文件的模型（生图结果归入真正执行生成的图像模型），再按**文件类型**分组：图片、Word 文档、演示文稿（PPT）、表格、PDF、文本与 Markdown、数据与配置、代码与网页、音频、视频、压缩包、其他。

## 使用

1. 打开任意对话。
2. 点击会话顶部「对话」「画廊」旁的 **工作台**。
3. 用「来源」「类型」两行筛选按钮缩小范围；点击某个来源分组的标题可以折叠或展开。
4. 点击文件卡片查看详情：PNG/JPEG/WebP/GIF/BMP/AVIF 图片、PDF 和文本类文件可在页内预览；也可下载文件，或在 Host 桌面可用时用系统应用打开工作区文件。
5. 对话运行中工作台会自动刷新；空闲时可点右上角「刷新」。

## 数据与限制

- 文件清单由会话的持久事件日志推导，因此重新打开历史对话后仍然可用。
- 生图结果优先使用保存到工作区的文件；如果该文件已被移除，仍可从会话附件中查看或下载。
- 仅由命令行临时生成、且没有文件工具记录、没有 `present` 交付、没有生图元数据、也没有出现在回复链接中的文件，无法可靠归属于某个模型，可能不会列出。单纯出现在回复 Markdown 链接里的文件必须位于当前对话工作区内才会入库。
- 工作区改动摘要只在当前 Host 进程仍保留该会话时可用；历史会话中只保留文件工具、交付和引用等持久记录。
- 文件访问通过已认证的 Host 路由，只提供由本会话事件推导出的文件，不接受任意路径读取。工作区文件在列示和读取时都会核对规范路径；索引后被替换为指向别处的符号链接会被拒绝。

## 在另一台电脑安装

本目录**就是完整的插件包根目录**：`package.json`、`cordis.patch.yml`、Host 和 Client 代码都在这里；没有运行时 npm 依赖，也没有构建步骤，不需要上传 `node_modules`。目标电脑需要安装兼容版本的 DSH（本包声明 `engines.dsh: "^0.3.0-rc.4"`，即 0.3.0-rc.4 起的 0.3.x）。

在目标电脑打开 **插件 → 添加插件（Add plugin）**，输入框支持包名、Git 地址、tarball 或本机绝对路径。可选方式：

### 方式 A：本地目录（最简单，适合 U 盘/网盘拷贝）

把整个 `conversation-workbench` 目录复制到目标电脑，在 **添加插件** 中填入该目录的绝对路径（例如 `D:\dsh-plugins\conversation-workbench`），安装并启用。

### 方式 B：GitHub 仓库（直接拉取）

1. 在 GitHub 新建一个仓库（公开仓库最省事）。
2. 让**仓库根目录就是本目录**：上传本目录全部内容，使仓库根下直接有 `package.json`。仓库名例如 `dsh-conversation-workbench`。
3. 在目标电脑的 **插件 → 添加插件** 中填入：

   ```text
   https://github.com/<你的用户名>/<仓库名>.git
   ```

   也可以使用 `git+https://github.com/<你的用户名>/<仓库名>.git`。目标电脑需要有可用的 Git；私有仓库还需要可用的 Git 凭据（credential helper 或 SSH）。不固定 commit 的仓库地址安装后，Plugin Manager 不会为它显示版本更新按钮；更新时重新安装即可。

### 方式 C：GitHub Release 的 `.tgz`（推荐，目标电脑不需要 Git）

1. 生成包文件。可在本目录执行 `pnpm pack`（或 `npm pack`），得到按包名生成的 `.tgz`；也可以直接上传已打好的 `conversation-workbench-1.0.0.tgz`。
2. 在 GitHub 仓库创建 Release（例如 `v1.0.0`），把 `.tgz` 作为 Release 附件上传。
3. 在目标电脑的 **插件 → 添加插件** 中粘贴附件的下载地址，例如：

   ```text
   https://github.com/<你的用户名>/<仓库名>/releases/download/v1.0.0/conversation-workbench-1.0.0.tgz
   ```

   Release 附件地址安装只依赖 pnpm 下载 tarball，不需要目标电脑安装 Git。发布新版本时，先更新 `package.json` 的 `version`、重新打包并创建新的 Release 即可；已安装的副本不会自动升级。

### 方式 D：发布到 npm（可选）

当前包名 `@local/conversation-workbench` 带 `private: true`，默认用于本地/Git/Release 安装，不是直接发布到公共 npm 的包名。若要发布到 npm，需要改成你自己的 npm scope 包名、移除 `private: true`，执行 `npm publish --access public`；之后在其他电脑的 **添加插件** 中填包名即可。由 npm registry 安装的包可在插件详情页使用 **Versions / Update** 检查更新。

公开仓库或 Release 前请自行决定并添加合适的 `LICENSE`。私有仓库的 Release 附件地址通常需要认证，目标电脑的 pnpm 需要相应的凭据或访问令牌；不想处理认证时，使用方式 A 或把包发布到受支持的 registry。

## 开发验证

包内 `test/` 为开发用测试，不属于安装运行所需文件：

测试文件可直接用 Node 运行；每个文件用 `node:test` 输出结果，不依赖额外测试框架。在本机可用 DSH 自带的 Electron 作为 Node：先设置环境变量 `ELECTRON_RUN_AS_NODE=1`，再用 `D:\DSH\DeepSeek Harness.exe` 依次执行 `test/extract.test.mjs`、`test/host.test.mjs`、`test/routes.test.mjs`、`test/client.test.mjs`（每次只运行一个文件，并等待其退出）。
