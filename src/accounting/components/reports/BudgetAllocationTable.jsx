import React from "react";

const BudgetAllocationTable = ({ reportData }) => {

    // Extract Financial Year Names
    const fy = reportData?.find(x => x.categoryName === "Grand Total")?.financialYearNames || {};
  
    return (
      <div className="table-responsive">
      <table className="table table-bordered text-center">
  
        <thead>
          <tr className="bg-primary text-white fw-bold text-center">
            <th>SL No</th>
            <th>Budget Category</th>
            <th>Cost Head</th>
  
            {/* These 3 headers now come from API */}
            <th>{fy.currentYear + `(Current Fiscal Year)` }</th>
            <th>{fy.previousYear + `(Previous Fiscal Year)` || "Previous Fiscal Year"}</th>
            <th>{fy.beforePreviousYear || "Before Previous Fiscal Year"}</th>
          </tr>
        </thead>
  
        <tbody>
          {reportData
            ?.filter(d => d.categoryName !== "Grand Total")
            .map((cat, catIndex) => (
              <React.Fragment key={cat.categoryId}>
                {cat.budgetHeads.map((head, headIndex) => (
                  <tr key={head.budgetHeadId}>
                    <td>{catIndex + 1}.{headIndex + 1}</td>
  
                    {headIndex === 0 && (
                      <td rowSpan={cat.budgetHeads.length} style={{ fontWeight: "bold" }}>
                        {cat.categoryName}
                      </td>
                    )}
  
                    <td>{head.budgetHeadName}</td>
                    <td>{head.amountCurrentYear}</td>
                    <td>{head.amountPreviousYear}</td>
                    <td>{head.amountBeforePreviousYear}</td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
  
          {/* GRAND TOTAL */}
          {(() => {
            const g = reportData?.find(x => x.categoryName === "Grand Total")?.budgetHeads?.[0];
            if (!g) return null;
  
            return (
              <tr style={{ fontWeight: "bold", background: "#e8ffe8" }}>
                <td colSpan="3" style={{ textAlign: "right" }}>Grand Total</td>
                <td>{g.amountCurrentYear}</td>
                <td>{g.amountPreviousYear}</td>
                <td>{g.amountBeforePreviousYear}</td>
              </tr>
            );
          })()}
        </tbody>
  
      </table>
      </div>
    );
  };
  export default BudgetAllocationTable;