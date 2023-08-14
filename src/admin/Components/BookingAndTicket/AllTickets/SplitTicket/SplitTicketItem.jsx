import React from "react";
import SplitTicketSingleTable from "./SplitTicketSingleTable";

const SplitTicketItem = ({ table_index, dispatch, state }) => {
  const next_action = [
    { id: 1, name: "No-change" },
    { id: 2, name: "Re-issue" },
    { id: 3, name: "Refund" },
  ];
  console.log(state?.table_data[table_index]?.passengers ?? []);

  return (
    <div className="col-lg-12">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {table_index === 0 ? "Original" : `New Ticket- ${table_index}`}
          </h4>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-4">
            {table_index > 0 && (
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
                <h4 className="card-title">Supplier PNR​​:</h4>
                <div>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Supplier PNR"
                    onChange={(e) => {
                      dispatch({
                        type: "SET_SUPPLIER_PNR",
                        payload: {
                          table_index: table_index,
                          value: e.target.value,
                        },
                      });
                    }}
                  />
                </div>
              </div>
            )}
            {table_index > 0 && (
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
                <h4 className="card-title">Airline PNR​:</h4>
                <div>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Airline PNR"
                    onChange={(e) => {
                      dispatch({
                        type: "SET_AIRLINE_PNR",
                        payload: {
                          table_index: table_index,
                          value: e.target.value,
                        },
                      });
                    }}
                  />
                </div>
              </div>
            )}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
              <h4 className="card-title">Next Action:</h4>
              <div>
                <select
                  className="form-select"
                  id="val-moduleId"
                  name="val-moduleId"
                  onChange={(e) => {
                    dispatch({
                      type: "SET_NEXT_ACTION",
                      payload: {
                        table_index: table_index,
                        value: e.target.value,
                      },
                    });
                  }}
                >
                  <option value={""} hidden>
                    Select Action
                  </option>
                  {next_action?.map(({ name, id }) => (
                    <option value={id} key={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="card-body">
          <SplitTicketSingleTable
            data={state?.table_data[table_index] ?? {}}
            table_index={table_index}
            dispatch={dispatch}
            state={state}
          />
        </div>
      </div>
    </div>
  );
};

export default SplitTicketItem;
