---
phase: 34-author-effects-for-all-21-themes
review: 34-REVIEW.md
findings_total: 4
open: 4
fixed: 0
skipped: 0
deferred: 0
---

# Phase 34 Review Disposition

One row per finding in `34-REVIEW.md`; every INFO is accepted as-is (no source change required).

| ID | Severity | Disposition | Source |
|----|----------|-------------|--------|
| IN-01 | info | open | `KD_EFFECT_VARS` baked but unused by the caption - required readout constant; accepted |
| IN-02 | info | open | global overlay element opacity is always 1; the UAT measures painted alpha - accepted |
| IN-03 | info | open | positive-strength tie resolves by family order; G2 rejects the tie before it ships - accepted |
| IN-04 | info | open | `grain.noise` at the 0.05 floor paints 0.00 alpha for appliance_ui/wipeout_ui - legal; data frozen by the byte baseline; recorded in the UAT |
