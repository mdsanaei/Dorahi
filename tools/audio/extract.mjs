// متن شنیداری هر صفحهٔ یک مورد را از خود صفحه بیرون می‌کشد و در <نام>.txt می‌نویسد.
//   node tools/audio/extract.mjs 01-micromanager
// هر بخش با «# کلید» شروع می‌شود؛ کلید، شناسهٔ اسلاید است. چهار نگاه هشت بخش دارد: s-lens-1a (استدلال)، s-lens-1b (آنچه نمی‌بیند)، …
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const name = process.argv[2];
const html = fs.readFileSync(path.join(here, "../../cases", name + ".html"), "utf8");

// واژه‌های دوخوانشی و نشانه‌ها؛ هر غلط تلفظی تازه اینجا اضافه شود
const FIX = [
  [/سبک (?=مدیریت|جمشید)/g, "سَبکِ "],
  [/من رک هستم/g, "من رُک هستم"],
  [/([۰-۹]+)٪/g, "$1 درصد"],
  [/^([۰-۹])\. ?/gm, (m, d) => ["", "یک", "دو", "سه", "چهار", "پنج"]["۰۱۲۳۴۵۶۷۸۹".indexOf(d)] + ". "],
  [/^([۰-۹]): /gm, (m, d) => ["", "یک", "دو", "سه", "چهار", "پنج"]["۰۱۲۳۴۵۶۷۸۹".indexOf(d)] + ": "],
  [/ *…/g, " …"],
];

const text = h => {
  let t = h
    .replace(/<div class="(?:kick|crumb|meta|ctl)"[^>]*>[\s\S]*?<\/div>/g, "")
    .replace(/<(nav|button|svg|i)\b[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<a [^>]*target="_blank"[^>]*>[\s\S]*?<\/a>/g, "")
    .replace(/<div class="split"[^>]*aria-label="([^"]*)"[\s\S]*?<\/div><\/div>/g, "<p>$1</p>")
    .replace(/<p class="[^"]*muted[^"]*"[^>]*>[\s\S]*?<\/p>/g, "")
    .replace(/<b[^>]*>([^<]*)<\/b>\s*(?=<(?:span|p)\b)/g, (m, b) => b + (/:/.test(b.replace(/:\s*$/, "")) ? ". " : ": "))
    .replace(/<\/b>(?=[^\s<.،؛:؟!»)])/g, " ")
    .replace(/<(?:span|p)\b[^>]*>/g, "")
    .replace(/<\/(h1|h2|p|li|div|pre)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  t = t.split("\n").map(x => x.replace(/\s+/g, " ").replace(/([:؟.!»]):/g, "$1").trim()).filter(Boolean)
    .map(x => /[.؟!:؛…»]$/.test(x) ? x : x + ".").join("\n");
  for (const [a, b] of FIX) t = t.replace(a, b);
  return t;
};

// اسکریپت خود مورد با ابزارهای ساختگی اجرا می‌شود تا متن زبانه‌ها و چهار نگاه به دست بیاید
const got = {};
const any = new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : any,
  apply: () => any, set: () => true,
});
const KIT = new Proxy({}, { get: (t, k) =>
  k === "tabs" ? (el, names, body) => { got[el.id] = names.map((n, i) => body(i)).join("\n"); }
  : k === "lens" ? (el, L) => { got.lens = L; return () => {}; }
  : k === "esc" || k === "kn" || k === "hint" ? () => "" : () => {} });
const el = id => new Proxy(function () {}, { get: (t, k) => k === "id" ? id : any[k], set: () => true });
const js = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(js, {
  document: { getElementById: el, addEventListener() {}, querySelector: () => any, querySelectorAll: () => [] },
  window: { COURSE: { fa: n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) }, AIB: { store: { get: () => null, set() {} } }, KIT },
  addEventListener() {}, setTimeout() {}, console,
});

const out = [];
for (const [, id, body] of html.matchAll(/<section class="slide[^"]*" id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) {
  if (id === "s-lens") {
    got.lens.forEach((v, i) => {
      const rows = a => a.map(r => `<p>${r[0]} ${r[1]}</p>`).join("");
      out.push([`s-lens-${i + 1}a`, text(`<p>نگاه ${["اول", "دوم", "سوم", "چهارم"][i]}، ${v.t}:</p><p>${v.say}</p>${rows(v.why)}`)]);
      out.push([`s-lens-${i + 1}b`, text(`<p>این نگاه چه چیزی را نمی‌بیند؟</p>${rows(v.miss)}`)]);
    });
  } else {
    const box = body.match(/<div class="demo" id="([^"]+)"/);
    out.push([id, text(body) + (box && got[box[1]] ? "\n" + text(got[box[1]]) : "")]);
  }
}
fs.writeFileSync(path.join(here, name + ".txt"), out.map(([k, t]) => `# ${k}\n${t}\n`).join("\n"));
console.log(name, out.length, "pages,", out.reduce((n, x) => n + x[1].split(/\s+/).length, 0), "words");
