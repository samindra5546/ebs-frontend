import { Table } from "react-bootstrap";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TablePagination from "../../Common/TableComponents/TablePagination";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import { Fragment } from "react";

export const RouteWiseReportTable = ({ allFilterData, filterDataLoading }) => {
  const { page, size } = useUrlPagination();

  return (
    <>
      {/* <CustomTable
        columns={columns}
        data={allFilterData}
        tableLoading={filterDataLoading}
      /> */}
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary text-center">
          <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
            <th colSpan={2}>Route and Airlines Code</th>
            <th>Sales</th>
            <th>Sales Contribution</th>
            <th>Number of Ticket</th>
            <th>Sum of Ticket Count</th>
            <th>Total Segment</th>
          </tr>
        </thead>
        {filterDataLoading ? (
          <TableLoaderSkeleton />
        ) : (
          <tbody>
            {allFilterData?.length === 0 && <TableEmptyMessage />}
            {allFilterData?.map((data, i) => (
              <Fragment key={i}>
                <tr className={data?.route?.length > 0 && "fw-bold"}>
                  <td>{data?.route}</td>
                  <td>{data?.airline}</td>
                  <td>{data?.sales}</td>
                  <td>{data?.salesContribution}</td>
                  <td>{data?.numberOfTicket}</td>
                  <td>{data?.sumOfTicketCount}</td>
                  <td>{data?.totalSegment}</td>
                </tr>
              </Fragment>
            ))}
            <tr className="fw-bold">
              <td colSpan={2} className="text-end">
                Grand Total:
              </td>
              <td>8,111,847.80</td>
              <td>100%</td>
              <td>1,000.00</td>
              <td>100%</td>
              <td>702.00</td>
            </tr>
          </tbody>
        )}
      </Table>
      <TablePagination
        totalPages={allFilterData?.totalPages}
        totalRecords={allFilterData?.totalRecords}
      />
    </>
  );
};
