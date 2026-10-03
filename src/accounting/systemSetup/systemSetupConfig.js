// --- third-party packages ---
import {
  MdAccountTree,
  MdBusiness,
  MdCalendarMonth,
  MdCategory,
  MdDeviceHub,
  MdFactCheck,
  MdFormatListNumbered,
  MdLabel,
  MdLayers,
  MdListAlt,
  MdNumbers,
  MdTune
} from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { SYSTEM_HEALTH_PATH } from '@accounting/utilities/pathName';

// ============================================================
// SYSTEM SETUP — the one file to edit
// ============================================================
// Declares the configuration that has to exist before the accounting system
// can take a transaction: which steps, in what order of restriction, how each
// one's status is decided, and what the user is told to do about it.
//
// It drives four things, all from this file:
//   1. the System Health page (`statusPage.path`)
//   2. the "setup incomplete" toast shown on every other page (`warning`)
//   3. which routes stay free of that toast: every ENABLED step's `routes`,
//      the System Health page itself, and `warning.extraExcludedRoutes`
//   4. the STRICT gates (`strictDependsOn`): opening a step's page while a
//      strict prerequisite is not complete raises a SweetAlert that cannot be
//      dismissed - its only buttons leave the page
//
// Apart from those strict gates nothing restricts navigation: a user can open
// any route their role allows, and is only warned.
//
// ── Common edits ───────────────────────────────────────────
//   include / exclude a step ........ flip `enabled`
//   informational-only step ......... `required: false` (shown, never warns)
//   change the order of restriction . edit `dependsOn` (warn only)
//   make a prerequisite blocking .... move it to `strictDependsOn`
//   reorder / renumber .............. move the entry; steps are numbered in
//                                     array order, skipping disabled ones
//
// ── Step fields ────────────────────────────────────────────
//   key           Stable id, referenced by `dependsOn` and the e2e test ids.
//   title         Shown everywhere the step is named.
//   icon          react-icons component.
//   enabled       false = gone from the page, the warning and the route list.
//   required      false = listed but never counted as missing.
//   dependsOn     Step keys that must be COMPLETE before this one can be done.
//                 Soft: the step shows as "Waiting" and is listed in the toast,
//                 nothing more. A disabled step is ignored (treated as met).
//   strictDependsOn  Same, but blocking: while any of these is not COMPLETE,
//                 opening this step's routes raises the blocking SweetAlert -
//                 whatever this step's own status, since its data depends on
//                 the prerequisite. Also counts as a dependency (no need to
//                 repeat the key in `dependsOn`).
//   strictReason  One line for that SweetAlert: why the prerequisite matters.
//   routes        First path segment(s), no leading slash. `routes[0]` is what
//                 the "Open" button goes to; all of them are warning-free.
//   summary       One line: what this configuration is.
//   instructions  Ordered list: how to complete it.
//   note          Optional muted line under the instructions.
//   source        Where the status comes from — one of:
//
//     { type: 'backend', section }
//         Read from GET CommonSetup/StatusAndData. `section` is a SetupSection
//         enum value (SETUP_SECTION below). The backend's own `isRequired` and
//         `order` are IGNORED on purpose — they do not match the real order of
//         restriction — only `status`, `isLocked`, `message` and `data` are
//         used. Complete = backend status "Configured" AND every
//         `requiredFields` entry present AND `check` reports no problem.
//
//     { type: 'probe', endpoint, params, emptyMessage?, countLabel?, evaluate? }
//         For steps the CommonSetup API does not cover. GETs `endpoint` with
//         `params` and counts the records; complete = at least one. Keep
//         `PageSize: 1` — only existence (and `totalRecords`) is needed.
//         `evaluate(payload)` may replace the default rule and must return
//         `{ isComplete, problems? }`.
//
//   selectData    backend only: picks the record out of the section's `data`
//                 (CompanyInformation returns an ARRAY of companies).
//   requiredFields backend only: `{ label, key }` (non-empty value at `key`)
//                 or `{ label, isPresent(data) }`. Listed as "Missing: …".
//   check         backend only: `(data, section) => string[]` of problems.
//   describe      `(data, section) => [{ label, value }]` — the "current
//                 configuration" rows on the status page. Falsy rows skipped.
//
// The checks are MANDATORY. A step that cannot be verified (any non-200
// response, a section missing from CommonSetup, an unrecognised body) shows as
// "Unverified" and is treated as NOT done: it is listed in the toast on every
// page, it blocks the steps that depend on it, and it trips a strict gate.
// ============================================================

/** Mirror of the backend's SetupSection enum (swagger, CommonSetup). */
export const SETUP_SECTION = {
  CompanyInformation: 'CompanyInformation',
  CompanyDimensions: 'CompanyDimensions',
  CompanyDimensionItems: 'CompanyDimensionItems',
  CompanyDimensionItemsMapping: 'CompanyDimensionItemsMapping',
  GlSettings: 'GlSettings',
  AmountSeparator: 'AmountSeparator',
  VoucherPostingMode: 'VoucherPostingMode',
  VoucherNumberFormat: 'VoucherNumberFormat',
  // Agreed with the backend 2026-10-03 (sample: src/accounting/
  // StatusAndDataResp.json), NOT returned yet. Until they are, steps 6-9 keep
  // their `probe` source; once they ship, each becomes
  // `source: { type: 'backend', section: SETUP_SECTION.<name> }`.
  ChartOfParentAccount: 'ChartOfParentAccount',
  ChartOfAccount: 'ChartOfAccount',
  FinancialYear: 'FinancialYear',
  VoucherCategory: 'VoucherCategory'
};

/**
 * Mirror of the backend's SetupOverallStatus enum - the CommonSetup
 * `overallStatus` field, serialised as its name. Counted over `isRequired`
 * sections only: none configured = NotStarted, some = InProgress, all =
 * Completed.
 */
export const SETUP_OVERALL_STATUS = {
  NotStarted: 'NotStarted',
  InProgress: 'InProgress',
  Completed: 'Completed'
};

// Cheapest possible existence check: one row, plus `totalRecords`.
const FIRST_RECORD = { PageNumber: 1, PageSize: 1 };

// Business rule: a parent GL code needs more than 3 digits. GL Settings
// returns `parentLength: 0` until an admin sets it.
const MIN_PARENT_GL_LENGTH = 4;

const yesNo = (value) => (value ? 'Yes' : 'No');

// "SequenceNumber" -> "Sequence Number" (voucher number format segment names).
const humanize = (value = '') => String(value).replace(/([a-z])([A-Z])/g, '$1 $2');

// Intl throws a RangeError on a malformed locale code, so a bad backend value
// degrades to "no example" instead of breaking the page.
const amountExample = (localeCode) => {
  try {
    return new Intl.NumberFormat(localeCode, {
      minimumFractionDigits: 2
    }).format(1234567.89);
  } catch {
    return null;
  }
};

export const SYSTEM_SETUP_CONFIG = {
  statusPage: {
    path: SYSTEM_HEALTH_PATH,
    title: 'System Health',
    // 'details' (one card per step, with instructions) | 'summary' (table)
    defaultView: 'details',
    // false = any signed-in user can open the page without a backend menu
    // entry (UserProvider.isActionValidForUser lets it through, as it does
    // /user-profile). The toast and the strict gates link here for EVERY user,
    // so a page that answered "Unauthorized" would make them dead ends. Set
    // true once a menu entry with this frontendRoute is assigned to the roles
    // that need it.
    requiresMenuPermission: false
  },

  warning: {
    enabled: true,
    // 'toast'             non-blocking toast on each page visit (default)
    // 'swalOnceThenToast' a SweetAlert the first time per browser session,
    //                     toasts after that
    // 'swal'              a SweetAlert on each page visit
    // A SweetAlert never replaces one that is already open (it would resolve
    // someone's pending confirmation as "dismissed"); it falls back to a toast.
    // Note for e2e: e2e/support/ui.js's confirmDialog() clicks the first
    // `.swal2-confirm` on screen, so the swal modes can hijack it.
    mode: 'toast',
    toastAutoCloseMs: 8000,
    // Extra warning-free routes (first path segment, no leading slash), on top
    // of the enabled steps' own routes and System Health.
    extraExcludedRoutes: []
  },

  refresh: {
    // The status is re-checked whenever the user LEAVES a setup route (the only
    // place it can change), when entering a strictly gated page, on every visit
    // to System Health, and on any navigation once the last check is older
    // than this.
    staleAfterMs: 5 * 60 * 1000
  },

  steps: [
    {
      key: 'company',
      title: 'Company Setup',
      icon: MdBusiness,
      enabled: true,
      required: true,
      dependsOn: [],
      routes: ['company-setup'],
      source: { type: 'backend', section: SETUP_SECTION.CompanyInformation },
      selectData: (rows) => (Array.isArray(rows) ? rows[0] : rows) ?? null,
      requiredFields: [
        { label: 'Company name', key: 'name' },
        { label: 'Short code', key: 'code' },
        {
          label: 'Base currency',
          isPresent: (company) =>
            Boolean(company?.baseCurrencyId || company?.baseCurrencyCode)
        },
        { label: 'District', key: 'district' },
        { label: 'Country', key: 'country' }
      ],
      describe: (company) => [
        company?.name && {
          label: 'Company',
          value: company?.code
            ? `${company.name} (${company.code})`
            : company.name
        },
        (company?.district || company?.countryName) && {
          label: 'Location',
          value: [company?.district, company?.countryName]
            .filter(Boolean)
            .join(', ')
        },
        company?.baseCurrencyCode && {
          label: 'Base currency',
          value: company.baseCurrencyCode
        },
        company?.reportingCurrencies?.length > 0 && {
          label: 'Reporting currencies',
          value: company.reportingCurrencies
            .map((currency) => currency?.code)
            .filter(Boolean)
            .join(', ')
        },
        company && {
          label: 'Multi-currency / multi-branch',
          value: `${yesNo(company?.isMultiCurrency)} / ${yesNo(company?.isMultiBranch)}`
        }
      ],
      summary:
        'The company record every other setting builds on: identity, location and currencies.',
      instructions: [
        'Enter the company name and short code.',
        'Fill in the district and select the country.',
        'Choose the base currency. It is added as the first reporting currency; add any other reporting currencies with their initial rates.',
        'Upload the logo and favicon, then save.'
      ],
      note: 'The base currency is locked once transactions exist.'
    },
    {
      key: 'gl-settings',
      title: 'GL Settings',
      icon: MdTune,
      enabled: true,
      required: true,
      dependsOn: ['company'],
      routes: ['general-ledger-settings'],
      source: { type: 'backend', section: SETUP_SECTION.GlSettings },
      // A `check`, not `requiredFields`: a length of 3 IS set, so "Missing:"
      // would be the wrong message.
      check: (settings) => {
        const length = Number(settings?.parentLength);
        if (length >= MIN_PARENT_GL_LENGTH) return [];
        return [
          length > 0
            ? `Parent GL length is ${length}; it must be at least ${MIN_PARENT_GL_LENGTH}.`
            : 'Parent GL length is not set.'
        ];
      },
      describe: (settings) => [
        settings && {
          label: 'Parent GL length',
          value: settings?.parentLength || 'Not set'
        },
        settings?.accountComboFormatName && {
          label: 'Account combo format',
          value: settings.accountComboFormatName
        },
        settings?.coaViewName && {
          label: 'COA view',
          value: settings.coaViewName
        },
        settings && { label: 'GL approval', value: yesNo(settings?.glApprove) }
      ],
      summary:
        'How GL codes are structured. The parent GL length decides how every parent GL code is validated.',
      instructions: [
        `Set Parent Length — the number of digits in a parent GL code (5 for codes like 12000). It must be at least ${MIN_PARENT_GL_LENGTH}.`,
        'Choose the Account Combo Format and the COA View.',
        'Turn on GL Approval if new GLs must be approved before use, then save.'
      ],
      note: 'Parent GL stays blocked until this is complete.'
    },
    {
      key: 'voucher-number-format',
      title: 'Voucher Number Format',
      icon: MdFormatListNumbered,
      enabled: true,
      required: true,
      dependsOn: ['gl-settings'],
      routes: ['voucher-number-format'],
      source: { type: 'backend', section: SETUP_SECTION.VoucherNumberFormat },
      describe: (format) => [
        format?.preview && { label: 'Preview', value: format.preview },
        format?.voucherNumberFormat?.length > 0 && {
          label: 'Segments',
          value: [...format.voucherNumberFormat]
            .filter((segment) => segment?.isActive)
            .sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0))
            .map((segment) => humanize(segment?.name))
            .join(' → ')
        },
        format?.length > 0 && { label: 'Total length', value: format.length }
      ],
      summary: 'The pattern every voucher number is generated from.',
      instructions: [
        'Pick the segments to include (Sequence Number, Date Format, Voucher Type, Branch Code) and their order.',
        'Set each segment’s length and check the preview.',
        'Save.'
      ],
      note: 'The format is locked once vouchers have been numbered with it.'
    },
    {
      key: 'voucher-posting-mode',
      title: 'Voucher Posting Mode',
      icon: MdFactCheck,
      enabled: true,
      required: true,
      dependsOn: ['voucher-number-format'],
      routes: ['voucher-posting-mode'],
      source: { type: 'backend', section: SETUP_SECTION.VoucherPostingMode },
      describe: (mode, section) => [
        mode?.name && { label: 'Mode', value: mode.name },
        mode?.code && {
          label: 'Meaning',
          value: section?.options?.find((option) => option?.code === mode.code)
            ?.message
        }
      ],
      summary: 'Who posts an approved voucher to the ledger.',
      instructions: [
        'Choose Posting by checker (the checker posts after approving) or Posting by maker (the maker posts once the checker approves).',
        'Save.'
      ]
    },
    {
      key: 'amount-separator',
      title: 'Amount Separator',
      icon: MdNumbers,
      enabled: true,
      required: true,
      dependsOn: ['voucher-posting-mode'],
      routes: ['amount-separator'],
      source: { type: 'backend', section: SETUP_SECTION.AmountSeparator },
      describe: (separator) => [
        separator?.name && { label: 'Separator', value: separator.name },
        separator?.code && {
          label: 'Example',
          value: amountExample(separator.code)
        }
      ],
      summary: 'How amounts are grouped on screen and in reports.',
      instructions: [
        'Choose Western (1,234,567.89) or Indian (12,34,567.89) grouping, then save.'
      ]
    },
    {
      key: 'parent-gl',
      title: 'Parent GL',
      icon: MdAccountTree,
      enabled: true,
      required: true,
      dependsOn: ['amount-separator'],
      // Blocking: every parent GL code is validated against GL Settings'
      // parent length, so codes created before it is set come out wrong.
      strictDependsOn: ['gl-settings'],
      strictReason:
        'Every parent GL code is validated against the Parent Length from GL Settings.',
      routes: ['parent-gl-config'],
      // Not covered by CommonSetup - see the backend gaps note in
      // .claude/memory/system-setup-status.md.
      source: {
        type: 'probe',
        endpoint: API.GetAllChartOfParentAccount,
        params: FIRST_RECORD,
        countLabel: 'Parent GLs',
        emptyMessage: 'No parent GL has been created yet.'
      },
      summary:
        'The parent (header) accounts of the chart of accounts. Every code must match the Parent Length from GL Settings.',
      instructions: [
        'Complete GL Settings first - this page stays blocked until then.',
        'Create or upload the parent GL hierarchy for each account type.',
        'Use codes of exactly the Parent Length set in GL Settings.'
      ],
      note: 'Chart of Account stays blocked until this is complete.'
    },
    {
      key: 'chart-of-account',
      title: 'Chart of Account',
      icon: MdListAlt,
      enabled: true,
      required: true,
      dependsOn: [],
      // Blocking: an account cannot exist without the parent GL it sits under.
      strictDependsOn: ['parent-gl'],
      strictReason: 'Every general ledger account sits under a parent GL.',
      routes: ['general-ledger-config'],
      source: {
        type: 'probe',
        endpoint: API.GetAllChartOfAccount,
        params: FIRST_RECORD,
        countLabel: 'General ledger accounts',
        emptyMessage: 'No general ledger account has been created yet.'
      },
      summary: 'The posting GL accounts vouchers are booked against.',
      instructions: [
        'Complete Parent GL first - this page stays blocked until then.',
        'Create or upload the general ledger accounts, each under its parent GL.'
      ]
    },
    {
      key: 'fiscal-year',
      title: 'Fiscal Year',
      icon: MdCalendarMonth,
      enabled: true,
      required: true,
      // Only steps 1-7 form the ordered chain; a fiscal year needs nothing but
      // the company. Add 'chart-of-account' here to put it at the end of it.
      dependsOn: ['company'],
      routes: ['fiscal-year'],
      source: {
        type: 'probe',
        endpoint: API.GetAllFiscalYear,
        // An inactive fiscal year cannot take a voucher.
        params: { ...FIRST_RECORD, IsEffective: true },
        countLabel: 'Active fiscal years',
        emptyMessage: 'No active fiscal year exists.'
      },
      summary: 'The accounting year vouchers are dated into.',
      instructions: [
        'Add a fiscal year with its name, start date and end date (at most one year apart).',
        'Make sure it is active.'
      ]
    },
    {
      key: 'voucher-category',
      title: 'Voucher Category',
      icon: MdCategory,
      enabled: true,
      required: true,
      // Voucher numbering is kept per fiscal year (the Voucher Type page lists
      // each category's financial years), so a category needs one first.
      dependsOn: ['fiscal-year'],
      routes: ['voucher-category'],
      source: {
        type: 'probe',
        endpoint: API.get_all_voucher_category__api,
        params: FIRST_RECORD,
        countLabel: 'Voucher categories',
        emptyMessage: 'No voucher category has been created yet.'
      },
      summary:
        'The voucher types (Journal, Bank, Cash, …) and their numbering ranges. Shown as "Voucher Type" on its page.',
      instructions: [
        'Add each voucher category with its code, name and type.',
        'Set its From / To number range.'
      ]
    },

    // ── Reported by the backend, not part of the transaction chain ──────
    // CommonSetup flags these three as required, but they are not on the
    // agreed list. Set `enabled: true` to show them (they stay informational
    // until `required` is also true).
    {
      key: 'dimensions',
      title: 'Company Dimensions',
      icon: MdLayers,
      enabled: false,
      required: false,
      dependsOn: ['company'],
      routes: ['dimension-setup'],
      source: { type: 'backend', section: SETUP_SECTION.CompanyDimensions },
      summary: 'The analysis dimensions (SBU, branch, zone, …) and their hierarchy.',
      instructions: ['Define each dimension and its parent dimension.']
    },
    {
      key: 'dimension-items',
      title: 'Dimension Items',
      icon: MdLabel,
      enabled: false,
      required: false,
      dependsOn: ['dimensions'],
      routes: ['dimension-item-setup'],
      source: {
        type: 'backend',
        section: SETUP_SECTION.CompanyDimensionItems
      },
      summary: 'The values each dimension can take.',
      instructions: ['Add the items for every dimension.']
    },
    {
      key: 'dimension-item-mapping',
      title: 'Dimension Item Mapping',
      icon: MdDeviceHub,
      enabled: false,
      required: false,
      dependsOn: ['dimension-items'],
      routes: ['dimension-item-mapping'],
      source: {
        type: 'backend',
        section: SETUP_SECTION.CompanyDimensionItemsMapping
      },
      summary: 'Which child items sit under which parent item.',
      instructions: ['Map each dimension item to its parent item.']
    }
  ]
};
