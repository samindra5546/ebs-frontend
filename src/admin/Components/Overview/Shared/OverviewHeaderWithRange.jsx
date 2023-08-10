const OverviewHeaderWithRange = ({
  title = "Overview",
  headerTitleClass = "",
}) => {
  return (
    <div className="d-flex justify-content-between align-items-center mb-3 overview-header-section">
      <div>
        <h3 className={`overview-header-title ${headerTitleClass}`}>{title}</h3>
      </div>
      <div>
        <div className="d-flex align-items-center gap-1">
          <button className="btn btn-outline-secondary overview-range-btn">
            Today
          </button>
          <button className="btn btn-outline-secondary overview-range-btn">
            This Week
          </button>
          <button className="btn btn-outline-secondary overview-range-btn">
            This Month
          </button>
        </div>
      </div>
    </div>
  );
};

export default OverviewHeaderWithRange;
