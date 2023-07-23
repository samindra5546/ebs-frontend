import React, { Fragment } from "react";
import { Table } from "react-bootstrap";
import PageTitle from "../SharedLayouts/PageTitle";
import TableEmptyMessage from "../SharedLayouts/TableEmptyMessage";

const NotificationArea = () => {
  const menus = [
    {
      menuId: 1,
      menuName: "Booking",
      isAdd: false,
      isUpdate: false,
    },
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Notification Setup"
        motherMenu="General"
        pageContent="Notification Setup"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Notification Setup</h4>
            </div>
            <div className="card-body">
              <Table
                responsive
                className="primary-table-bordered table-bordered"
              >
                <thead className="thead-primary">
                  <tr>
                    <th
                      scope="col"
                      className="text-center"
                      style={{ width: "5%" }}
                    >
                      SL
                    </th>
                    <th scope="col" className="w-50">
                      Menu Area Name
                    </th>
                    <th scope="col" className="text-center">
                      Is Email Send
                    </th>
                    <th scope="col" className="text-center">
                      Is Sms Send
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {!menus?.length ? (
                    <TableEmptyMessage />
                  ) : (
                    menus?.map(
                      (
                        { menuName, isAdd, isUpdate, isView, isDelete, menuId },
                        idx
                      ) => (
                        <tr key={idx}>
                          <th className="text-center">{idx + 1}</th>
                          <td>{menuName}</td>
                          <td className="text-center">
                            <input
                              id="isView"
                              className="form-check-input"
                              type="checkbox"
                              checked={isView}
                              onChange={(e) =>
                                menuDispatch({
                                  type: "VIEW",
                                  payload: { status: e.target.checked, menuId },
                                })
                              }
                            />
                          </td>
                          <td className="text-center">
                            <input
                              id="isAdd"
                              className="form-check-input"
                              type="checkbox"
                              checked={isAdd}
                              onChange={(e) =>
                                menuDispatch({
                                  type: "ADD",
                                  payload: { status: e.target.checked, menuId },
                                })
                              }
                            />
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </Table>

              <button
                className="btn btn-primary w-100 mt-3"
                onClick={() =>
                  menuAddMutate({
                    roleId: parseInt(roleId),
                    serviceId: parseInt(serviceId),
                    permissionList: remainMenuList ?? [],
                  })
                }
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default NotificationArea;
