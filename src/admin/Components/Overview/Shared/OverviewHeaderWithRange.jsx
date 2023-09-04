import moment from "moment";

const OverviewHeaderWithRange = ({
  title = "Overview",
  headerTitleClass = "",
  filterDateFrom = "",
  setFilterDateFrom = () => {},
}) => {
  const today = moment().format("YYYY-MM-DD");
  const thisWeek = moment().subtract(1, "week").format("YYYY-MM-DD");
  const thisMonth = moment().subtract(1, "month").format("YYYY-MM-DD");

  return (
    <div className="d-flex justify-content-between align-items-center mb-3 overview-header-section">
      <div>
        <h3 className={`overview-header-title ${headerTitleClass}`}>{title}</h3>
      </div>
      <div>
        <div className="d-flex align-items-center gap-1">
          <button
            className={`btn overview-range-btn ${
              filterDateFrom === today ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => setFilterDateFrom(today)}
          >
            Today
          </button>
          <button
            className={`btn overview-range-btn ${
              filterDateFrom === thisWeek
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
            onClick={() => setFilterDateFrom(thisWeek)}
          >
            This Week
          </button>
          <button
            className={`btn overview-range-btn ${
              filterDateFrom === thisMonth
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
            onClick={() => setFilterDateFrom(thisMonth)}
          >
            This Month
          </button>
        </div>
      </div>
    </div>
  );
};

export default OverviewHeaderWithRange;
