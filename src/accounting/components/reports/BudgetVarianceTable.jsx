import React from "react";
//import "./BudgetVarianceTable.css"; // optional styling

const BudgetVarianceTable = ({ reportData }) => {
  return (
    <div className="table-responsive">
      <table className="table table-bordered table-sm">
        <thead>
          <tr className="bg-primary text-white fw-bold text-center">
            <th>SL No</th>
            <th>Budget Category</th>
            <th>Budget Code</th>
            <th>Budget Cost Head</th>
            <th>Initial Budget Allocation</th>
            <th>Addition / Deduction</th>
            <th>Total Allocation</th>
            <th>Total Utilization</th>
            <th>Budget Variance</th>
          </tr>
        </thead>

        <tbody>
          {reportData
            ?.filter((x) => x.categoryName !== "Grand Total")
            ?.map((category, catIndex) => {
              const heads = category.budgetHeads || [];

              return (
                <React.Fragment key={category.categoryId}>
                  {heads.map((head, headIndex) => (
                    <tr key={head.budgetHeadId}>
                      {/* SL No (only for budget heads inside category) */}
                      <td className="text-center">{headIndex + 1}</td>

                      {/* Category Name (only for first row of that category) */}
                      {headIndex === 0 ? (
                        <td
                          rowSpan={heads.length}
                          className="align-middle fw-semibold text-center"
                        >
                          {category.categoryName}
                        </td>
                      ) : null}

                      <td className="text-center">{head.budgetCode}</td>
                      <td>{head.budgetHeadName}</td>
                      <td className="text-end">{head.initialAmount}</td>
                      <td className="text-end">{head.adjustedAmount}</td>
                      <td className="text-end">{head.totalAmount}</td>
                      <td className="text-end">{head.totalUtilizationAmount}</td>
                      <td className="text-end">{head.budgetVariance}</td>
                    </tr>
                  ))}

                  {/* Sub Total Row */}
                </React.Fragment>
              );
            })}

          {/* GRAND TOTAL */}
          {reportData
            ?.filter((x) => x.categoryName === "Grand Total")
            ?.map((gt, index) => {
              const g = gt.budgetHeads[0];

              return (
                <tr key={index} style={{ fontWeight: "bold", background: "#e8ffe8" }}>
                  <td colSpan={4} className="text-end">
                    Grand Total
                  </td>
                  <td className="text-end">{g.initialAmount}</td>
                  <td className="text-end">{g.adjustedAmount}</td>
                  <td className="text-end">{g.totalAmount}</td>
                  <td className="text-end">{g.totalUtilizationAmount}</td>
                  <td className="text-end">{g.budgetVariance}</td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
};

export default BudgetVarianceTable;
