# Phase 8: Authoring Workflow - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 8-Authoring Workflow
**Areas discussed:** add flags & defaults, Provenance & variants, Scaffold skeleton, Safety/output/gates

---

## add flags & defaults

| Option | Description | Selected |
|--------|-------------|----------|
| Folder+title core | --folder + --title required; id derived from folder | ✓ |
| All fields required | Full manifest mirror required | |
| Folder only + prompts | TTY-prompted defaults | |

**User's choice:** Folder+title core

| Option | Description | Selected |
|--------|-------------|----------|
| CSV + repeatable | Both --palette forms, validated #RRGGBB 1–6 | ✓ |
| Repeatable only | --palette repeated | |
| CSV only | Single comma-separated flag | |

**User's choice:** CSV + repeatable

| Option | Description | Selected |
|--------|-------------|----------|
| Auto max+1, status derived | order=max+1, --order override; status live/seed-explicit | ✓ |
| Both required | --order and --status required flags | |
| Array append | order = array length | |

**User's choice:** Auto max+1, status derived

---

## Provenance & variants

| Option | Description | Selected |
|--------|-------------|----------|
| Exactly one required | One of --reconstructed/--verbatim; both/neither error | ✓ |
| Verbatim default | --reconstructed opts in only | |
| Neither required | Provenance only when flagged | |

**User's choice:** Exactly one required

| Option | Description | Selected |
|--------|-------------|----------|
| File preferred, one required | --prompt-file (UTF-8, trimmed) or --prompt; both/neither error for new theme | ✓ |
| Inline only | --prompt only | |
| Empty default + TODO | Missing prompt defaults empty | |

**User's choice:** File preferred, one required

| Option | Description | Selected |
|--------|-------------|----------|
| Refuse second default | --default with existing default = error | ✓ |
| Reassign default | Unset old default atomically | |
| Ignore default flag | Variant mode ignores --default | |

**User's choice:** Refuse second default

| Option | Description | Selected |
|--------|-------------|----------|
| Refuse prompt flags | Prompt/provenance flags are usage errors in variant mode | ✓ |
| Allow prompt update | Variant add may update theme prompt | |
| Accept and ignore | Flags accepted, no-op | |

**User's choice:** Refuse prompt flags

---

## Scaffold skeleton

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror house READMEs | Scouted dominant house structure | ✓ |
| Fixed minimal template | Designed-now template | |
| Copy nearest README | Nearest README as base | |

**User's choice:** Mirror house READMEs

| Option | Description | Selected |
|--------|-------------|----------|
| Same rules as add | --prompt-file/--prompt + exactly one provenance flag | ✓ |
| Prompt as TODO hole | Blockquote left as TODO(author): | |
| Read from manifest | Prompt from existing entry | |

**User's choice:** Same rules as add

| Option | Description | Selected |
|--------|-------------|----------|
| Marker per section | TODO(author): in every author-content section, zero CMP rows | ✓ |
| Single checklist | One TODO checklist comment | |
| Placeholder prose | Unmarked placeholder text | |

**User's choice:** Marker per section

| Option | Description | Selected |
|--------|-------------|----------|
| Refuse, --force overwrites | Existing README refused; --force replaces whole file | ✓ |
| Merge on --force | Merge skeleton into existing | |
| Sidecar file | Write README.scaffold.md | |

**User's choice:** Refuse, --force overwrites

---

## Safety, output & gates

| Option | Description | Selected |
|--------|-------------|----------|
| Validate-then-temp+rename | Full pre-validation, temp file + rename, deterministic rewrite | ✓ |
| Text insertion | Surgical JSON text insert | |
| Direct write | writeFile after validation | |

**User's choice:** Validate-then-temp+rename

| Option | Description | Selected |
|--------|-------------|----------|
| Both flags, both commands | --dry-run and --json on add + scaffold | ✓ |
| Dry-run only | Human output only otherwise | |
| Asymmetric | --json on add only | |

**User's choice:** Both flags, both commands

| Option | Description | Selected |
|--------|-------------|----------|
| Warn, strict errors | TODO(author): warning normally, error under --strict | ✓ |
| Always error | Error in both modes | |
| Scaffold-shaped only | Check only scaffold-shaped READMEs | |

**User's choice:** Warn, strict errors

| Option | Description | Selected |
|--------|-------------|----------|
| No TTY prompts v1 | Missing flag = usage error exit 2 | ✓ |
| TTY gap-fill | Prompt for missing flags on TTY | |
| Interactive wizard | Full no-flag wizard | |

**User's choice:** No TTY prompts v1

---

## OpenCode's Discretion

- Exact disk-scan rules for pages[]/references[] derivation (deterministic, documented, validator-consistent)
- Variant label/variant default derivations when flags omitted (deterministic, refuse-when-ambiguous)
- id-from-folder edge cases, --status/--order parsing details
- JSON result key names, new validate code name, temp-file naming/cleanup

## Deferred Ideas

None raised. (Prompt-formula helper = v2 WORK-12; TTY assistance deferred.)
