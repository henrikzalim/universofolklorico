import "@fontsource-variable/lora";
import "@fontsource-variable/lora/wght-italic.css";
import "@fontsource/elsie/400.css";
import "@fontsource/elsie/900.css";

/**
 * ITC Benguiat é uma fonte comercial. Coloque o arquivo licenciado em
 * src/assets/fonts/ (.woff2, .woff, .otf ou .ttf) e gere o site novamente.
 * Nomes com "bold" são registrados como negrito.
 */
const files = import.meta.glob("./assets/fonts/*.{woff2,woff,otf,ttf}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
for (const [path, url] of Object.entries(files)) {
  const face = new FontFace("ITC Benguiat", `url("${url}")`, { weight: /bold/i.test(path) ? "700 900" : "100 600", display: "swap" });
  document.fonts.add(face);
  face.load().catch(() => console.warn("Fonte não carregada:", path));
}
