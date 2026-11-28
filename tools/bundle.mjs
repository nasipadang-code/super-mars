// Menggabungkan semua modul src/ menjadi satu berkas dist/game.js, lalu memberi nomor versi di index.html.
// Tujuannya: HP tidak pernah memakai campuran berkas lama dan baru dari cache. Jalankan: node tools/bundle.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mods = new Map();

function add(file){
  const id = relative(root, file);
  if (mods.has(id)) return id;
  mods.set(id, null);
  let src = readFileSync(file, "utf8");
  const exportsList = [];
  src = src.replace(/^import \{([^}]*)\} from "([^"]+)";$/gm, (_, names, path) => {
    const dep = add(join(dirname(file), path));
    const binds = names.split(",").map(s => s.trim()).filter(Boolean).map(s => s.replace(/\s+as\s+/, ": ")).join(", ");
    return `const { ${binds} } = __req(${JSON.stringify(dep)});`;
  });
  // Satu nama per baris export: "export const A = 1, B = 2;" hanya akan mengekspor A, jadi ditolak.
  const multi = src.match(/^export (const|let) [A-Za-z_$][\w$]* = [^;(\[{]*, [A-Za-z_$][\w$]* =.*$/m);
  if (multi) throw new Error("satu export per baris, pisahkan: " + multi[0] + " di " + id);
  src = src.replace(/^export (const|let|function|class) ([A-Za-z_$][\w$]*)/gm, (_, kind, name) => { exportsList.push(name); return `${kind} ${name}`; });
  if (/^\s*(import|export)\b/m.test(src)) throw new Error("bentuk import/export tidak dikenal di " + id);
  const getters = exportsList.map(n => `${n}: { get: () => ${n}, enumerable: true }`).join(", ");
  mods.set(id, `${JSON.stringify(id)}: function(__exp, __req){\n${src}\nObject.defineProperties(__exp, { ${getters} });\n}`);
  return id;
}

const entry = add(join(root, "src/main.js"));
const out = `// Dibuat otomatis oleh tools/bundle.mjs dari src/. Jangan diubah langsung.
(function(){ "use strict";
const __defs = {
${[...mods.values()].join(",\n")}
};
const __cache = {};
function __req(id){ if (!__cache[id]){ __cache[id] = {}; __defs[id](__cache[id], __req); } return __cache[id]; }
__req(${JSON.stringify(entry)});
})();
`;
mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/game.js"), out);
const hash = createHash("sha256").update(out).digest("hex").slice(0, 10);
for (const page of ["index.html"]){
  const p = join(root, page);
  const html = readFileSync(p, "utf8").replace(/<script[^>]*src="(src\/main\.js|dist\/game\.js[^"]*)"[^>]*><\/script>/, `<script src="dist/game.js?v=${hash}"></script>`);
  writeFileSync(p, html);
}
// Nomor versi yang sama untuk service worker, supaya HP mengambil salinan baru setiap ada pembaruan.
const swp = join(root, "sw.js");
writeFileSync(swp, readFileSync(swp, "utf8").replace(/^const VERSION = "[^"]*";/m, `const VERSION = "${hash}";`));
console.log("dist/game.js", out.length, "byte, versi", hash, ",", mods.size, "modul");
