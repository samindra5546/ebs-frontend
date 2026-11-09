# Dropdown virtualisation — inventory and known issues

> **FIXED 2026-09-30 (merge + three bugs).** The four hand-copied
> `VirtualizedReactSelectMenu`s are replaced by ONE shared react-select
> `MenuList`: `src/common/components/CustomInputComponents/VirtualizedMenuList.jsx`,
> used by `AccReactSelectInputController`, `ReactSelectInput` and
> `ReactSelectAllInputController`.
>
> **2026-09-30 (later):** the accounting `FormController/ReactSelectInputController`
> was deleted. It was a renamed duplicate of `AccReactSelectInputController`
> with two real users, both moved over: `CommonFilterFields`' `type: 'status'`
> branch and `VoucherType.jsx` (which now builds its modal and its search panel
> from one field array). Not to be confused with the still-live
> `common/components/FormComponents/ReactSelectInputController`, used across
> adminPanel.

## How it behaves now

- **<= 100 options (`VIRTUALIZE_ABOVE`): full list**, rendered by react-select's
  own `MenuList` (height capped at 200px, same thin-scrollbar class). Every
  option is in the DOM — Ctrl+F, screen readers, Playwright/Selenium and native
  keyboard scrolling all work. This is most dropdowns.
- **> 100 options: virtualised** (react-window, 35px rows, 200px window).
- **Opening lands on the selected option**, and **arrow keys scroll the list to
  follow the highlight** (incl. a held-down key: a next-frame re-check corrects
  batched scrolls). Hover never jumps the list; a half-cut bottom row is nudged
  into view once.
- **Per-field override:** `virtualize: 'auto' | true | false` on the field
  config / controller (default `'auto'`). react-select keeps unknown props on
  `selectProps`, which is how the MenuList reads it. The controllers and
  `CommonFilterFields`' searchable branch pass it explicitly.
- Grouped options always get the full list (a `<Group>` has variable height).

## The bugs that were fixed (all reproduced in a browser first)

1. **Reopen didn't scroll to the selection** — `AccReactSelectInputController`'s
   copy did `const { value } = getValue()`; `getValue()` returns an ARRAY.
   Now read from react-select's own rendered options (`child.props.isSelected`).
2. **Arrow keys walked the highlight out of view** — every copy. react-select
   scrolls via the option's DOM node, which a virtual list never mounts. The
   MenuList now owns scrolling (`scrollToItem`), reading the live DOM
   `scrollTop`; `innerRef` is deliberately NOT attached in virtual mode, or
   react-select's own post-update scroll would fight it.
3. **react-select opened on the FIRST option, not the selected one** — all three
   single-value controllers rebuilt the value as a new object (`{valueKey,
   labelKey}`, or `{id, name}` with hardcoded keys). react-select finds the
   selected option **by reference** when opening, so it never matched. They now
   return the option object from `options` itself. Side effect (a fix): with a
   non-`id` `valueKey` (e.g. `CommonFilterFields`' status select, `valueKey="code"`)
   the selected row is now actually marked selected.

## Blast radius of the change (analysed before merging)

- Render-only: `onChange` / emitted values are untouched, so no payload can change.
- `searchableDropdown` users now get the thin scrollbar the other copies already
  had (`.select__menu__list` in `_reset.scss`); the other copies' menus are 2px
  shorter (the old `+2`). Row wrapper `<li>` -> `<div>` (nothing styled it).
- Empty/loading state "No options available": same markup, but the colour moved
  from Bootstrap `text-light` (#f8f9fa — 1.05:1 on the white light-mode menu,
  effectively invisible) to the themed `var(--text-muted)` (~4:1 light,
  ~6.6:1 dark). The five other "No options available" strings in the codebase
  are native `<option disabled>`s, browser-styled, and never had the problem.
- `OverlayContainer`'s key guard only checks `.select__menu` exists — unaffected.
- `CheckBoxGroup` (`type: 'checkboxGroup'`) also uses react-window but is NOT a
  react-select menu and was not touched.

## Which component does what

| | Component | Reached via |
|---|---|---|
| Shared MenuList | `AccReactSelectInputController` | `CommonInputFields` `type: 'searchableDropdown'`, `CommonFilterFields` `isSearchable: true` and `type: 'status'`, direct use |
| Shared MenuList | `ReactSelectInput` (common/CustomInputComponents) | direct use (incl. the Odoo navbar submodule picker) |
| Shared MenuList | `ReactSelectAllInputController` (common/FormComponents) | no current call sites |
| Virtualised, separate | `CheckBoxGroup` | `CommonInputFields` `type: 'checkboxGroup'` |
| Full list | `AccCreatableSelectInputController` | `type: 'creatableSearchableDropdown'` |
| Full list | `CustomMultiSelect` (react-multi-select-component) | `type: 'searchableMultiselectDropdown'` |
| Full list | `AccCustomMultiselectController` | `type: 'accCustomSearchableMultiselectDropdown'` |
| Full list | plain `react-select` | imported directly in the page |

## Call sites (inventory as of 2026-09-30; "V" = uses the shared MenuList)

> Paths below are as of that date. Since deleted (2026-11-05, see
> [[report-filter-revamp]]): `LedgerReportGeneral/Forms.jsx` (now
> `LedgerFilterForm.jsx`) and `FinancialReport/CreateFinancialReport.jsx` (now
> `BalanceSheetFilter.jsx` / `IncomeStatementFilter.jsx` / `FinancialFilterForm.jsx`).

### V1 searchableDropdown (CommonInputFields) -> AccReactSelectInputController — 115 file(s)

- `src/accounting/components/DynamicDimensions/useCompanyDimensions.js`
- `src/accounting/components/GLmodule/BranchGLMap/BranchWiseGLMap.jsx`
- `src/accounting/components/GLmodule/Helpers365/OverlayContainer.jsx`
- `src/accounting/components/GLmodule/Helpers365/OverlayInput.jsx`
- `src/accounting/components/GLmodule/Helpers365/VoucherAccordionItem.jsx`
- `src/accounting/components/GLmodule/Journals.old.jsx`
- `src/accounting/components/GLmodule/Journals/components/AttachmentsSection.jsx`
- `src/accounting/components/GLmodule/Journals/components/BankChequeSection.jsx`
- `src/accounting/components/GLmodule/Journals/components/CurrencyRateSection.jsx`
- `src/accounting/components/GLmodule/Journals/components/EntryTable/EntryRow.jsx`
- `src/accounting/components/GLmodule/Journals/components/TemplateSelect.jsx`
- `src/accounting/components/GLmodule/Journals/components/VoucherHeaderForm.jsx`
- `src/accounting/components/GLmodule/Journals/config/voucherSections.js`
- `src/accounting/components/GLmodule/Voucher365.jsx`
- `src/accounting/components/budgetManagement/BudgetHeadGLMappingCreate.jsx`
- `src/accounting/components/budgetManagement/budget-head-wise-amount-create.component.jsx`
- `src/accounting/components/centralconfiguration/company-setup/create-or-update-company.component.jsx`
- `src/accounting/components/centralconfiguration/currency/create-or-update-currency.component.jsx`
- `src/accounting/components/centralconfiguration/gl-settings/create-or-update-gl-settings.component.jsx`
- `src/accounting/components/centralconfiguration/periods/createOrUpdatePeriod.jsx`
- `src/accounting/components/centralconfiguration/policy/create-or-update-policy.component.jsx`
- `src/accounting/components/report-configurations/CreateOrUpdateFinancialReportCaption.jsx`
- `src/accounting/components/reports/BudgetReport.jsx`
- `src/accounting/components/reports/ReportBuilder.jsx`
- `src/accounting/components/reports/ReportBuilderTableColForm.jsx`
- `src/accounting/components/reports/TransactionFilter/InvoiceListFilters.jsx`
- `src/accounting/components/reports/TransactionFilter/TransactionReportFilter.jsx`
- `src/accounting/dashboard/components/DashboardFilters.jsx`
- `src/accounting/pages/DimensionItems/DimensionItemSetup.jsx`
- `src/accounting/pages/DimensionItems/dimensionItem.constants.js`
- `src/accounting/pages/Employee/EmployeeReconGLconfig.jsx`
- `src/accounting/pages/FeederLedger/FeederReconGLconfig.jsx`
- `src/accounting/pages/FeederLedger/feederConfig.js`
- `src/accounting/pages/GLmodule/LockDate.jsx`
- `src/accounting/pages/GLmodule/Voucher365List.jsx`
- `src/accounting/pages/GLmodule/VoucherAccessControl/RoleWiseAccess.jsx`
- `src/accounting/pages/GLmodule/VoucherAccessControl/UserWiseAccess.jsx`
- `src/accounting/pages/GLmodule/VoucherAccessControl/VoucherTypeWiseAccess.jsx`
- `src/accounting/pages/GLmodule/VoucherTypeWiseGLMapping.jsx`
- `src/accounting/pages/accountPayable/Supplier.jsx`
- `src/accounting/pages/accountPayable/SupplierReconGLconfig.jsx`
- `src/accounting/pages/accountReceivable/Customer.jsx`
- `src/accounting/pages/accountReceivable/CustomerReconGLconfig.jsx`
- `src/accounting/pages/audit/AuditStatus.jsx`
- `src/accounting/pages/audit/GenericEntry.jsx`
- `src/accounting/pages/audit/InboxLog.jsx`
- `src/accounting/pages/centralconfiguration/AccountTransactionLogs/DatabaseAuditLogSearch.jsx`
- `src/accounting/pages/centralconfiguration/AmountSeparator.jsx`
- `src/accounting/pages/centralconfiguration/BranchSetup.jsx`
- `src/accounting/pages/centralconfiguration/ConsumerUserMap.jsx`
- `src/accounting/pages/centralconfiguration/CurrencyRate.jsx`
- `src/accounting/pages/centralconfiguration/DataUpload_Socket.jsx`
- `src/accounting/pages/centralconfiguration/HolidaySetup.jsx`
- `src/accounting/pages/centralconfiguration/OtherConfig.jsx`
- `src/accounting/pages/centralconfiguration/PartnerGroup/partnerGroupSetup.constants.js`
- `src/accounting/pages/centralconfiguration/PartyTypeSetup.jsx`
- `src/accounting/pages/centralconfiguration/PolicySetup.jsx`
- `src/accounting/pages/centralconfiguration/PostingKey.jsx`
- `src/accounting/pages/centralconfiguration/centerSetup/AirportSetup.jsx`
- `src/accounting/pages/centralconfiguration/centerSetup/POSsetup.jsx`
- `src/accounting/pages/centralconfiguration/centerSetup/centerConfigurationSetup.jsx`
- `src/accounting/pages/centralconfiguration/userBranchRoleMap/UserBranchRoleMap.jsx`
- `src/accounting/pages/chequeManagement/BankAccountModify.jsx`
- `src/accounting/pages/chequeManagement/BankBranchModify.jsx`
- `src/accounting/pages/chequeManagement/GatewayBankAccountMap.jsx`
- `src/accounting/pages/chequeManagement/PaymentGateway.jsx`
- `src/accounting/pages/ota-integration/Operation.jsx`
- `src/accounting/pages/ota-integration/OperationWiseVoucherType.jsx`
- `src/accounting/pages/ota-integration/VoucherTypeParticularMapCreate.jsx`
- `src/accounting/pages/ota-integration/VoucherTypeWiseOperation.jsx`
- `src/accounting/pages/ota-integration/VoucherWiseGLmap.jsx`
- `src/accounting/pages/report-configurations/FinancialReportCaption.jsx`
- `src/accounting/pages/reports/BalanceSheet.jsx`
- `src/accounting/pages/reports/BankLedgerReport/BankLedgerReport.jsx`
- `src/accounting/pages/reports/CustomerLedgerReport/CustomerLedgerReport.jsx`
- `src/accounting/pages/reports/EmployeeWiseBalance/EmployeeBalanceFilter.jsx`
- `src/accounting/pages/reports/FeederWiseBalance/FeederBalanceFilter.jsx`
- `src/accounting/pages/reports/FilterComponents/ActivityReportFilter.jsx`
- `src/accounting/pages/reports/FilterComponents/GeneralFilters.jsx`
- `src/accounting/pages/reports/FinancialReport/CreateFinancialReport.jsx`
- `src/accounting/pages/reports/FinancialReport/FinancialReport.jsx`
- `src/accounting/pages/reports/IncomeStatement.jsx`
- `src/accounting/pages/reports/LedgerReportGeneral/Forms.jsx`
- `src/accounting/pages/reports/LedgerReportGeneral/GeneralLedgerReportFilter.jsx`
- `src/accounting/pages/reports/LedgerSummaryReport/LedgerReportSummary.jsx`
- `src/accounting/pages/reports/LedgerSummaryReport/LedgerSummaryReportFilter.jsx`
- `src/accounting/pages/reports/SummaryReport/GeneralReportDetails.jsx`
- `src/accounting/pages/reports/SupplierLedgerReport/SupplierLedgerReport.jsx`
- `src/accounting/pages/reports/TransactionReport/TransactionReportFilter_Latest.jsx`
- `src/accounting/pages/reports/TrialBalanceReport/TrialBalanceReportFilter.jsx`
- `src/adminPanel/pages/VoucherNumberFormat.jsx`
- `src/adminPanel/pages/VoucherPostingMode.jsx`
- `src/assetManagement/pages/AssetAllocation/AssetAllocationCreateOrModify.jsx`
- `src/assetManagement/pages/AssetDisposal/AssetDisposalCreate.jsx`
- `src/assetManagement/pages/AssetGroup/AssetGroupCreate.jsx`
- `src/assetManagement/pages/AssetMaintenance/AssetMaintenanceCreateOrModify.jsx`
- `src/assetManagement/pages/AssetRegistration/AssetRegistrationOtherCost.jsx`
- `src/assetManagement/pages/AssetRegistration/utils/assetRegistrationFields.js`
- `src/purchaseInventory/pages/GRN/grnSetup.constants.jsx`
- `src/purchaseInventory/pages/PoVsGrnReport/poVsGrnReport.config.js`
- `src/purchaseInventory/pages/ProductCategory/productCategorySetup.constants.js`
- `src/purchaseInventory/pages/ProductSetup/productSetup.constants.js`
- `src/purchaseInventory/pages/PurchaseOrder/purchaseOrderSetup.constants.jsx`
- `src/purchaseInventory/pages/PurchaseOrderSummaryReport/purchaseOrderSummaryReport.config.js`
- `src/purchaseInventory/pages/StockAdjustment/stockAdjustmentSetup.constants.jsx`
- `src/purchaseInventory/pages/StockIssue/stockIssueSetup.constants.jsx`
- `src/purchaseInventory/pages/StockRquisition/stockRequisitionSetup.constants.jsx`
- `src/purchaseInventory/pages/StockSummaryReport/stockSummaryReport.config.js`
- `src/purchaseInventory/pages/WarehouseSetup/warehouseSetup.constants.js`
- `src/reconciliation/pages/OTAreconciliation/OTAreconciliation.jsx`
- `src/reconciliation/pages/RunHistory/RunHistory.jsx`
- `src/reconciliation/pages/SupplierUploaded/SupplierUploaded.jsx`
- `src/requisition/RequisitionFilter/RequisitionFilter.jsx`
- `src/requisition/components/requisition-creation/RequisitionFormField.jsx`
- `src/requisition/pages/RequisitionCreation.jsx`

### V1 AccReactSelectInputController used directly — 2 file(s)

- `src/accounting/components/centralconfiguration/company-setup/ReportingCurrencyRepeater.jsx`
- `src/accounting/pages/ota-integration/IntegratedDataHelpers/UpdateFormComponents.jsx`

### V1 filter panel isSearchable -> AccReactSelectInputController — 25 file(s)

- `src/accounting/components/centralconfiguration/periods/createOrUpdatePeriod.jsx`
- `src/accounting/pages/FeederLedger/feederConfig.js`
- `src/accounting/pages/accountPayable/Supplier.jsx`
- `src/accounting/pages/accountReceivable/Customer.jsx`
- `src/accounting/pages/audit/AuditStatus.jsx`
- `src/accounting/pages/audit/InboxLog.jsx`
- `src/accounting/pages/centralconfiguration/BranchSetup.jsx`
- `src/accounting/pages/centralconfiguration/ConsumerUserMap.jsx`
- `src/accounting/pages/centralconfiguration/CurrencySetup.jsx`
- `src/accounting/pages/centralconfiguration/PostingKey.jsx`
- `src/accounting/pages/centralconfiguration/centerSetup/AirportSetup.jsx`
- `src/accounting/pages/centralconfiguration/centerSetup/POSsetup.jsx`
- `src/accounting/pages/centralconfiguration/centerSetup/centerConfigurationSetup.jsx`
- `src/accounting/pages/centralconfiguration/userBranchRoleMap/UserBranch.jsx`
- `src/accounting/pages/chequeManagement/BankAccountList.jsx`
- `src/accounting/pages/chequeManagement/BankBranchList.jsx`
- `src/accounting/pages/chequeManagement/ChequeQueue.jsx`
- `src/accounting/pages/ota-integration/VoucherOperationMap.jsx`
- `src/accounting/pages/ota-integration/VoucherType.jsx`
- `src/accounting/pages/report-configurations/FinancialReportCaption.jsx`
- `src/purchaseInventory/pages/PurchaseOrder/PurchaseOrderManagementList.jsx`
- `src/reconciliation/pages/RunHistory/RunHistory.jsx`
- `src/reconciliation/pages/SupplierUploaded/SupplierUploaded.jsx`
- `src/requisition/pages/Configuration.jsx`
- `src/requisition/pages/RequisitionDashboard.jsx`

### V3 ReactSelectInput (common) — 8 file(s)

- `src/common/components/FormComponents/ReactSelectInputController.jsx`
- `src/common/components/NavigationPanels/Header.jsx`
- `src/common/components/NavigationPanels/SideBar.jsx`
- `src/common/components/OdooShell/OdooNavbar.jsx`
- `src/security/pages/Menu/MenuActionModal.jsx`
- `src/security/pages/Menu/Menus.jsx`
- `src/security/pages/MenuAction/MenuActionPage.jsx`
- `src/security/pages/MenuActionPermission/MenuActionPermissionPage.jsx`

### V5 checkboxGroup (CommonInputFields) — 2 file(s)

- `src/accounting/pages/accountPayable/Supplier.jsx`
- `src/accounting/pages/accountReceivable/Customer.jsx`

### F  creatableSearchableDropdown — 5 file(s)

- `src/accounting/components/GLmodule/Journals.old.jsx`
- `src/accounting/components/GLmodule/Journals/components/VoucherHeaderForm.jsx`
- `src/accounting/components/GLmodule/Journals/config/voucherSections.js`
- `src/accounting/pages/accountPayable/Supplier.jsx`
- `src/accounting/pages/accountReceivable/Customer.jsx`

### F  searchableMultiselectDropdown (react-multi-select) — 31 file(s)

- `src/accounting/components/budgetManagement/BudgetHeadGlMappings.jsx`
- `src/accounting/components/budgetManagement/BudgetHeadWiseAmount.jsx`
- `src/accounting/components/budgetManagement/budget-head-wise-amount-create.component.jsx`
- `src/accounting/components/centralconfiguration/policy/create-or-update-policy.component.jsx`
- `src/accounting/components/reports/BudgetReport.jsx`
- `src/accounting/components/reports/TransactionFilter/InvoiceListFilters.jsx`
- `src/accounting/pages/Employee/employeeConfig.js`
- `src/accounting/pages/FeederLedger/feederConfig.js`
- `src/accounting/pages/GLmodule/Voucher365List.jsx`
- `src/accounting/pages/accountPayable/Supplier.jsx`
- `src/accounting/pages/accountReceivable/Customer.jsx`
- `src/accounting/pages/reports/BankLedgerReport/BankLedgerReport.jsx`
- `src/accounting/pages/reports/CustomerLedgerReport/CustomerLedgerReport.jsx`
- `src/accounting/pages/reports/EmployeeWiseBalance/EmployeeBalanceFilter.jsx`
- `src/accounting/pages/reports/FeederWiseBalance/FeederBalanceFilter.jsx`
- `src/accounting/pages/reports/FilterComponents/ActivityReportFilter.jsx`
- `src/accounting/pages/reports/FilterComponents/GeneralFilters.jsx`
- `src/accounting/pages/reports/FinancialReport/CreateFinancialReport.jsx`
- `src/accounting/pages/reports/FinancialReport/FinancialReport.jsx`
- `src/accounting/pages/reports/LedgerReportGeneral/Forms.jsx`
- `src/accounting/pages/reports/LedgerReportGeneral/GeneralLedgerReportFilter.jsx`
- `src/accounting/pages/reports/LedgerSummaryReport/LedgerReportSummary.jsx`
- `src/accounting/pages/reports/LedgerSummaryReport/LedgerSummaryReportFilter.jsx`
- `src/accounting/pages/reports/PaymentReceiptReport/PaymentReceiptReport.jsx`
- `src/accounting/pages/reports/SummaryReport/GeneralReportDetails.jsx`
- `src/accounting/pages/reports/SupplierLedgerReport/SupplierLedgerReport.jsx`
- `src/accounting/pages/reports/TransactionReport/TransactionReportFilter_Latest.jsx`
- `src/accounting/pages/reports/TrialBalanceReport/TrialBalanceReport.jsx`
- `src/accounting/pages/reports/TrialBalanceReport/TrialBalanceReportFilter.jsx`
- `src/assetManagement/pages/AssetDisposal/AssetDisposalCreate.jsx`
- `src/assetManagement/pages/DepreciationAmortization/DepreciationScheduler.config.js`

### F  accCustomSearchableMultiselectDropdown — 6 file(s)

- `src/accounting/pages/Employee/EmployeeReconGLconfig.jsx`
- `src/accounting/pages/FeederLedger/FeederReconGLconfig.jsx`
- `src/accounting/pages/GLmodule/VoucherTypeWiseGLMapping.jsx`
- `src/accounting/pages/accountReceivable/CustomerReconGLconfig.jsx`
- `src/accounting/pages/centralconfiguration/PartyTypeSetup.jsx`
- `src/accounting/pages/reports/FilterComponents/ActivityReportFilter.jsx`

### F  react-select imported directly in the page — 27 file(s)

- `src/accounting/components/centralconfiguration/holidaysetup/create-holiday.component.jsx`
- `src/accounting/components/common/CommonTable.jsx`
- `src/accounting/components/common/DataTable/DataTable.jsx`
- `src/accounting/components/common/DataTable/TableHelpers.jsx`
- `src/accounting/components/common/SearchableDropdown.jsx`
- `src/accounting/components/ota-integration/table/ParticularFormTable.jsx`
- `src/accounting/dashboard/components/ExpenseBreakdown.jsx`
- `src/accounting/dashboard/components/ProfitLossSummary.jsx`
- `src/accounting/dashboard/components/RevenueExpensesTrend.jsx`
- `src/accounting/pages/DimensionItemsMapping/DimensionItemMappingForm.jsx`
- `src/accounting/pages/centralconfiguration/DataUpload.jsx`
- `src/accounting/pages/chequeManagement/ChequeQueueUpdate.jsx`
- `src/accounting/pages/ota-integration/IntegratedDataList.jsx`
- `src/accounting/pages/ota-integration/VoucherType.jsx`
- `src/accounting/pages/reports/TransactionReport/TransactionReportPreview.jsx`
- `src/adminPanel/components/AdminPanel/GeneralConfiguration/RedisCacheClear.jsx`
- `src/adminPanel/components/AdminPanel/PaymentReceivedAll/PaymentEmailConfiguration.jsx`
- `src/adminPanel/pages/PushNotificationPermission.jsx`
- `src/flight/components/BookingAndTicket/AllTickets/AllTickets/Popups/EmailConfigurations.jsx`
- `src/purchaseInventory/pages/ProductSetup/ProductTiles.jsx`
- `src/requisition/components/requisition-approval/RequisitionApproval.jsx`
- `src/requisition/components/requisition-creation/RequisitionFormField.jsx`
- `src/requisition/pages/Configuration.jsx`
- `src/shared/components/MailConfiguration.jsx`
- `src/shared/components/inputs/AppAsyncSelect.jsx`
- `src/shared/hook-form-components/CustomAdvanceSelect.jsx`
- `src/shared/hook-form-components/CustomSelect.jsx`
