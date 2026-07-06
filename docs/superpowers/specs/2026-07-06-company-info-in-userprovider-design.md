# Company Information in UserProvider — Design

**Date:** 2026-07-06
**Status:** Approved (design), pending implementation

## Goal

Fetch `api/CompanyInformation/GetAll` once the user is authenticated and expose
the first company object through `useUserContext()` so company information is
available application-wide from a single source.

## Context

- `UserProvider` (`src/context/UserProvider.jsx`) already fetches the user and
  authorized menus via React Query and exposes them through `useUserContext()`.
- Company data is fetched today via the `useGET` hook
  (`src/accounting/hooks/use-get.hook.js`, which uses `accountingAxiosInstance`)
  — see `CompanySetup.jsx` calling `API.getallCompany`
  (`api/CompanyInformation/GetAll`). The response is `data.data` (an array);
  `company = data.data[0]`.
- There is a single `QueryClientProvider` (`securityQueryClient`) at the root
  (`src/index.jsx`); `UserProvider` renders inside it.

## Decisions

- **Data shape exposed:** first company only — a single `companyInfo` object
  (`data.data[0]`), or `null` until loaded.
- **Fetch timing:** only after the user is authenticated (gated with `enabled`).
- **Fetch mechanism:** reuse the `useGET` hook (`accountingAxiosInstance`),
  matching how `CompanySetup` already fetches this endpoint. This does **not**
  replace or modify `securityQueryClient` — `useGET` passes its own per-query
  `queryFn`, which React Query prefers over the client default only for that one
  query. All other queries are unaffected.

## Implementation (in `src/context/UserProvider.jsx`)

1. Imports:
   ```js
   import useGET from '../accounting/hooks/use-get.hook';
   import { API } from '../accounting/api/endpoints';
   ```

2. Fetch, gated on authentication:
   ```js
   const { data: companyRes, isLoading: companyLoadingRaw } = useGET(
     API.getallCompany,
     {},
     !userLoading && Boolean(userData?.id) // enabled only after user resolves
   );
   const companyInfo = companyRes?.data?.[0] ?? null;
   ```

3. Expose via context (add to `userContextValues` and its dependency array):
   ```js
   companyInfo, // first company object, or null
   companyLoading: Boolean(userData?.id) && companyLoadingRaw,
   ```

4. Consume anywhere:
   ```js
   const { companyInfo, companyLoading } = useUserContext();
   ```

## Trade-offs / Notes

- `companyLoading` is exposed separately and is **not** folded into the global
  `userLoading` — company info is supplementary, so components can render before
  it arrives and opt into gating via `companyLoading`.
- `companyInfo` is `null` until loaded; consumers must optional-chain.
- React Query dedupes by query key, so `UserProvider` and `CompanySetup` share a
  single cache entry — no double fetch.

## Non-impact confirmation

- `securityQueryClient` is never replaced or reconfigured.
- `accountingAxiosInstance` is independent from `securityAPI` and already used
  app-wide; this adds one more caller.
- Change is purely additive; no existing behavior is altered.
