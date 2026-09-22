// --- third-party packages ---
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import RunBucketTabs from '@reconciliation/components/RunBucketTabs';
import RunSummaryCard from '@reconciliation/components/RunSummaryCard';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * Run Details - route `run-history/:id/details`.
 *
 * `ReconciliationRun/Get/{id}` answers `{ header, lines }`, and the header is
 * the SAME body `ReconciliationRun/Run` returns - same counts, same amount
 * pairs - plus the stored record's own `id`, `status`, `remarks` and
 * timestamps. So this page is the OTA Reconciliation result screen pointed at
 * a past run: `RunSummaryCard` renders the header, `RunBucketTabs` the lines.
 *
 * Rendering it twice, by hand, is what the earlier version of this file did
 * from ASSUMED keys - and it had drifted before the real shape even landed.
 */

/**
 * The header is fetched for its SUMMARY only - `RunBucketTabs` does its own
 * per-bucket, per-page line fetching, so pulling a default page of lines here
 * would be a payload nobody reads. `pageSize: 1` is the smallest honest ask;
 * the endpoint has no way to say "header only".
 */
const HEADER_ONLY_PAGING = 'pageNumber=1&pageSize=1';

const RunDetails = () => {
  const { hasViewPermission } = useAccessPermission();
  const { id } = useParams();

  const { TITLE_TEXT, RUN_DETAILS_TITLE_TEXT } = BREADCRUMB_TEXT.runHistory;

  const { data, isFetching } = useGET(
    `${API.RECONCILIATION_RUN_GET}/${id}?${HEADER_ONLY_PAGING}`,
    null,
    hasViewPermission && Boolean(id)
  );

  /**
   * `data.data.header` is the real shape. The bare `data.data` fallback is
   * kept for the case where this endpoint ever answers the record directly -
   * it costs one `??` and saves a blank page.
   */
  const header = data?.data?.header ?? data?.data ?? null;

  // Resolves `status` to a name, same source the Run History list column uses.
  const { data: runStatusResponse } = useGET(
    API.ENUM_RUN_STATUSES,
    null,
    hasViewPermission,
    { staleTime: Infinity, cacheTime: Infinity }
  );

  const runStatusNames = useMemo(
    () => toEnumNameMap(toEnumOptions(runStatusResponse)),
    [runStatusResponse]
  );

  /**
   * The facts that only a STORED run has - the run POST's own response carries
   * none of them, so they are passed in rather than read off the summary.
   */
  const extraFacts = useMemo(() => {
    if (!header) return [];

    return [
      {
        label: 'Status',
        value:
          header?.statusName ??
          runStatusNames.get(String(header?.status)) ??
          header?.status ??
          'N/A'
      },
      { label: 'Run At', value: dateFormatter(header?.createdDate) || 'N/A' },
      { label: 'Remarks', value: header?.remarks || 'N/A' }
    ];
  }, [header, runStatusNames]);

  /**
   * "USBangla (BS)", matching how the supplier reads everywhere else in this
   * module. Unlike `SupportedSuppliers`, this header DOES populate
   * `supplierName`, so the code alone is only a fallback.
   */
  const supplierLabel = header?.supplierName
    ? `${header.supplierName} (${header?.supplierCode})`
    : (header?.supplierCode ?? '');

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle
          motherMenu={TITLE_TEXT}
          activeMenu={RUN_DETAILS_TITLE_TEXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  // Three states, as a plain branch rather than a nested ternary in the JSX.
  let body;
  if (isFetching) {
    body = <Loading />;
  } else if (header) {
    body = (
      <>
        {/* No `onDismiss`: on OTA Reconciliation the card is one result among
            several and can be cleared away, but here it IS the page -
            dismissing it would leave nothing behind. */}
        <RunSummaryCard
          summary={header}
          supplierLabel={supplierLabel}
          extraFacts={extraFacts}
          className="p-3"
        />

        {/* The run is stored by definition - it was opened from the history
            list - so its lines always exist. The id comes from the ROUTE
            rather than the header, so the tables still render if the header
            ever stops echoing it. */}
        <RunBucketTabs runId={id} runSummary={header} />
      </>
    );
  } else {
    body = (
      <p className="text-muted m-0">
        This reconciliation run could not be loaded.
      </p>
    );
  }

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={RUN_DETAILS_TITLE_TEXT}
        // Back to the list it was opened from.
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">{body}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RunDetails;
