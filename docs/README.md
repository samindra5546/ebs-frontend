# Documentation

| Document                                                                 | What it covers                                                                                                                                                                                     |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [route-map.md](route-map.md)                                             | All 224 application routes by module, with suggested menu names and components                                                                                                                     |
| [api-endpoints-inventory.md](api-endpoints-inventory.md)                 | All 531 centralized backend endpoints by module, plus the hand-audited Security / Admin Panel sections                                                                                             |
| [REACT19-UPGRADE.md](REACT19-UPGRADE.md)                                 | React 19 upgrade notes                                                                                                                                                                             |
| [THEME-UPDATE.md](THEME-UPDATE.md)                                       | Theme system update notes                                                                                                                                                                          |
| [bank-reconciliation-resolutions.md](bank-reconciliation-resolutions.md) | Bank reconciliation: what each run tab lets a user resolve (endpoints, request bodies, Sub Ledger for recon GLs, voucher numbers to copy), plus the upload and run-summary screen design decisions |
| [superpowers/](superpowers/)                                             | Design specs and plans                                                                                                                                                                             |

## Docs kept outside this folder — deliberately

- **`/CLAUDE.md`** — Claude Code reads project instructions from the repository
  root. Moving it here would stop it being loaded.
- **`/README.md`** — the repository landing page; GitLab/GitHub render it from
  the root only.
- **`src/accounting/components/GLmodule/GLMODULE-BUSINESS-LOGIC.md`** — kept
  next to the code it documents, and referenced by absolute path from three
  `.claude/memory/` notes plus a `docs/superpowers/` spec.
- **`src/icons/bootstrap-icons/{README,LICENSE}.md`** — vendored third-party
  files; they belong with the package they ship in.
