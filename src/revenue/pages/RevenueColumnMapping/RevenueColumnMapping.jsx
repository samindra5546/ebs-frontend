// --- @revenue module ---
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';

const { TITLE_TEXT, COLUMN_MAPPING_TITLE_TEXT } = BREADCRUMB_TEXT.columnMapping;

const RevenueColumnMapping = () => (
  <>
    <AccPageTitle
      motherMenu={TITLE_TEXT}
      activeMenu={COLUMN_MAPPING_TITLE_TEXT}
    />

    <div className="row">
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">{COLUMN_MAPPING_TITLE_TEXT}</h4>
          </div>
          <div className="card-body" />
        </div>
      </div>
    </div>
  </>
);

export default RevenueColumnMapping;
