# DeepSeek 2026：一年，走了多远？

一个零依赖的单页小站，用可回放的基准曲线和一张最新成绩单，回看 DeepSeek 2026 年 V4 主线的变化。

![首屏预览](preview.png)

**在线版：** <https://heshuren371.github.io/deepseek-2026/>

## 页面里有什么

- **01 最新成绩单**：V4.1-Flash-1214 的 5 项官方成绩，和 1017、MiniMax M4、Kimi K3.1 Pro、GPT 6.2 Sol、Claude Opus 5.5 的 6 模型排行。可在「看进步」「看排行」之间切换。
- **02 全年曲线**：DeepSWE、Terminal-Bench 2.1、Automation-Bench、Agents' Last Exam、HLE 五条长线。切换能力线，拖动时间探针，或按「回放这一年」。
- **03 版本轨迹**：V4 主线 7 个发布 / 更新节点。
- **04 分数之外**：完整权重、模态、缓存效率三条变化。
- 底部有公开来源、分享链接、复制按钮与二维码。

## 本地打开

直接打开 `index.html`；或者在当前目录运行：

```bash
python3 -m http.server 4173
```

访问 `http://127.0.0.1:4173`。

## 文件和构建

- `index.html`：页面结构和全部文案。
- `styles.css`：桌面与移动端样式。
- `data.js`：五条全年能力线的数据。
- `app.js`：时间探针、回放、图表、最新成绩单切换、移动端目录、复制链接。
- `share-cover.html` / `share-cover.png`：1200 × 630 的分享封面。
- `share-poster.html` / `share-poster.png`：1080 × 1920 的微信长图，可直接发给好友。
- `share-qr.svg`：指向在线版的二维码。
- `build.mjs`：生成可离线打开的单文件 HTML 与 `deepseek-2026-wechat.zip`。

## 发给微信好友

1. 最省事：发在线版链接 <https://heshuren371.github.io/deepseek-2026/>，手机、平板、电脑都能直接打开。
2. 想直接发图：[发分享长图](share-poster.png)，任何聊天窗口都能看；方形预览用 [分享封面](share-cover.png)。
3. 想发文件：[下载微信分享包](https://github.com/heshuren371/deepseek-2026/raw/main/deepseek-2026-wechat.zip)；对方解压后双击 `deepseek-2026.html` 即可离线打开。

## 口径

- 只统计 V4 主线：2026-04-24 的 V4 Preview → 2026-12-14 的 V4.1-Flash-1214，共 7 个发布 / 更新节点。
- 2026-01-27 还有 DeepSeek-OCR-2，属于 OCR 支线，不在比较范围内。
- 参数：HF 模型页按 safetensors 统计为 763B（763,205,315,794）；官方发布稿的 552B 是主干参数，技术报告另列 196B Engram。
- 所有分数均为 DeepSeek 官方自报，不是独立评测。各点的测试版本与条件见页面注释和底部来源。
- V4.1-Flash-1214 的 5 项跑分与四个参照模型，来自官方 HF 模型卡（2026-12-14）。
- Terminal-Bench 4.1 的 1017 旧值，官方 Hugging Face 模型卡写 39.2，官方公众号对比图写 38.9；页面取 39.2，并在页脚标明这一处冲突。
- 数据截至 2026-12-14。
