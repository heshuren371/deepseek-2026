// Build a single-file version for WeChat / offline sharing.
// Run: node build.mjs
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
mkdirSync(dist, { recursive: true });

let html = readFileSync(join(root, "index.html"), "utf8");
const css = readFileSync(join(root, "styles.css"), "utf8");
const data = readFileSync(join(root, "data.js"), "utf8");
const app = readFileSync(join(root, "app.js"), "utf8");
const qr = readFileSync(join(root, "share-qr.svg")).toString("base64");

const styleTag = '<link rel="stylesheet" href="styles.css">';
const scriptTags =
  '  <script src="data.js" defer></script>\n  <script src="app.js" defer></script>\n';

if (!html.includes(styleTag) || !html.includes(scriptTags)) {
  throw new Error("index.html does not have the expected external asset tags");
}

html = html.replace(styleTag, `<style>\n${css}\n</style>`);
html = html.replace(scriptTags, "");
html = html.replace("</body>", `<script>\n${data}\n${app}\n</script>\n</body>`);
html = html.replace('src="share-qr.svg"', `src="data:image/svg+xml;base64,${qr}"`);

writeFileSync(join(dist, "deepseek-2026.html"), html);

writeFileSync(
  join(dist, "README.txt"),
  [
    "DeepSeek 2026：一年，走了多远？",
    "",
    "单文件版：双击 deepseek-2026.html 用浏览器打开。",
    "在线版：https://heshuren371.github.io/deepseek-2026/",
    "",
    "在微信里，直接发送这条链接给对方最方便。",
    "若对方打不开网页，可以发送同目录下的 share-poster.png（长图）或 share-cover.png。",
    "长图在任何聊天窗口里都能直接查看，不依赖网络或浏览器。"
  ].join("\n") + "\n"
);

for (const name of ["share-poster.png", "share-cover.png", "share-cover.html"]) {
  copyFileSync(join(root, name), join(dist, name));
}

const zipPath = join(root, "deepseek-2026-wechat.zip");
rmSync(zipPath, { force: true });
execFileSync("zip", ["-q", "-r", zipPath, "deepseek-2026.html", "README.txt", "share-poster.png", "share-cover.png"], {
  cwd: dist
});

console.log("Built dist/deepseek-2026.html");
console.log("Built deepseek-2026-wechat.zip");
