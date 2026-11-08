// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useGET from '@accounting/hooks/use-get.hook';

// --- local ---
import { findLedger, LEDGERS } from './ledgerReportConfig';
import LedgerFilterForm from './LedgerFilterForm';

/**
 * The five ledger tabs. Each tab is its own LedgerFilterForm with its own
 * form; `unmountOnExit` means switching tabs starts that ledger fresh.
 *
 * `incoming` (useReportNavigation myFilters, `{}` on a fresh visit) opens on
 * its own ledger's tab, refills it and runs the report. It applies to that
 * tab only and only until the user switches - after which tabs simply start
 * fresh (they used to stay locked after such an arrival).
 */
const GeneralLedgerReportFilter = ({
  setFields = () => null,
  incoming = {},
  resolvedDimensions = {}
}) => {
  const hasIncoming = Object.keys(incoming ?? {}).length > 0;

  const [activeType, setActiveType] = useState(
    () => findLedger(incoming?.filteringAccountType).type
  );
  const [arrival, setArrival] = useState(hasIncoming ? incoming : null);

  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  // Every tab's Voucher Type list, fetched once here.
  const {
    data: documentTypesData,
    isSuccess: documentTypesLoaded,
    isError: documentTypesFailed
  } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypes = useMemo(
    () =>
      documentTypesData?.data?.map((item) => ({
        label: `${item?.name}`,
        value: item?.id
      })) ?? [],
    [documentTypesData]
  );

  const handleSelect = (type) => {
    setActiveType(Number(type));
    setArrival(null);
  };

  return (
    <div className="mt-1">
      <Tabs
        activeKey={activeType}
        onSelect={handleSelect}
        mountOnEnter
        unmountOnExit
        className="mb-3"
        style={{ fontSize: '15px', padding: '0' }}>
        {LEDGERS.map((ledger) => (
          <Tab key={ledger.type} eventKey={ledger.type} title={ledger.title}>
            <LedgerFilterForm
              ledger={ledger}
              incoming={arrival}
              resolvedDimensions={arrival ? resolvedDimensions : null}
              onSubmit={setFields}
              documentTypes={documentTypes}
              documentTypesSettled={documentTypesLoaded || documentTypesFailed}
              dimensionFields={dimensionFields}
              dimensionLoading={dimensionLoading}
            />
          </Tab>
        ))}
        {/* Bank Ledger stays off (it was commented out before the rewrite):
            postingKeyTypes.Bank has no entry in LEDGERS. */}
      </Tabs>
    </div>
  );
};

export default GeneralLedgerReportFilter;
