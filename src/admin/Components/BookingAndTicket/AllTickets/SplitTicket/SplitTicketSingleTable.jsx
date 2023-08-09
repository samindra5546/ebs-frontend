import React from "react";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../../SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../../SharedLayouts/TableEmptyMessage";

const SplitTicketSingleTable = ({
  data,
  dataLoading,
  index,
  dispatch,
  state,
}) => {
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center" style={{ width: "5%" }}>
            SL
          </th>
          <th scope="col" className="w-50">
            Name
          </th>
          <th scope="col" className="w-50">
            Type
          </th>
          <th scope="col" className="w-50">
            Passport Number
          </th>
          <th scope="col" className="w-50">
            Passport Expiry
          </th>
          <th scope="col" className="text-center w-50">
            Action
          </th>
        </tr>
      </thead>

      {dataLoading ? (
        <TableLoaderSkeleton rowCount={size} />
      ) : (
        <tbody>
          {!data?.length ? (
            <TableEmptyMessage />
          ) : (
            data?.map((item, idx) => {
              const {
                name = "",
                id,
                travelerType = "",
                passportNumber = "",
                passportExpiry = "",
                primaryTraveler = false,
              } = item;
              return (
                <tr key={idx}>
                  <th className="text-center">
                    {/* {(page - 1) * size + (idx + 1)} */}
                    {idx + 1}
                  </th>
                  <td>{name}</td>
                  <td>{travelerType}</td>
                  <td>{passportNumber}</td>
                  <td>{passportExpiry}</td>
                  {primaryTraveler ? (
                    <td>Primary Traveler</td>
                  ) : (
                    <td>
                      {Array(state?.split_size)
                        .fill(null)
                        .map((_, linkIdx) => {
                          return (
                            <div key={linkIdx}>
                              <>
                                {linkIdx !== index && (
                                  <h6
                                    key={linkIdx}
                                    style={{
                                      cursor: "pointer",
                                      textDecoration: "underline",
                                    }}
                                    className="text-decoration-underline "
                                    onClick={() =>
                                      dispatch({
                                        type: "SHIFT_TABLE_ELEMENT",
                                        payload: {
                                          targetTable: linkIdx,
                                          sourceTable: index,
                                          targetElementId: id,
                                        },
                                      })
                                    }
                                  >
                                    {linkIdx === 0
                                      ? "Move to Original Ticket"
                                      : `Move to New Ticket - ${linkIdx}`}
                                  </h6>
                                )}
                              </>
                            </div>
                          );
                        })}
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      )}
    </Table>
  );
};

export default SplitTicketSingleTable;
