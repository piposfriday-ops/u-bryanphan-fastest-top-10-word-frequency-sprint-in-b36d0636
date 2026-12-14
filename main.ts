// Fastest Top-10 Word Frequency Sprint — make.fun entry.
//
// Reads the only file in /input, counts lowercase a-z words (any other byte
// is a separator), and writes the ten most frequent words to /output as
// "word count" lines: count descending, ties in ascending byte order.
//
// How it is fast:
// - One pass over the raw bytes; no string is built for any occurrence.
// - Words of up to 4 letters pack into a 5-bits-per-letter integer key and
//   count directly in a typed array (no hashing, no allocation).
// - Longer words go through a small open-addressing hash table keyed by a
//   rolling hash, with full byte comparison on a hit, so hash collisions
//   (including the planted equal-hash pairs) can never merge two words.
// - The top ten are selected without sorting every distinct word: the 10th
//   largest count is the threshold, words above it are taken, and only the
//   lexicographically smallest words tied at the threshold are kept, via a
//   bounded insertion list. Word strings are materialised only for those
//   candidates.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input')[0];
const buf = readFileSync('/input/' + name);
const n = buf.length;

// Short words (1-4 letters): key = letters packed 5 bits each, values 1-26,
// so the length is implicit in the magnitude and keys stay under 2^20.
const short = new Int32Array(1 << 20);
const touched = [];

// Long words: open-addressing table of entry indices.
let cap = 1 << 15;
while (cap < n / 4) cap *= 2;
const table = new Int32Array(cap).fill(-1);
const mask = cap - 1;
const starts = [];
const lens = [];
const counts = [];

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const start = i;
  let h = 0;
  let key = 0;
  while (i < n) {
    c = buf[i];
    if (c < 97 || c > 122) break;
    h = (h * 31 + c) | 0;
    key = (key * 32 + (c - 96)) | 0;
    i++;
  }
  const len = i - start;
  if (len <= 4) {
    if (short[key] === 0) touched.push(key);
    short[key]++;
    continue;
  }
  let slot = h & mask;
  for (;;) {
    const idx = table[slot];
    if (idx === -1) {
      table[slot] = starts.length;
      starts.push(start);
      lens.push(len);
      counts.push(1);
      break;
    }
    if (lens[idx] === len) {
      let eq = true;
      const st = starts[idx];
      for (let j = 0; j < len; j++) {
        if (buf[st + j] !== buf[start + j]) { eq = false; break; }
      }
      if (eq) { counts[idx]++; break; }
    }
    slot = (slot + 1) & mask;
  }
}

// Merge short-word counts after the long-word entries.
const base = starts.length;
for (const key of touched) counts.push(short[key]);
const distinct = counts.length;

const decodeKey = (key) => {
  let s = '';
  while (key > 0) {
    s = String.fromCharCode(96 + (key & 31)) + s;
    key >>= 5;
  }
  return s;
};
const wordOf = (idx) => idx < base
  ? buf.toString('latin1', starts[idx], starts[idx] + lens[idx])
  : decodeKey(touched[idx - base]);

let answer = '';
if (distinct > 0) {
  const sorted = Int32Array.from(counts).sort();
  const threshold = sorted[Math.max(0, distinct - 10)];
  const hi = [];
  for (let k = 0; k < distinct; k++) {
    if (counts[k] > threshold) hi.push(k);
  }
  const need = Math.min(10, distinct) - hi.length;
  const best = []; // smallest `need` words tied at the threshold, ascending
  if (need > 0) {
    for (let k = 0; k < distinct; k++) {
      if (counts[k] !== threshold) continue;
      const w = wordOf(k);
      if (best.length < need) {
        let j = best.length;
        best.push(w);
        while (j > 0 && best[j - 1] > w) { best[j] = best[j - 1]; j--; }
        best[j] = w;
      } else if (w < best[need - 1]) {
        let j = need - 1;
        while (j > 0 && best[j - 1] > w) { best[j] = best[j - 1]; j--; }
        best[j] = w;
      }
    }
  }
  const out = hi.map((k) => [wordOf(k), counts[k]]);
  for (const w of best) out.push([w, threshold]);
  out.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  answer = out.map(([w, c]) => w + ' ' + c).join('\n') + '\n';
}

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync('/output/' + outName, answer);
