// prompts.json → a phone-friendly markdown page with one copy block per image.
// usage: node tools/prompt-page.mjs <prompts.json> <out.md> "<title>" [doneId,doneId,...] [--ref <url>]
import fs from "node:fs";
const args = process.argv.slice(2);
const refI = args.indexOf("--ref"); const ref = refI >= 0 ? args.splice(refI, 2)[1] : null;
const [pj, out, title, doneArg] = args;
const FMT = { "16:9": "Format: landscape 16:9, full-bleed, edge to edge, no border, no white margins.", "2:3": "Format: PORTRAIT 2:3 (1024×1536), full-bleed, edge to edge, no border. Keep everything important inside the central 9:16 band — the left and right edges will be cropped.", "9:16": "Format: PORTRAIT 9:16, full-bleed, edge to edge, no border." };
const P = JSON.parse(fs.readFileSync(pj, "utf8")); const fmt = FMT[P.format ?? "16:9"] ?? FMT["16:9"]; const done = new Set((doneArg ?? "").split(",").filter(Boolean));
const noText = "No text, letters, numbers, logos, sound-effect words or speech bubbles anywhere (papers and screens show only abstract scribbles).";
const full = (s) => {
  const extra = [];
  if (s.char && P.character?.[s.char]) extra.push(P.character[s.char]);
  for (const [k, v] of Object.entries(P.designs ?? {})) if (s.p.includes(k)) extra.push(v);
  for (const r of P.rules ?? []) if (new RegExp(r.if, "i").test(s.p)) extra.push(r.add);
  const txt = [s.p, ...extra, P.style ?? "", fmt, s.kind === "sheet" ? "" : noText].filter(Boolean).join(" ");
  return s.kind === "sheet" ? txt.replace(/,? exactly as in the attached reference( sheet)?/g, "") : txt;
};
const todo = P.shots.filter((s) => !done.has(s.id));
const sheets = todo.filter((s) => s.kind === "sheet"), stills = todo.filter((s) => s.kind !== "sheet");
let md = `# ${title}\n\n`;
md += `- هر پیام به ChatGPT = **فقط یک بلوک**. دکمه‌ی کپی گوشه‌ی بلوک رو بزن و بفرست.\n`;
md += `- هر ۱۵ عکس یه چت تازه باز کن و عکس مرجع رو دوباره ضمیمه کن.${ref ? ` (مرجع: ${ref})` : ""}\n`;
md += `- (اختیاری) یعنی اگه حوصله نبود رد شو؛ فیلم بدونش هم کامل است.\n\nمونده: ${stills.length} عکس${sheets.length ? ` + ${sheets.length} مرجع` : ""}\n\n`;
if (sheets.length) {
  md += `## اول این مرجع‌ها\n\n`;
  for (const s of sheets) md += `### ${s.id} · ${s.for ?? ""}\n\n\`\`\`\n${full(s)}\n\`\`\`\n\n`;
  md += `## شات‌ها\n\n`;
}
for (const s of stills) md += `### ${s.id}${s.opt ? " (اختیاری)" : ""}\n\n\`\`\`\nONE image only, shot ${s.id}. Draw exactly this scene and nothing else — do not invent another scene, do not make a collage. ${full(s)}\n\`\`\`\n\n`;
fs.writeFileSync(out, md);
console.log(stills.length, "stills,", sheets.length, "sheets →", out);
