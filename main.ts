// Top-10 word frequency sprint (fast path).
//
// Input bytes are only a-z plus whitespace, so a word is a maximal run of
// bytes >= 'a'. Instead of allocating a string per occurrence and hashing
// it in a Map, scan the raw buffer once and count in a custom
// open-addressing table keyed by a rolling hash. A slot remembers where
// its word first occurred (offset + length), its count, and a base-27
// packing of its letters. That packing is exact for words up to 11
// letters (27^11 < 2^53), so short words are identified by the packing
// alone; longer words are verified byte-for-byte against the stored
// occurrence, so hash collisions can never merge distinct words (the
// word "constructor" and crafted hash-collision pairs count correctly).
const fs = require('node:fs');
const path = require('node:path');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = fs.readdirSync(inDir);
const inName = names.find((n) => n.endsWith('.in')) || names[0];
const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';
const buf = fs.readFileSync(path.join(inDir, inName));
const n = buf.length;

// Table sized from the input so rehashing is rare; grows at 70% load.
let cap = 8192;
while (cap < n / 6 && cap < 262144) cap <<= 1;
let mask = cap - 1;
let limit = (cap * 7) / 10;
let slotHash = new Uint32Array(cap);
let slotOff = new Int32Array(cap);
let slotLen = new Int32Array(cap); // 0 = empty slot
let slotCnt = new Int32Array(cap);
let slotPack = new Float64Array(cap);
let occupied = new Int32Array(cap);
let distinct = 0;

function growTable() {
  const oHash = slotHash, oOff = slotOff, oLen = slotLen;
  const oCnt = slotCnt, oPack = slotPack, oOcc = occupied;
  cap <<= 1;
  mask = cap - 1;
  limit = (cap * 7) / 10;
  slotHash = new Uint32Array(cap);
  slotOff = new Int32Array(cap);
  slotLen = new Int32Array(cap);
  slotCnt = new Int32Array(cap);
  slotPack = new Float64Array(cap);
  occupied = new Int32Array(cap);
  for (let u = 0; u < distinct; u++) {
    const s = oOcc[u];
    let idx = oHash[s] & mask;
    while (slotLen[idx] !== 0) idx = (idx + 1) & mask;
    slotHash[idx] = oHash[s];
    slotOff[idx] = oOff[s];
    slotLen[idx] = oLen[s];
    slotCnt[idx] = oCnt[s];
    slotPack[idx] = oPack[s];
    occupied[u] = idx;
  }
}

let i = 0;
while (i < n) {
  let b = buf[i];
  if (b < 97) { i++; continue; }
  const start = i;
  let h = 5381;
  let pack = 0;
  do {
    h = (Math.imul(h, 33) ^ b) | 0;
    pack = pack * 27 + (b - 96);
    i++;
    b = i < n ? buf[i] : 0;
  } while (b >= 97);
  const len = i - start;
  // Final mix so similar words spread across the table.
  h ^= len;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h ^= h >>> 16;
  const hu = h >>> 0;
  let idx = hu & mask;
  for (;;) {
    const l = slotLen[idx];
    if (l === 0) {
      slotLen[idx] = len;
      slotHash[idx] = hu;
      slotOff[idx] = start;
      slotPack[idx] = pack;
      slotCnt[idx] = 1;
      occupied[distinct++] = idx;
      if (distinct > limit) growTable();
      break;
    }
    if (l === len && slotHash[idx] === hu &&
        (len <= 11
          ? slotPack[idx] === pack
          : buf.compare(buf, slotOff[idx], slotOff[idx] + len, start, i) === 0)) {
      slotCnt[idx]++;
      break;
    }
    idx = (idx + 1) & mask;
  }
}

// Selection: insertion into a list of at most ten, kept in final order
// (count descending, byte order ascending on ties; Buffer.compare puts
// a prefix word before its extensions, as required).
function comesFirst(a, b) {
  // Buffer.compare(target, targetStart, targetEnd, sourceStart, sourceEnd)
  // compares this buffer's source range against the target range, so the
  // source range here is word a and the target range is word b.
  return buf.compare(buf, slotOff[b], slotOff[b] + slotLen[b],
                     slotOff[a], slotOff[a] + slotLen[a]) < 0;
}
const topSlot = [];
const topCnt = [];
for (let u = 0; u < distinct; u++) {
  const slot = occupied[u];
  const count = slotCnt[slot];
  const size = topSlot.length;
  if (size === 10) {
    if (count < topCnt[9]) continue;
    if (count === topCnt[9] && !comesFirst(slot, topSlot[9])) continue;
  }
  let pos = size < 10 ? size : 9;
  while (pos > 0) {
    const pc = topCnt[pos - 1];
    if (pc > count) break;
    if (pc === count && comesFirst(topSlot[pos - 1], slot)) break;
    if (pos < 10) { topSlot[pos] = topSlot[pos - 1]; topCnt[pos] = pc; }
    pos--;
  }
  topSlot[pos] = slot;
  topCnt[pos] = count;
  if (topSlot.length > 10) { topSlot.length = 10; topCnt.length = 10; }
}

let out = '';
for (let k = 0; k < topSlot.length; k++) {
  const s = topSlot[k];
  out += buf.toString('latin1', slotOff[s], slotOff[s] + slotLen[s]) + ' ' + topCnt[k] + '\n';
}
try { fs.mkdirSync(outDir, { recursive: true }); } catch {}
const outPath = path.join(outDir, outName);
fs.writeFileSync(outPath, out, { mode: 0o644 });
try { fs.chmodSync(outPath, 0o644); } catch {}
