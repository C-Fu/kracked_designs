---
generated: 2026-12-08T03:36:00Z
review: 21-REVIEW.md
severity:
  critical: 0
  warning: 1
  info: 3
open: 3
---

# Phase 21 review disposition

| ID | Title | Disposition | Source |
| :--- | :--- | :--- | :--- |
| WR-01 | Injected reference dimensions unvalidated | fixed | 8ab23f2 - numeric guard plus a hostile-Map unit test |
| IN-01 | basename throws on a non-string reference | open | accepted - manifest validation guarantees strings |
| IN-02 | index.html exception pins every post-v1.3 hunk | open | accepted - shared-checkout baseline, recorded in 21-03-SUMMARY |
| IN-03 | svgSize tried on every unknown binary | open | accepted - dimensions are hints only |
