# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/muskabc/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/muskabc/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Finds the ten most frequent words in a text and writes them with their
counts, highest count first and byte order ascending on ties.

The input is ASCII: lowercase words (`a`–`z`) separated by whitespace
(spaces, tabs, LFs, CRs, in any runs). `main.ts` scans the raw buffer
once and counts in a custom open-addressing hash table — no string is
allocated per occurrence. A slot stores the word's first offset/length,
its count, and an exact base-27 packing of its letters (exact up to 11
letters); longer words are verified byte-for-byte, so hash collisions
never merge distinct words. Selection keeps only the best ten.

## Run it

```sh
# Reads the single .in file in $MAKEFUN_INPUT_DIR (default /input) and
# writes the matching .out file to $MAKEFUN_OUTPUT_DIR (default /output).
node main.ts
```

Node.js 22+, standard library only, no network.
