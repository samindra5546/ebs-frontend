# Docker Build — Lockfile & Dependency Pinning

## No lockfile ever existed
`Dockerfile` ran `yarn install --frozen-lockfile`, but `yarn.lock` was excluded via both `.gitignore` and `.dockerignore` and had never been generated even locally. Every Docker build did a full unpinned dependency resolution — slow, and could fail mid-resolve (461s+ hang observed before erroring).

**Fixed:** generated `yarn.lock`, removed it from `.gitignore`/`.dockerignore`, updated `Dockerfile` to `COPY package.json yarn.lock ./` before install. Verified directly against `node:20-alpine` (the exact image the Dockerfile uses) — fresh `--frozen-lockfile` install: ~41s vs. the prior 461s+ failure.

## sanitize-html engines-field break (surfaced the day after the lockfile fix)
`sanitize-html` published `2.17.6` with `"engines": {"node": ">=22.12.0"}` — versions `2.17.0`–`2.17.5` have no such restriction. `package.json` had `"sanitize-html": "^2.17.0"`, so any fresh resolve picked up `2.17.6`, breaking the build under the Dockerfile's `node:20-alpine`.

**Fixed:** pinned to the **exact** version `"sanitize-html": "2.17.5"` — not `~2.17.5` (tilde still floats to `2.17.6`; only an exact pin with no range operator prevents it).

**Why this matters:** this is exactly the "no lockfile → builds silently drift and break" risk the first fix targeted, and it manifested within a day of the lockfile existing (the lockfile itself was regenerated after 2.17.6 was already published, so it initially pinned the *broken* version too — check what got resolved, don't assume "has a lockfile" alone means safe).

**If a Docker build starts failing with `engine "node" is incompatible` for a dependency that worked yesterday:** check `npm view <pkg>@<version> engines` across recent versions before assuming you need a Node/base-image bump — it's usually one specific patch release adding a new engines constraint, fixable by pinning to the last compatible exact version.
