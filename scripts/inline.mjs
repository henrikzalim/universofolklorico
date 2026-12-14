/* Embute JS e CSS no index.html: dist/ abre até direto do disco.
   Gera também dist/page.html (mesmo conteúdo sem o esqueleto, para hospedagens que o adicionam). */
import { readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
const dir = "dist/assets";
const files = readdirSync(dir);
const read = (ext) => files.filter((f) => f.endsWith(ext)).map((f) => readFileSync(`${dir}/${f}`, "utf8")).join("\n");
const css = read(".css").replace(/url\((["']?)\.\.?\/(?!img\/)/g, "url($1assets/").replace(/url\((["']?)\.\.\/img\//g, "url($1img/");
const js = read(".js").replace(/<\/script/g, "<\\/script").replace(/(["'`])\.\/([\w.-]+\.(?:woff2?|otf|ttf))\1/g, "$1assets/$2$1");
for (const f of files) if (/\.(js|css)$/.test(f)) rmSync(`${dir}/${f}`);
let html = readFileSync("dist/index.html", "utf8")
  .replace(/<!--aviso-->[\s\S]*?<!--\/aviso-->/, "") // aviso só para quem abre o arquivo de edição
  .replace(/<script type="module"[^>]*><\/script>\s*/g, "")
  .replace(/<link rel="stylesheet"[^>]*>\s*/g, "")
  .replace("</head>", () => `<style>${css}</style>\n</head>`)
  .replace("</body>", () => `<script type="module">${js}</script>\n</body>`);
writeFileSync("dist/index.html", html);
writeFileSync("dist/page.html", `<title>Universo Folklórico</title>\n<meta name="claude:search" content="Site literário do Universo Folklórico: livraria fantástica, estante 3D com livros que giram e mostram a capa, página do autor, atlas do universo narrativo e contato. Visual de editora premium, vermelho e dourado.">\n<style>${css}</style>\n<div id="root"></div>\n<script type="module">${js}</script>\n`);
