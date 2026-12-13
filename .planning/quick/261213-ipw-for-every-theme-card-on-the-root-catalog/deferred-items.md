# Deferred Items - 261213-ipw

Pre-existing failures found while running `node --test scripts/lib` for this quick
task. They were NOT caused by 261213-ipw (only `render.test.mjs` was touched among
test files) and are out of scope per the executor's scope-boundary rule. They
appear to be stale count/contract pins left by quick task 261213-g5r, which added
10 themes without refreshing them. Do not fix them here.

| Test file | Failing test | Symptom |
|-----------|--------------|---------|
| `scripts/lib/manifest.test.mjs:56` | the real mockups.json passes shape validation | entry count `48 !== 38` |
| `scripts/lib/markdown-corpus.test.mjs:47` | corpus discovery finds all 40 committed markdown files | `50 !== 40` |
| `scripts/lib/themes.data.test.mjs:31` | the shipped themes.json validates against the real manifest | theme count `48 !== 38` |
| `scripts/lib/effects.data.test.mjs:86` | G1 band: every numeric strength is in [0, 0.60] and every non-zero is at least 0.05 | `observatory_ui.grain.noise=0.04` is below the 0.05 floor |
| `scripts/lib/effects.data.test.mjs:130` | G5 pairwise-distinct canonical vectors among non-flat themes | `railway_ui` and `chess_ui` share a vector |
| `scripts/lib/components.test.mjs:447` | real corpus: frozen envelope counts, coverage lists, and spot-checked records (CATL-12) | envelope counts drift |
| `scripts/lib/atlas.test.mjs:574` | contract pin: every atlas card matches its recorded digest, by theme name | pin does not cover the 48 live themes in manifest order |
| `scripts/lib/byte-baseline.test.mjs:115` | successor pins: 45 artifacts, 43 HTML pages, atlas, theme-preview and upcoming are expected-but-unrecorded | artifact count `55 !== 45` (10 new variants.html from 261213-g5r) |

Separately, and by design for this plan: `byte-baseline.test.mjs:137` and
`:193` are red on the index.html pin because `render.mjs` changed the generated
page. The baseline is re-recorded only at the next milestone acceptance; this
task must never run `KD_RECORD_BASELINE=1`.
