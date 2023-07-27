import React from "react";
import { Dropdown } from "react-bootstrap";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Link } from "react-router-dom";

const UnreadNotification = ({ classChange }) => {
  return (
    <div className="notification_container">
      <Dropdown.Menu
        align="right"
        className="mt-2 dropdown-menu dropdown-menu-end"
      >
        <PerfectScrollbar className="widget-media dz-scroll p-3 unread-notif-panel">
          <ul className="timeline">
            <li>
              <div className="timeline-panel">
                <div className="media me-2">
                  <img alt="images" width={50} src={""} />
                </div>
                <div className="media-body">
                  <h6 className="mb-1">Dr sultads Send you Photo</h6>
                  <small className="d-block">29 July 2022 - 02:26 PM</small>
                </div>
              </div>
            </li>
            <li>
              <div className="timeline-panel">
                <div className={`media me-2 ${classChange}`}>KG</div>
                <div className="media-body">
                  <h6 className="mb-1">Resport created successfully</h6>
                  <small className="d-block">29 July 2022 - 02:26 PM</small>
                </div>
              </div>
            </li>
            <li>
              <div className="timeline-panel">
                <div className={`media me-2 ${classChange}`}>
                  <i className="fa fa-home" />
                </div>
                <div className="media-body">
                  <h6 className="mb-1">Reminder : Treatment Time!</h6>
                  <small className="d-block">29 July 2022 - 02:26 PM</small>
                </div>
              </div>
            </li>
          </ul>
        </PerfectScrollbar>

        <div className="text-center mt-1">
          <Link to="#">
            See all notifications <i className="ti-arrow-right" />
          </Link>
        </div>
      </Dropdown.Menu>
    </div>
  );
};

export default UnreadNotification;
