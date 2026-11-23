// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

// --- other modules ---
import Loading from '@accounting/components/common/Loading';

// --- local ---
import { formatAmount } from '../utils/topUpDisplay';
import { LINES_QUERY_OPTIONS } from '../utils/topUpRun';
import TopUpRowsTable from './TopUpRowsTable';

const PANEL_STYLE = {
  border: '1px solid var(--border-color)',
  backgroundColor: 'var(--card-bg)'
};
const AMOUNT_KEYS = [
  { key: 'requestedAmount', label: 'Requested' },
  { key: 'chargeAmount', label: 'Top-up Charge' },
  { key: 'depositAmount', label: 'Top-up Amount' },
  { key: 'bankAmount', label: 'Statement Deposit' },
  { key: 'bankChargeAmount', label: 'Statement Charge' }
];

const tabsOf = (summary) => {
  const list = summary?.tabs ?? summary?.buckets ?? summary?.totals;
  return Array.isArray(list) ? list : [];
};

const TopUpSummary = ({ runId, bucketNames }) => {
  const { data, isFetching } = useGET(
    `${API.TOPUP_RUN_SUMMARY}/${runId}`,
    null,
    Boolean(runId),
    LINES_QUERY_OPTIONS
  );
  const summary = data?.data ?? null;
  const tabs = tabsOf(summary);

  return (
    <div>
      {isFetching && !summary && <Loading />}

      {summary && (
        <>
          <div className="row g-3 mx-0 mb-3 pb-3 rounded" style={PANEL_STYLE}>
            <div className="col-6 col-md-4">
              <div className="fs-12 fw-bold">Vouchers</div>
              <div className="fs-6">
                {(summary?.voucherCount ?? 0).toLocaleString()}
              </div>
            </div>
            <div className="col-6 col-md-4">
              <div className="fs-12 fw-bold">Voucher Total</div>
              <div className="fs-6">
                {formatAmount(summary?.voucherTotal ?? summary?.voucherAmount)}
              </div>
            </div>
            <div className="col-6 col-md-4">
              <div className="fs-12 fw-bold">Charge Differs</div>
              <div
                className={`fs-6 ${summary?.chargeDiffersCount ? 'text-warning fw-semibold' : ''}`}>
                {(summary?.chargeDiffersCount ?? 0).toLocaleString()} row(s)
              </div>
            </div>
          </div>

          {tabs.length > 0 && (
            <div className="table-responsive mb-3">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Tab</th>
                    <th className="text-end">Rows</th>
                    {AMOUNT_KEYS.map((column) => (
                      <th key={column.key} className="text-end">
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tabs.map((tab, index) => (
                    <tr key={tab?.bucket ?? index}>
                      <td>
                        {tab?.bucketName ??
                          bucketNames.get(String(tab?.bucket)) ??
                          tab?.bucket}
                      </td>
                      <td className="text-end">
                        {(tab?.count ?? tab?.rowCount ?? 0).toLocaleString()}
                      </td>
                      {AMOUNT_KEYS.map((column) => (
                        <td key={column.key} className="text-end text-nowrap">
                          {formatAmount(tab?.[column.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <div className="rounded py-2 px-3 mb-3 fs-12" style={noteStyle('info')}>
        Rows that post a voucher on Process - Matched, Previously Matched and
        Suspense - with their voucher numbers once processed.
      </div>
      <TopUpRowsTable
        runId={runId}
        bucket={null}
        bucketLabel=""
        canResolve={false}
      />
    </div>
  );
};

export default TopUpSummary;
