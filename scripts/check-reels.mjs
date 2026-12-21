// Checks reels/latest.json against the files in reels/. Fails the run on a broken reel.
import fs from 'node:fs';
const dir = 'reels';
const j = JSON.parse(fs.readFileSync(`${dir}/latest.json`, 'utf8'));
const errs = [], warns = [];
const MAX = 8 * 1024 * 1024, POSTER = 300 * 1024;
const slots = { 'skinny-dip': 0, 'deep-dive': 0 };
if (!Array.isArray(j.reels)) errs.push('"reels" must be a list');
for (const r of j.reels || []) {
  const tag = r.id || '(no id)';
  if (!/^\d{4}-\d{2}-\d{2}-(skinny-dip|deep-dive)$/.test(r.id || '')) errs.push(`${tag}: id must be YYYY-MM-DD-skinny-dip or YYYY-MM-DD-deep-dive`);
  if (!(r.slot in slots)) errs.push(`${tag}: slot must be skinny-dip or deep-dive`); else slots[r.slot]++;
  for (const k of ['publishedAt', 'expiresAt']) if (isNaN(Date.parse(r[k]))) errs.push(`${tag}: ${k} is not a valid date-time`);
  if (Date.parse(r.expiresAt) <= Date.parse(r.publishedAt)) errs.push(`${tag}: expiresAt must be after publishedAt`);
  if (typeof r.guideSafe !== 'boolean') errs.push(`${tag}: guideSafe must be true or false`);
  for (const k of ['webFile', 'guideFile', 'poster', 'captions', 'script']) {
    const f = r[k];
    if (!f) { errs.push(`${tag}: ${k} is missing`); continue; }
    const p = `${dir}/${f}`;
    if (!fs.existsSync(p)) { errs.push(`${tag}: ${k} file not found: ${f}`); continue; }
    const size = fs.statSync(p).size;
    if (/\.mp4$/.test(f) && size > MAX) errs.push(`${tag}: ${f} is ${(size / 1048576).toFixed(1)} MB (max 8 MB)`);
    if (k === 'poster' && size > POSTER) warns.push(`${tag}: poster is ${Math.round(size / 1024)} KB (aim for under 300 KB)`);
    if (k === 'captions' && !fs.readFileSync(p, 'utf8').startsWith('WEBVTT')) errs.push(`${tag}: captions file must start with WEBVTT`);
  }
}
for (const [s, n] of Object.entries(slots)) if (n > 2) errs.push(`${s}: ${n} reels listed (keep 2 at most)`);
const listed = new Set((j.reels || []).flatMap(r => [r.webFile, r.guideFile, r.poster, r.captions, r.script]));
for (const f of fs.readdirSync(dir)) if (f !== 'latest.json' && !listed.has(f)) warns.push(`unlisted file left in reels/: ${f} (delete old reels)`);
warns.forEach(w => console.log('WARN ' + w));
errs.forEach(e => console.log('ERROR ' + e));
console.log(errs.length ? `${errs.length} problem(s)` : `OK: ${(j.reels || []).length} reel(s)`);
process.exit(errs.length ? 1 : 0);
