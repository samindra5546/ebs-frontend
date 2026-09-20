// --- third-party packages ---
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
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
 * The run's own facts.
 *
 * ⚠ Keys are ASSUMED - there is no `ReconciliationRun/Get/{id}` response
 * sample yet. They are taken from what IS known: the fields the run POST
 * sends (supplierId/supplierCode/supplierName, issueDateFrom, issueDateTo,
 * remarks, dryRun) and the columns `GetAll` is filtered on. Correct the keys
 * here once the real shape lands; the rendering below is key-driven, so
 * nothing else changes.
 *
 * Anything the response carries beyond these - matched/unmatched line
 * breakdowns, per-bucket counts - has no renderer yet. See the note at the
 * bottom of the component.
 */
const RUN_DETAIL_ROWS = [
  { key: 'supplierCode', label: 'Supplier' },
  { key: 'supplierName', label: 'Supplier Name' },
  { key: 'issueDateFrom', label: 'Issue Date From', isDate: true },
  { key: 'issueDateTo', label: 'Issue Date To', isDate: true },
  { key: 'dryRun', label: 'Dry Run', isBool: true },
  { key: 'remarks', label: 'Remarks' },
  { key: 'createdDate', label: 'Run At', isDate: true }
];

const renderValue = (run, { key, isDate, isBool }) => {
  const value = run?.[key];

  if (isDate) return value ? dateFormatter(value) : 'N/A';
  // Explicitly against `true`: `false` is a real answer here ("this was a
  // committing run"), so it must not fall through to N/A.
  if (isBool) return value === true ? 'Yes' : value === false ? 'No' : 'N/A';

  return value || 'N/A';
};

/**
 * Run Details - route `run-history/:id/details`.
 *
 * Reads `ReconciliationRun/Get/{id}`, reached from the View action on the Run
 * History list, which is where the id comes from.
 */
const RunDetails = () => {
  const { hasViewPermission } = useAccessPermission();
  const { id } = useParams();

  const { TITLE_TEXT, RUN_DETAILS_TITLE_TEXT } = BREADCRUMB_TEXT.runHistory;

  const { data, isFetching } = useGET(
    `${API.RECONCILIATION_RUN_GET}/${id}`,
    null,
    hasViewPermission && Boolean(id)
  );

  /**
   * Tolerates the response being either the run itself or a `{ header, ... }`
   * envelope, which is the shape `StatementUpload/Get/{id}` uses - the two
   * endpoints are siblings, so either is plausible until one is confirmed.
   */
  const run = data?.data?.header ?? data?.data ?? null;

  // Resolves `status` to a name, same source the list column uses.
  const { data: runStatusResponse } = useGET(
    API.ENUM_RUN_STATUSES,
    null,
    hasViewPermission
  );

  const runStatusNames = useMemo(
    () => toEnumNameMap(toEnumOptions(runStatusResponse)),
    [runStatusResponse]
  );

  const statusLabel =
    run?.statusName ??
    runStatusNames.get(String(run?.status)) ??
    run?.status ??
    'N/A';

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

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={RUN_DETAILS_TITLE_TEXT}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <h4 className="card-title mb-3">{RUN_DETAILS_TITLE_TEXT}</h4>

              {isFetching ? (
                <Loading />
              ) : (
                <div className="row g-2">
                  {RUN_DETAIL_ROWS.map((row) => (
                    <div className="col-12 col-md-6 col-xl-4" key={row.key}>
                      <div className="d-flex gap-2">
                        <span className="fw-bold">{row.label}:</span>
                        <span className="text-break">
                          {renderValue(run, row)}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Status is resolved through ENUM_RUN_STATUSES rather than
                      read straight off the record, so it is rendered here
                      instead of via RUN_DETAIL_ROWS. */}
                  <div className="col-12 col-md-6 col-xl-4">
                    <div className="d-flex gap-2">
                      <span className="fw-bold">Status:</span>
                      <span className="text-break">{statusLabel}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Whatever else this endpoint returns - matched/unmatched
                  breakdowns, bucket counts - goes below, once its shape is
                  known. ENUM_BUCKETS / ENUM_MATCH_TYPES / ENUM_MISSING_TYPES
                  are almost certainly the lookups it will need. */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RunDetails;
