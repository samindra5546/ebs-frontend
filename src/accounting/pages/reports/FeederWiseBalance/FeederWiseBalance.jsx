// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

/**
 * Feeder Activity Report - SCAFFOLD.
 *
 * Routed, breadcrumbed and navigation-wired, but with no data layer yet: the
 * backend balance endpoint and its payload have not been specified. Everything
 * around it (route `feeder-wise-balance`, `FEEDER_BAL_TXT`, the
 * `feederWiseBalanceFilter` navigation key) is already in place so the real
 * implementation is a drop-in.
 *
 * To finish it, copy `../EmployeeWiseBalance/` - the newest and cleanest of the
 * family, split into a page shell + `EmployeeBalanceFilter` +
 * `EmployeeBalanceList` + `employeeBalanceColumns` rather than one ~850-line
 * file like the Supplier/Customer equivalents. Feeder now has its own
 * `postingKeyTypes.Feeder` (7), so what is still missing is only:
 *   - the balance endpoint + its Summary/Details (Dr/Cr) split,
 *   - the drill-through target for a balance cell (Employee drills into
 *     `/general-ledger-report`).
 *
 * Then uncomment `balancePath`/`balanceFilterKey` in `GeneralReportDetails`'s
 * `generalType` map (entry 7) to switch on the Activity drill-down from the
 * Feeder Wise Summary Report.
 */
const FeederWiseBalance = () => {
  const {
    report: { FEEDER_BAL_TXT },
    feeder: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const { isDeepNavigation, goBack } = useReportNavigation(
    'feederWiseBalanceFilter'
  );

  return (
    <>
      <AccPageTitle
        activeMenu={FEEDER_BAL_TXT}
        motherMenu={TITLE_TEXT}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body text-center py-5">
              <h4 className="mb-2">{FEEDER_BAL_TXT}</h4>
              <p className="mb-0 text-muted">
                This report is not available yet.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FeederWiseBalance;
