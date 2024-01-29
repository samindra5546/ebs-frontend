import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import FilterFormBuilder from '../../../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';

const Notifications = () => {
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const {
    isLoading: allPushNotificationsLoading,
    data: { data: allPushNotifications = {} } = {},
  } = useQuery(
    [
      `/api/PushNotification/GetAll?BooklingId=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  const { data: { data: pushNotificationStatus = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPushNotificationStatus',
  ]);

  const { data: { data: serviceTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForB2CServiceCode',
  ]);

  const searchFields = [
    {
      name: 'ServiceId',
      label: 'Service Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceTypes,
        isClearable: true,
      },
    },
    {
      name: 'PushNotificationType',
      controller: ReactSelectInputController,
      inputProps: {
        options: pushNotificationStatus,
        isClearable: true,
      },
    },
    {
      name: 'PushNotificationFilterTypes',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 2,
            name: 'Read',
          },
          {
            id: 3,
            name: 'Unread',
          },
        ],
        isClearable: true,
      },
    },
  ];

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1,
    },
    {
      field: 'serviceId',
    },
    {
      field: 'bookingId',
    },
    {
      field: 'bookingCode',
    },
    {
      field: 'pushNotificationTypeName',
      headerName: 'Type',
    },
    {
      field: 'message',
    },
    {
      field: 'sendTime',
      renderCell: ({ value }) => prettyDateTime(value, true),
    },
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Push Notification"
        motherMenu="Notification"
        pageContent="Notification"
      />

      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Push Notifications List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Enter Request ID" />
                <button
                  className={`action-btn-rounded ${
                    show ? 'bg-danger' : 'bg-primary'
                  }`}
                  onClick={toggleFilterMenu}>
                  <i
                    className={`fa ${
                      show ? 'fa-times' : 'fa-filter'
                    } text-white fs-5 d-block`}
                  />
                </button>
              </div>
            </div>

            <FilterFormBuilder
              show={show}
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
            />
          </div>

          <div className="card-body table-container">
            <CustomTable
              columns={tableColumns}
              data={allPushNotifications?.data}
              tableLoading={allPushNotificationsLoading}
            />

            <TablePagination
              totalPages={allPushNotifications?.totalPages}
              totalRecords={allPushNotifications?.totalRecords}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Notifications;
