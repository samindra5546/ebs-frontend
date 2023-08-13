import { useState } from "react";

const OverviewHeaderWithRange = ({
  title = "Overview",
  headerTitleClass = "",
}) => {
  const [selected, setSelected] = useState("today");

  return (
    <div className="d-flex justify-content-between align-items-center mb-3 overview-header-section">
      <div>
        <h3 className={`overview-header-title ${headerTitleClass}`}>{title}</h3>
      </div>
      <div>
        <div className="d-flex align-items-center gap-1">
          <button
            className={`btn overview-range-btn ${
              selected === "today" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => setSelected("today")}
          >
            Today
          </button>
          <button
            className={`btn overview-range-btn ${
              selected === "thisWeek" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => setSelected("thisWeek")}
          >
            This Week
          </button>
          <button
            className={`btn overview-range-btn ${
              selected === "thisMonth" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => setSelected("thisMonth")}
          >
            This Month
          </button>
        </div>
      </div>
    </div>
  );
};

export default OverviewHeaderWithRange;
