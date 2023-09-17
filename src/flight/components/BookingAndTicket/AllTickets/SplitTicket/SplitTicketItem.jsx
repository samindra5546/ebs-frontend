import React from "react";
import { useForm, Controller } from "react-hook-form";

import SplitTicketSingleTable from "./SplitTicketSingleTable";

const SplitTicketItem = ({
  table_index,
  dispatch,
  state,
  dataLoading,
  splitTicketControl,
}) => {
  return (
    <div className="col-lg-12">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {table_index === 0 ? "Original" : `New Ticket- ${table_index}`}
          </h4>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
              <h4 className="card-title">Supplier PNR​​:</h4>
              <div>
                <Controller
                  name={`table_data.${table_index}.supplierPnr`} // The name you want to give to this field
                  control={splitTicketControl}
                  render={({
                    field: { value, onChange },
                    fieldState: { error },
                  }) => {
                    return (
                      <>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Supplier PNR"
                          value={value}
                          disabled={table_index === 0}
                          onChange={(e) => {
                            onChange(e.target.value);
                          }}
                          onBlur={(e) => {
                            dispatch({
                              type: "SET_SUPPLIER_PNR",
                              payload: {
                                table_index: table_index,
                                value: e.target.value,
                              },
                            });
                          }}
                        />
                        {!!error && (
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </>
                    );
                  }}
                />
              </div>
            </div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
              <h4 className="card-title">Airline PNR​:</h4>
              <div>
                <Controller
                  name={`table_data.${table_index}.airlinePnr`} // The name you want to give to this field
                  control={splitTicketControl}
                  render={({
                    field: { value, onChange },
                    fieldState: { error },
                  }) => {
                    return (
                      <>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Airline PNR"
                          value={value}
                          disabled={table_index === 0}
                          onChange={(e) => {
                            onChange(e.target.value);
                          }}
                          onBlur={(e) => {
                            dispatch({
                              type: "SET_AIRLINE_PNR",
                              payload: {
                                table_index: table_index,
                                value: e.target.value,
                              },
                            });
                          }}
                        />
                        {!!error && (
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </>
                    );
                  }}
                />
              </div>
            </div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
              <h4 className="card-title">Next Action:</h4>
              <div>
                <Controller
                  name={`table_data.${table_index}.nextAction`} // The name you want to give to this field
                  control={splitTicketControl}
                  defaultValue={null} // Initial selected value
                  render={({
                    field: { value, onChange },
                    fieldState: { error },
                  }) => {
                    return (
                      <>
                        <select
                          className={`form-select ${
                            !!error && "border-danger"
                          }`}
                          onChange={(e) => {
                            onChange(e.target.value);
                            dispatch({
                              type: "SET_NEXT_ACTION",
                              payload: {
                                table_index: table_index,
                                value: e.target.value,
                              },
                            });
                          }}
                          data-toggle="tooltip"
                          data-placement="top"
                          title={!!error && error?.message}
                          value={value}
                          role="button"
                        >
                          <option value="" hidden>
                            Select an option
                          </option>
                          <option value="1">No Change</option>
                          <option value="2">Re-Issue</option>
                          <option value="3">Refund</option>
                        </select>
                        {!!error && (
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </>
                    );
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="card-body">
          <SplitTicketSingleTable
            splitTicketControl={splitTicketControl}
            data={state?.table_data[table_index] ?? {}}
            table_index={table_index}
            dispatch={dispatch}
            state={state}
            dataLoading={dataLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default SplitTicketItem;
