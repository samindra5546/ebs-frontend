import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import { useQuery } from '@tanstack/react-query';
import B2CUserHistoryHeader from '../../../../components/B2CUser/History/B2CUserHistoryHeader';
import B2CUserInformation from '../../../../components/B2CUser/History/B2CUserInformation';
import CustomLoading from '../../../../components/SharedLayouts/CustomLoading';
import crmAPI from '../../../../../crm/utilities/crmAPI';
import CustomTable from '../../../../components/Common/TableComponents/CustomTable';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import B2CUserHistoryDetailsModal from '../../../../components/B2CUser/History/B2CUserHistoryDetailsModal';

export default function B2CUserHistory() {
  //#region defination
  const [open, setOpen] = useState(false);

  const { id: userId } = useParams();
  const { page, size } = useUrlPagination();

  const handleOpenUserDetailsModal = () => setOpen(true);
  const handleCloseUserDetailsModal = () => setOpen(false);

  const tableColumns = [
    {
      field: 'firstName'
    },
    {
      field: 'lastName'
    },
    {
      fileld: 'action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: () => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            {/* edit action */}
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="View More Info"
              onClick={handleOpenUserDetailsModal}>
              <i className="fas fa-eye"></i>
            </button>
          </div>
        );
      }
    }
  ];

  const tableData = [
    {
      firstName: 'nabil',
      lastName: 'hasan'
    },
    {
      firstName: 'test',
      lastName: 'kabil'
    }
  ];
  //#endregion

  //#region query
  const {
    data: { data: { data: b2cUserDetails = {} } = {} } = {},
    isLoading: userDetailsLoading
  } = useQuery({
    queryKey: ['b2cUserDetailsData'],
    queryFn: () => crmAPI(`/api/Report/GetCustomerDetails?UserId=${userId}`),
    enabled: !!userId
  });

  //#endregion

  //#region presentation
  return (
    <div>
      <PageTitle activeMenu="B2C User List" motherMenu="User Management" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">B2C User History</h4>
          </div>
        </div>

        <div className="card-body table-container">
          <div className="row">
            {userDetailsLoading ? (
              <CustomLoading />
            ) : (
              <>
                <div className="col-xl-12">
                  <B2CUserHistoryHeader data={b2cUserDetails} />
                </div>
                <div className="col-xl-12 mt-5">
                  <B2CUserInformation data={b2cUserDetails} />
                </div>
              </>
            )}
          </div>

          <div className="row">
            <CustomTable columns={tableColumns} data={tableData} />

            {/* user details modal */}
            <B2CUserHistoryDetailsModal
              show={open}
              handleClose={handleCloseUserDetailsModal}
            />
          </div>
        </div>
      </div>
    </div>
  );
  //#endregion
}
