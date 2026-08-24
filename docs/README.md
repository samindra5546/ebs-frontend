# Documentation

| Document                                                      | What it covers                                                                 |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [route-map.md](route-map.md) | All 224 application routes by module, with suggested menu names and components |
| [api-endpoints-inventory.txt](api-endpoints-inventory.txt)    | Inventory of backend endpoints used by the frontend                            |
| [REACT19-UPGRADE.md](REACT19-UPGRADE.md)                      | React 19 upgrade notes                                                         |
| [THEME-UPDATE.md](THEME-UPDATE.md)                            | Theme system update notes                                                      |
| [superpowers/](superpowers/)                                  | Design specs and plans                                                         |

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
