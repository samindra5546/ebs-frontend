import React, { Fragment } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import NotificationsTable from "./NotificationsTable";
import TableSearchBar from "../../Common/TableSearchBar";

const Notifications = () => {
  return (
    <Fragment>
      <PageTitle
        activeMenu="Notification"
        motherMenu="Notification"
        pageContent="Notification"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {/* {organizationId ? "Update" : "Add"} Organization */}
              </h4>
            </div>
            <div className="card-body">
              <div className="basic-form">
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="row">
                    <div className="form-group mb-3 col-md-2">
                      <label>Notification Type</label>
                      <select
                        defaultValue={"option"}
                        id="inputState"
                        className="form-select"
                      >
                        <option>Read</option>
                        <option>Unread</option>
                      </select>
                    </div>
                    <div className="form-group mb-3 col-md-2">
                      <label>Category</label>
                      <select
                        defaultValue={"option"}
                        id="inputState"
                        className="form-select"
                      >
                        <option>Booking Confirmed</option>
                        <option>Booking Failed</option>
                        <option>Ticket Confirmed</option>
                        <option>Ticket Failed</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">
                   Search
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Notifications List</h4>
              <TableSearchBar
              //   searchRef={searchRef}
              //   searchParam={searchParam}
              //   setSearchParam={setSearchParam}
              //   setPage={setPage}
              />
            </div>
            <div className="card-body">
              <NotificationsTable
              //   allOrganizations={allOrganizations}
              //   page={page}
              //   setPage={setPage}
              //   size={size}
              //   setSize={setSize}
              //   organizationUpdateHandler={organizationUpdateHandler}
              //   allOrganizationsLoading={allOrganizationsLoading}
              //   refetch={refetch}
              //   reset={reset}
              //   setOrganizationId={setOrganizationId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Notifications;
