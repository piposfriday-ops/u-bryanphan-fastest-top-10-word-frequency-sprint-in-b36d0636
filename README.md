# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/piposfriday-ops/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/piposfriday-ops/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Counts the ten most frequent lowercase words in a text and writes them as
`word count` lines, highest count first, ties in ascending byte order.
Built for the [make.fun](https://make.fun) "Fastest Top-10 Word Frequency
Sprint in Node" bounty. Run with `node main.ts`; it reads the only file in
`/input` and writes the answer to `/output`.

## How it works

- One pass over the raw bytes — no string is built for any occurrence.
- Words of up to 4 letters pack into a 5-bits-per-letter integer key and
  count directly in a typed array.
- Longer words use a small open-addressing hash table over the bytes, with
  full byte comparison on a hit, so equal-hash words never merge.
- The top ten are selected by threshold count plus a bounded
  lexicographic insertion list, never sorting every distinct word; word
  strings are materialised only for candidates.

---

<sub>Entered on [make.fun](https://make.fun/?ref=fwqy9eyv&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
