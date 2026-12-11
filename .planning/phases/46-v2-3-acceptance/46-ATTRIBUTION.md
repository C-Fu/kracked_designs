# Phase 46: Pre-Record Attribution Table

**Written:** 2026-12-11, before the single v2.3 re-record (46-03)
**Measured at:** HEAD `78e33fa` (the 46-02 re-run after the preview iframe fix)
**Rule:** this table is final once 46-03 starts. The record diff is reviewed against it; any unattributable hash fails acceptance.

## Decision Block

- **Index exception: RETIRE.** The single-hunk exception no longer reconstructs: with the hero hunk removed, index.html hashes `d7fa4246...` against the recorded baseline `a8660bd1...`. The delta is more than the hero hunk - it is the Upcoming anchor, the shelf section and the README prose (46-01) - and every added byte is attributable to a named commit below, so index.html is hashed in full like every other artifact.
- **newArtifacts after the record: ["theme-preview.html", "upcoming.html"]**
- **MUST NOT change: the 21 pre-existing variants.html hashes** (each pinned to its fixture value below).
- **MUST stay as-is: sha256 algorithm and the effects.safety residual first_order_ui/label-on-accent 4.43** (a pinned residual, not re-thresholded).
- **Arithmetic:** at 44 artifacts the record set is 42 paths (44 minus theme-preview.html and upcoming.html); the fixture holds 24 today, so the record adds the 17 new variants and index.html and rewrites the 3 changed root artifacts.

## Table

45 rows: 4 CHANGED root artifacts + 38 variants (21 UNCHANGED, 17 NEW) + 2 EXCLUDED + 1 RULE. Prior hashes are copied from `scripts/lib/fixtures/artifact-baseline.json`; current hashes are computed from disk with `node:crypto` sha256 over `readFile` (never `git hash-object`, whose clean filter would normalise line endings).

| Path | Prior hash | Current hash | Status | Attribution |
|------|------------|--------------|--------|-------------|
| index.html | exception baseline a8660bd1cc18fee85f6add63119ac76c0a784bc67d4b547dcf8e6ea452b7b835 | 5ac288ce2c9acf1ae1a8267d9ba3bf80d753ff8e5cecda7d5c8b78520e00fc95 | CHANGED | pre-existing hero hunk (the theme-preview link the exception was created for); v2.3 shelf/promotion 4adf143 (40-02) .. e7853f9 (45-04); 72545de (46-01 prose); 78e33fa (46 preview fix) |
| catalogue.json | bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f | 794f55b58f9785e4d3ce56e742b1ca92da8a221ed46b1bdbbfbb3b23b15f8d63 | CHANGED | v2.3 promotions f830ba7 (41-01) .. e7853f9 (45-04), 17 promotion commits |
| components.json | 41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61 | 2b031540e1f18b18da73109a8b5deb6287e7d42f64897d2f4ee1c85688102218 | CHANGED | v2.3 promotions f830ba7 (41-01) .. e7853f9 (45-04), 17 promotion commits |
| components.html | d061c2ca46a4a34b248ba64691fbc6cefb062677f2df073c0f2540ecb44a82c1 | 13847d77c1a09d80a3b8977d9a63cf3de788219c7ea62f241d1b02efa29ab520 | CHANGED | v2.3 promotions f830ba7 (41-01) .. e7853f9 (45-04); b657f3e (44 WR-08 README fix) |
| cyberpunk_ui/variants.html | 190c760841b8249c036f927d0f5befe5d3b1404786b5015f60a808b1485acf84 | 190c760841b8249c036f927d0f5befe5d3b1404786b5015f60a808b1485acf84 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| first_order_ui/variants.html | 90de947edce2c92c45103f38c8defbb25a466b8026fd0e19742d358b461c2118 | 90de947edce2c92c45103f38c8defbb25a466b8026fd0e19742d358b461c2118 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| gundam_ui/variants.html | de7c4b0e57c8fdf621dfad88dc3934f34fb68a69391ae9edcd5172fdf41a55df | de7c4b0e57c8fdf621dfad88dc3934f34fb68a69391ae9edcd5172fdf41a55df | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| harry_potter_moodboard_ui/variants.html | 4406340987879700cc495a30a674d6d46b1e86c03dc13b6f2d3df15201e1205e | 4406340987879700cc495a30a674d6d46b1e86c03dc13b6f2d3df15201e1205e | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| metro_ui/variants.html | 31c588b90ca7346f4db3399d1490e1edb387e023385c96560bc1f2821ff17c9f | 31c588b90ca7346f4db3399d1490e1edb387e023385c96560bc1f2821ff17c9f | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| shoes_ui/variants.html | ce9ceb0f07ff9ffb720aa640a85c2b1fed819a1a233ae0a0f5e52b04876fd13b | ce9ceb0f07ff9ffb720aa640a85c2b1fed819a1a233ae0a0f5e52b04876fd13b | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| teenage_engineering_ui/variants.html | 10f1354648d032d868cf8d7c06e81d540be0bd7b1bcd981f5c2d873cd0f98d34 | 10f1354648d032d868cf8d7c06e81d540be0bd7b1bcd981f5c2d873cd0f98d34 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| yumeroom_ui/variants.html | a4c204d8ee676a3a25f12956d2bbf94862a8e1f531624a05260d27eb71e448d9 | a4c204d8ee676a3a25f12956d2bbf94862a8e1f531624a05260d27eb71e448d9 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| tape_deck_ui/variants.html | 0615a7dd08a47c8af8d0071e955ae250da157b3cd5faa12a74eefbf3105879a0 | 0615a7dd08a47c8af8d0071e955ae250da157b3cd5faa12a74eefbf3105879a0 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| blueprint_cad_ui/variants.html | 2fbfb40d66e2d415ad30f730839745faba5d7bcf12143349cbda7d4de9e011f9 | 2fbfb40d66e2d415ad30f730839745faba5d7bcf12143349cbda7d4de9e011f9 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| financial_audit_ui/variants.html | ffdfdf6f6a3ad404efb25c9afd7f842061442270c61d61a3ec28857808a37a0b | ffdfdf6f6a3ad404efb25c9afd7f842061442270c61d61a3ec28857808a37a0b | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| appliance_ui/variants.html | 310c41b4c439b46bb7067de0a0aab7ca05ccb241354944cc708484ffbab26566 | 310c41b4c439b46bb7067de0a0aab7ca05ccb241354944cc708484ffbab26566 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| executive_briefing_ui/variants.html | 55f9d4990c23057c05062d415771194cebf1f6ac309727d87a1ced6a7d0f4011 | 55f9d4990c23057c05062d415771194cebf1f6ac309727d87a1ced6a7d0f4011 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| imperial_ui/variants.html | 7ecdbd438f9248cbef3d31fd9c56a672cd05ed88a25d291b9da6fbdea75122fe | 7ecdbd438f9248cbef3d31fd9c56a672cd05ed88a25d291b9da6fbdea75122fe | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| telemetry_rack_ui/variants.html | 072469e02b4fe9ec783596568349db45f9de154547f1b05d953da8b6f7ef5f80 | 072469e02b4fe9ec783596568349db45f9de154547f1b05d953da8b6f7ef5f80 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| irix_ui/variants.html | 522212139810db4295a3a28e94d4a75e81469e653af20d048d4d547df7143493 | 522212139810db4295a3a28e94d4a75e81469e653af20d048d4d547df7143493 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| plc_hmi_ui/variants.html | cc7cc30691efb9f7e7178a1e56c90271ea0b1567c2714651066f59f49dae30b9 | cc7cc30691efb9f7e7178a1e56c90271ea0b1567c2714651066f59f49dae30b9 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| stratcom_ui/variants.html | 9fe998c1a582bc88376ac500081aa062809b4d5ce73a5e75b0fc09c1d7f9b534 | 9fe998c1a582bc88376ac500081aa062809b4d5ce73a5e75b0fc09c1d7f9b534 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| rackmount_ui/variants.html | 5aa345216018250251cfa78c9d1772a2aaa96b5c14a59d5b5b7060b8a21bb19d | 5aa345216018250251cfa78c9d1772a2aaa96b5c14a59d5b5b7060b8a21bb19d | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| wipeout_ui/variants.html | 290fa36af5c0427f78e6f718530a7ab63880676f6c9cdae084e8ee44d2ae17f0 | 290fa36af5c0427f78e6f718530a7ab63880676f6c9cdae084e8ee44d2ae17f0 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| cyberpunk_light_ui/variants.html | 6fafe18ac0c3fad84b9ba3fc4e411777a6e5c58989d3ee465790ea855a5fecf4 | 6fafe18ac0c3fad84b9ba3fc4e411777a6e5c58989d3ee465790ea855a5fecf4 | UNCHANGED | fixture pin 8c66f61 - MUST NOT change |
| abstract_brutalist_ui/variants.html | unrecorded | 1b43657ea62d0acfcceac1fa73c6672bdddfae03aed831fd9189a878683e406c | NEW | f830ba7 (41-01 seed promotion) |
| submarine_sonar_ui/variants.html | unrecorded | 872d79226887e0f3b09dd143b7279ed20cb0c264724ec173b5132f747ec8b483 | NEW | 5338086 (41-02 promotion) |
| air_traffic_ui/variants.html | unrecorded | 36b4b920b1d890e372077011f0122af5e2ac2df6bbd272958cdd7d13e001b97a | NEW | 7ee2d53 (42-01 promotion) |
| icu_monitor_ui/variants.html | unrecorded | 505b7b57b245fb6213763a2c3bf10699cff3f07de974098e9e49007b73684861 | NEW | 6b38d2d (42-02 promotion) |
| mission_control_ui/variants.html | unrecorded | 7891004001eb6a117cc6383274a24ed089f9efa0e7f36861d9e0e46b4974f7b2 | NEW | c173bd3 (42-03 promotion) |
| nuclear_control_ui/variants.html | unrecorded | 261a7db799f225d7678c107b243d04b8350c761e8b131d765a3c9c8b9552a339 | NEW | 678fafc (42-04 promotion) |
| trading_terminal_ui/variants.html | unrecorded | 301d57b140c569c20f01247fd872c9cef0bfeddc6c3a23c740b1013060fc4577 | NEW | ee39074 (42-05 promotion) |
| synth_hardware_ui/variants.html | unrecorded | 95989113fb692971df2c2a6ad8a8ed1705f8fe17c24713a91f0a8bc73f74453c | NEW | 64fd12a (43-01 promotion) |
| drum_machine_ui/variants.html | unrecorded | 2968109ed4757b72f6db766e6c52312092eec4be1be84c6c8e5425e85cc3fbbb | NEW | b89e0bf (43-02 promotion) |
| watchmaker_ui/variants.html | unrecorded | 5b8d56b2c68c4151d99093891d7b72b4c76748b8de1da6ea9e9c6235d444e7d9 | NEW | 4e59812 (43-03 promotion) |
| coffee_bar_ui/variants.html | unrecorded | fb46eba4a6ec5cab64dded0bd96d8f922a535cee5cab4a9f6b46dd296206cfa3 | NEW | 4d0ba24 (44-01 promotion) |
| bookshop_ui/variants.html | unrecorded | fd38f130ecdca65f97fbed6556413dceaddc9b0788bbd5c1151155970370e9a6 | NEW | e821541 (44-02 promotion) |
| botanical_ui/variants.html | unrecorded | 26de2664f0e53464467f304c5f779d94da87e8ef1098ff7224c9bbc0b49fa2b5 | NEW | a0fb4b9 (44-03 promotion); b657f3e (44 WR-08 README fix) |
| system7_ui/variants.html | unrecorded | 17bb1ae3b0ddda1bf46ef3225644e460d3185022f45dca4e943555ee5da6ecd1 | NEW | fa1f8a7 (45-01 promotion); a653af5 and fd1ac52 (45 WR-08 fix and revert) |
| evangelion_ui/variants.html | unrecorded | d0d00a11e54d2fc960e0534978264a7e0d813ca5e61845f10e94923f00e38799 | NEW | ec8c9d6 (45-02 promotion) |
| steampunk_ui/variants.html | unrecorded | 2fd6befcb1b00c7adb328a04dc9af9de9e2f954cfed864c5a538508ac153fc6c | NEW | 541c64b (45-03 promotion) |
| art_deco_ui/variants.html | unrecorded | a0bf133ca18707dd214b4dd21c255c0b12c36f5205253f1b6766ff9c50c8f547 | NEW | e7853f9 (45-04 promotion) |
| theme-preview.html | unrecorded | 918f3085b1ea4f820bcd95ce68bd683c949ca2bde5dac1cae73bd38ee124df2f | EXCLUDED | not baseline-recorded; newArtifacts policy |
| upcoming.html | unrecorded | c501e86fa03569764baf877475963f379451aa978b65318a1b47bffd7b3fc375 | EXCLUDED | not baseline-recorded; newArtifacts policy |
| sourceCommit | 8c66f61 | short hash of HEAD at record time (verified by 46-03 after the record) | RULE | rule: sourceCommit advances on every record; not a prediction |
