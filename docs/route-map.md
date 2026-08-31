# Module Route Map

All application routes by module, with suggested menu names.

> **Last checked against the source: 2026-08-31** (commit `beea4d041`)  
> Regenerate after adding or removing routes - see [Keeping this current](#keeping-this-current) at the end.

> Every module mounts at `path: ''` in `src/App.jsx`, so **all URLs are top-level** — there is no per-module prefix. Module grouping is a code-organisation convention only; nothing in the URL identifies the module.

| Metric | Count |
|---|---:|
| Routes total | 225 |
| Menu candidates | 185 |
| Child screens | 40 |
| Modules | 6 |

## Contents

- [Accounting](#accounting) — 110 routes
- [Admin Panel](#admin-panel) — 57 routes
- [Asset Management](#asset-management) — 12 routes
- [Purchase Inventory](#purchase-inventory) — 28 routes
- [Requisition](#requisition) — 9 routes
- [Security](#security) — 9 routes

**Child screens** are `/create`, `/update`, `/details`, `/preview`, `/modify` and `:id` routes. They are reached from a list and normally should NOT get their own menu entry — without a selected row they have no working URL.

---

## Accounting

110 routes · 96 menu candidates · 14 child screens

### Menu candidates

| Route path | Suggested menu name | Component |
|---|---|---|
| `/audit-status` | Audit Status | `AuditStatus` |
| `/generic-entry` | Generic Entry | `GenericEntry` |
| `/generic-function` | Generic Function | `GenericFunction` |
| `/acc-transaction-logs` | Acc Transaction Logs | `AccTransactionLogs` |
| `/company-setup` | Company Setup | `CompanySetup` |
| `/general-ledger-settings` | General Ledger Settings | `GLSettings` |
| `/amount-separator` | Amount Separator | `AmountSeparator` |
| `/center-setup` | Center Setup | `OtherConfig` |
| `/dimension-setup` | Dimension Setup | `DimensionSetup` |
| `/dimension-item-setup` | Dimension Item Setup | `DimensionItemSetup` |
| `/dimension-item-mapping` | Dimension Item Mapping | `DimensionItemMapping` |
| `/party-type-setup` | Party Type Setup | `PartyTypeSetup` |
| `/partner-group` | Partner Group | `PartnerGroup` |
| `/private-general-ledger` | Private General Ledger | `SubsidiaryGL` |
| `/budget-report` | Budget Report | `BudgetReport` |
| `/budget-head-wise-amount` | Budget Head Wise Amount | `BudgetHeadWiseAmount` |
| `/budget-head-gl-mappings` | Budget Head GL Mappings | `BudgetHeadGlMappings` |
| `/budget-head-list` | Budget Head List | `BudgetHeadList` |
| `/fiscal-year` | Fiscal Year | `FiscalYearSetup` |
| `/weekend` | Weekend | `Weekend` |
| `/holiday` | Holiday | `HolidaySetup` |
| `/branch-setup` | Branch Setup | `BranchSetup` |
| `/currency-setup` | Currency Setup | `CurrencySetup` |
| `/currency-rate` | Currency Rate | `CurrencyRate` |
| `/sbu` | SBU | `BusinessCenter` |
| `/airport-setup` | Airport Setup | `AirportSetup` |
| `/pos-setup` | POS Setup | `POSsetup` |
| `/financial-center` | Financial Center | `FinancialCenter` |
| `/service-line` | Service Line | `ProfitCenter` |
| `/department` | Department | `Department` |
| `/policy` | Policy | `PolicySetup` |
| `/branch-wise-gl-code-mapping` | Branch Wise GL Code Mapping | `BranchGLCodeMap` |
| `/cash-flow-caption` | Cash Flow Caption | `CashFlowStatement` |
| `/user-branch` | User Branch | `UserBranch` |
| `/data-upload` | Data Upload | `DataUpload` |
| `/cfs-coa-map` | CFS COA Map | `CFScoaMap` |
| `/posting-key` | Posting Key | `PostingKey` |
| `/gl-indicator` | GL Indicator | `GLindicator` |
| `/account-category` | Account Category | `AccountCategory` |
| `/voucher-category` | Voucher Category | `VoucherCategory` |
| `/group-wise-customer-code-range` | Group Wise Customer Code Range | `GroupWiseCustomerCodeRange` |
| `/group-wise-supplier-code-range` | Group Wise Supplier Code Range | `GroupWiseSupplierCodeRange` |
| `/periods` | Periods | `CreateOrUpdatePeriod` |
| `/consumer-user-map` | Consumer User Map | `ConsumerUserMap` |
| `/operation` | Operation | `Operation` |
| `/voucher-type` | Voucher Type | `VoucherType` |
| `/voucher-type-coa-map` | Voucher Type COA Map | `VoucherTypeParticularMapCreate` |
| `/integrated-data-list` | Integrated Data List | `IntegratedDataList` |
| `/account-code-setup` | Account Code Setup | `AccountCodeSetup` |
| `/batch-voucher` | Batch Voucher | `MultiVoucher365` |
| `/batch-voucher-list` | Batch Voucher List | `Voucher365List` |
| `/voucher-list` | Voucher List | `InvoiceList` |
| `/day-open-close` | Day Open Close | `DayOpenClose` |
| `/fiscal-year-closing` | Fiscal Year Closing | `FiscalYearClosing` |
| `/fiscal-year-reopen` | Fiscal Year Reopen | `FiscalYearReopen` |
| `/financial-report-caption` | Financial Report Caption | `FinancialReportCaption` |
| `/general-ledger-report` | General Ledger Report | `LedgerReportGeneral` |
| `/report-builder` | Report Builder | `ReportBuilder` |
| `/cash-flow-report` | Cash Flow Report | `CashFlowReport` |
| `/transaction-report` | Transaction Report | `TransactionReport` |
| `/ledger-report` | Ledger Report | `LedgerReport` |
| `/ledger-report-summary` | Ledger Report Summary | `LedgerReportSummary` |
| `/trail-balance-report` | Trail Balance Report | `TrialBalanceReport` |
| `/financial-report` | Financial Report | `FinancialReport` |
| `/income-statement` | Income Statement | `IncomeStatement` |
| `/balance-sheet` | Balance Sheet | `BalanceSheet` |
| `/supplier-wise-balance` | Supplier Wise Balance | `SupplierWiseBalance` |
| `/supplier-wise-summary-report` | Supplier Wise Summary Report | `SupplierWiseSummaryReport` |
| `/customer-wise-balance` | Customer Wise Balance | `CustomerWiseBalance` |
| `/customer-wise-summary-report` | Customer Wise Summary Report | `CustomerWiseSummaryReport` |
| `/employee-wise-balance` | Employee Wise Balance | `EmployeeWiseBalance` |
| `/employee-wise-summary-report` | Employee Wise Summary Report | `EmployeeWiseSummaryReport` |
| `/payment-receipt-report` | Payment Receipt Report | `PaymentReceiptReport` |
| `/parent-gl-config` | Parent GL Config | `ParentGL` |
| `/voucher-type-wise-gl-mapping` | Voucher Type Wise GL Mapping | `VoucherTypeWiseGLMapping` |
| `/lock-date` | Lock Date | `LockDate` |
| `/general-ledger-config` | General Ledger Config | `SubsidiaryGL` |
| `/chart-of-account` | Chart Of Account | `ChartOfAccounting` |
| `/supplier-master` | Supplier Master | `Supplier` |
| `/supplier-recon-gl-config` | Supplier Recon GL Config | `SupplierReconGLconfig` |
| `/supplier-ledger` | Supplier Ledger | `SupplierLedgerReport` |
| `/customer-master` | Customer Master | `Customer` |
| `/customer-recon-gl-config` | Customer Recon GL Config | `CustomerReconGLconfig` |
| `/customer-ledger` | Customer Ledger | `CustomerLedgerReport` |
| `/employee-master` | Employee Master | `Employee` |
| `/employee-recon-gl-config` | Employee Recon GL Config | `EmployeeReconGLconfig` |
| `/cheque-bank-info` | Cheque Bank Info | `BankList` |
| `/cheque-bank-branch` | Cheque Bank Branch | `BankBranchList` |
| `/cheque-bank-acc` | Cheque Bank Acc | `BankAccountList` |
| `/cheque-queue` | Cheque Queue | `ChequeQueue` |
| `/bank-ledger` | Bank Ledger | `BankLedgerReport` |
| `/bank-account-wise-summary-report` | Bank Account Wise Summary Report | `AccountWiseSummaryReport` |
| `/gateway-bank-account-map` | Gateway Bank Account Map | `GatewayBankAccountMap` |
| `/payment-gateway` | Payment Gateway | `PaymentGateway` |
| `/center-configuration-setup` | Center Configuration Setup | `CenterConfigurationSetup` |
| `/voucher-operation-map` | Voucher Operation Map | `VoucherOperationMap` |

### Child screens

| Route path | Suggested menu name | Component |
|---|---|---|
| `/dimension-item-mapping/modify` | Dimension Item Mapping → Modify | `DimensionItemMappingModify` |
| `/budget-head-wise-amount/create` | Budget Head Wise Amount → Create | `BudgetHeadWiseAmountCreate` |
| `/budget-head-gl-mappings/create` | Budget Head GL Mappings → Create | `BudgetHeadGLMappingCreate` |
| `/budget-head-gl-mappings/create/:budgetHeadId` | Budget Head GL Mappings → Create | `BudgetHeadGLMappingCreate` |
| `/currency-rate/set-up` | Currency Rate → Set Up | `CreateOrUpdateCurrencyRate` |
| `/user-branch/mapping` | User Branch → Mapping | `UserBranchMap` |
| `/user-branch/:id` | User Branch | `UserBranchMap` |
| `/batch-voucher-list/:id` | Batch Voucher List | `BatchWiseTransactionDetails` |
| `/voucher-list/:id` | Voucher List | `JVentry` |
| `/cheque-bank-branch/create` | Cheque Bank Branch → Create | `BankBranchModify` |
| `/cheque-bank-branch/update` | Cheque Bank Branch → Update | `BankBranchModify` |
| `/cheque-bank-acc/create` | Cheque Bank Acc → Create | `BankAccountModify` |
| `/cheque-bank-acc/update` | Cheque Bank Acc → Update | `BankAccountModify` |
| `/voucher-operation-map/create` | Voucher Operation Map → Create | `VoucherOperationMapCreate` |

## Admin Panel

57 routes · 56 menu candidates · 1 child screens

### Menu candidates

| Route path | Suggested menu name | Component |
|---|---|---|
| `/overview` | Overview | `Overview` |
| `/power-bi` | Power Bi | `PowerBI` |
| `/organization` | Organization | `Organization` |
| `/company` | Company | `Company` |
| `/transaction-logs` | Transaction Logs | `TransactionLogs` |
| `/database-audit-logs` | Database Audit Logs | `DatabaseAuditLogs` |
| `/branch` | Branch | `Branch` |
| `/airlines` | Airlines | `Airlines` |
| `/airports` | Airports | `Airports` |
| `/gateway-channel` | Gateway Channel | `GatewayChannel` |
| `/payment-method` | Payment Method | `PaymentMethod` |
| `/bank-info` | Bank Info | `BankInfo` |
| `/bank-bin-info` | Bank Bin Info | `BankBinInfo` |
| `/country` | Country | `Country` |
| `/city` | City | `City` |
| `/push-notification` | Push Notification | `Notifications` |
| `/push-notification-permission` | Push Notification Permission | `PushNotificationPermission` |
| `/notification-setup` | Notification Setup | `NotificationSetup` |
| `/email-template` | Email Template | `EmailTemplate` |
| `/promotional-notification` | Promotional Notification | `PromotionalNotification` |
| `/sms-template` | SMS Template | `SMSTemplate` |
| `/hero-banner` | Hero Banner | `HeroBanner` |
| `/supplier-type` | Supplier Type | `SupplierType` |
| `/b2c-service` | B2C Service | `B2CService` |
| `/hot-deals` | Hot Deals | `HotDeals` |
| `/Advertisement` | Advertisement | `Advertisement` |
| `/special-offers` | Special Offers | `SpecialOffer` |
| `/holiday-packages` | Holiday Packages | `HolidayPackages` |
| `/common-supplier` | Common Supplier | `CommonSupplier` |
| `/blogs` | Blogs | `Blogs` |
| `/slug-setup` | Slug Setup | `SlugSetup` |
| `/title-summary` | Title Summary | `TitleSummary` |
| `/payment-received` | Payment Received | `PaymentReceived` |
| `/payment-summary-report` | Payment Summary Report | `PaymentSummaryReport` |
| `/payment-transaction` | Payment Transaction | `PaymentTransaction` |
| `/payment-received-all` | Payment Received All | `PaymentReceivedAll` |
| `/general-configuration` | General Configuration | `GeneralConfiguration` |
| `/emi-configuration` | EMI Configuration | `EmiConfigurationPage` |
| `/to-be-refund-list` | To Be Refund List | `ToBeRefund` |
| `/manual-refund` | Manual Refund | `ManualRefund` |
| `/promotional-banner` | Promotional Banner | `PromotionalBanner` |
| `/banner` | Banner | `Banner` |
| `/refund-details` | Refund Details | `RefundDetails` |
| `/json-to-xml-conversion` | JSON To XML Conversion | `JSONToXMLConversion` |
| `/payment-gateway-request-log` | Payment Gateway Request Log | `PaymentGatewayRequestLog` |
| `/flight-setup` | Flight Setup | `FlightSetup` |
| `/baggage-setup` | Baggage Setup | `BaggageSetup` |
| `/monthly-price` | Monthly Price | `MonthlyPrice` |
| `/real-time-fare-setup` | Real Time Fare Setup | `RealTimeFareSetup` |
| `/weather-setup` | Weather Setup | `WeatherSetup` |
| `/flight-information` | Flight Information | `FlightInformation` |
| `/point-of-contact` | Point Of Contact | `PointOfContact` |
| `/voucher-posting-mode` | Voucher Posting Mode | `VoucherPostingMode` |
| `/voucher-number-format` | Voucher Number Format | `VoucherNumberFormat` |
| `/b2c-user-list` | B2C User List | `B2CUserList` |
| `/` | Dashboard / Home | `B2CUserList` |

### Child screens

| Route path | Suggested menu name | Component |
|---|---|---|
| `/:id` | Dashboard / Home | `B2CUserHistory` |

## Asset Management

12 routes · 5 menu candidates · 7 child screens

### Menu candidates

| Route path | Suggested menu name | Component |
|---|---|---|
| `/asset-group` | Asset Group | `AssetGroupList` |
| `/asset-depreciation-rules` | Asset Depreciation Rules | `AssetDepreciationRulesList` |
| `/asset-registration` | Asset Registration | `AssetRegistration` |
| `/depreciation-amortization` | Depreciation Amortization | `DepreciationAmortizationScheduler` |
| `/asset-details-report` | Asset Details Report | `AssetDetailsReport` |

### Child screens

| Route path | Suggested menu name | Component |
|---|---|---|
| `/asset-group/create` | Asset Group → Create | `AssetGroupCreate` |
| `/asset-depreciation-rules/create` | Asset Depreciation Rules → Create | `DepreciationRuleCreateOrModify` |
| `/asset-depreciation-rules/details` | Asset Depreciation Rules → Details | `DepreciationRuleDetails` |
| `/asset-registration/create` | Asset Registration → Create | `AssetRegistrationCreate` |
| `/asset-registration/details` | Asset Registration → Details | `AssetRegistrationDetails` |
| `/asset-registration/update` | Asset Registration → Update | `AssetRegistrationUpdate` |
| `/asset-registration/other-cost` | Asset Registration → Other Cost | `AssetRegistrationOtherCost` |

## Purchase Inventory

28 routes · 13 menu candidates · 15 child screens

### Menu candidates

| Route path | Suggested menu name | Component |
|---|---|---|
| `/purchase-order-setup` | Purchase Order Setup | `PurchaseOrderSetup` |
| `/product-category-setup` | Product Category Setup | `ProductCategorySetup` |
| `/product-setup` | Product Setup | `NewProduct` |
| `/wirehouse-setup` | Wirehouse Setup | `WarehouseList` |
| `/unit-of-measurement` | Unit Of Measurement | `UomList` |
| `/warehouse-location` | Warehouse Location | `WarehouseLocationList` |
| `/stock-wise-value-summary` | Stock Wise Value Summary | `StockSummaryReport` |
| `/purchase-order-summary` | Purchase Order Summary | `PurchaseOrderSummaryReport` |
| `/po-vs-grn` | PO Vs GRN | `PoVsGrnReport` |
| `/stock-requisition` | Stock Requisition | `StockRequisitionList` |
| `/grn` | GRN | `GrnList` |
| `/stock-issue` | Stock Issue | `StockIssueList` |
| `/stock-adjustment` | Stock Adjustment | `StockAdjustmentList` |

### Child screens

| Route path | Suggested menu name | Component |
|---|---|---|
| `/purchase-order-setup/create` | Purchase Order Setup → Create | `PurchaseOrderCreateOrModify` |
| `/purchase-order-setup/update` | Purchase Order Setup → Update | `PurchaseOrderCreateOrModify` |
| `/purchase-order-setup/details` | Purchase Order Setup → Details | `PurchaseOrderDetails` |
| `/wirehouse-setup/create` | Wirehouse Setup → Create | `WarehouseCreateOrModify` |
| `/wirehouse-setup/update` | Wirehouse Setup → Update | `WarehouseCreateOrModify` |
| `/warehouse-location/create` | Warehouse Location → Create | `WarehouseLocationCreateOrModify` |
| `/warehouse-location/update` | Warehouse Location → Update | `WarehouseLocationCreateOrModify` |
| `/stock-requisition/create` | Stock Requisition → Create | `StockRequisitionCreateOrModify` |
| `/stock-requisition/update` | Stock Requisition → Update | `StockRequisitionCreateOrModify` |
| `/grn/create` | GRN → Create | `GrnCreateOrModify` |
| `/grn/update` | GRN → Update | `GrnCreateOrModify` |
| `/stock-issue/create` | Stock Issue → Create | `StockIssueCreateOrModify` |
| `/stock-issue/update` | Stock Issue → Update | `StockIssueCreateOrModify` |
| `/stock-adjustment/create` | Stock Adjustment → Create | `StockAdjustmentCreateOrModify` |
| `/stock-adjustment/update` | Stock Adjustment → Update | `StockAdjustmentCreateOrModify` |

## Requisition

9 routes · 6 menu candidates · 3 child screens

### Menu candidates

| Route path | Suggested menu name | Component |
|---|---|---|
| `/requisition` | Requisition | `RequisitionDashboard` |
| `/requisition-creation` | Requisition Creation | `RequisitionCreation` |
| `/requisition/approval` | Requisition → Approval | `RequisitionApproval` |
| `/requisition-reports` | Requisition Reports | `RequisitionReports` |
| `/notify-approver-config` | Notify Approver Config | `Configuration` |
| `/requisition-department-info` | Requisition Department Info | `DepartmentInfo` |

### Child screens

| Route path | Suggested menu name | Component |
|---|---|---|
| `/requisition-creation/:id` | Requisition Creation | `RequisitionCreation` |
| `/requisition/approval/:id` | Requisition → Approval | `RequisitionApproval` |
| `/requisition/view/:id` | Requisition → View | `RequisitionView` |

## Security

9 routes · 9 menu candidates · 0 child screens

### Menu candidates

| Route path | Suggested menu name | Component |
|---|---|---|
| `/roles` | Roles | `Roles` |
| `/module` | Module | `Modules` |
| `/submodule` | Submodule | `Submodule` |
| `/users` | Users | `Users` |
| `/user-profile` | User Profile | `UserProfile` |
| `/menu` | Menu | `Menus` |
| `/menu-action` | Menu Action | `MenuActionPage` |
| `/menu-action-permission` | Menu Action Permission | `MenuActionPermissionPage` |
| `/api-consumer` | API Consumer | `APIConsumer` |

---

## Notes

- **Path constants:** Accounting and Requisition define ~40 paths as imported constants (`src/accounting/utilities/pathName.js`, `src/requisition/utils/routePathName.js`) rather than string literals. A grep for `path: '...'` misses all of them.
- **`/b2c-user-list`** is the only absolute path in any module route file (all others are relative) and the only one using nested `children`.
- **`/wirehouse-setup`** is spelled *wirehouse* while its component is `WarehouseList` and its sibling route is `/warehouse-location` — likely a typo, but it is the live URL.
- Menu names are derived from the path with acronyms preserved (GL, POS, SBU, CFS, COA, PO, GRN, UOM, EMI, B2C, SMS, API). They are not cross-referenced against `breadcrumbText.js`.

## Keeping this current

This file is generated from the route files themselves, not maintained by hand:

| Module | Route source |
|---|---|
| Accounting | `src/accounting/AccountingRoutes.jsx` |
| Admin Panel | `src/adminPanel/AdminPanelRoutes.jsx` |
| Asset Management | `src/assetManagement/AssetManagementRoutes.jsx` |
| Purchase Inventory | `src/purchaseInventory/PurchaseInventoryRoutes.jsx` |
| Requisition | `src/requisition/RequisitionRoutes.jsx` |
| Security | `src/security/SecurityRoutes.jsx` |

**A plain grep for `path: '...'` will under-count.** Accounting and Requisition declare roughly 40 paths as imported constants (`src/accounting/utilities/pathName.js`, `src/requisition/utils/routePathName.js`), some built with template strings, so those have to be resolved before the list is complete.

When routes change, update the **Last checked** line at the top along with the table rows, so the next reader can tell at a glance whether this reflects the current code.
