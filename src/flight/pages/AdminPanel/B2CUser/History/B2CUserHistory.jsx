import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import { useQuery } from '@tanstack/react-query';
import B2CUserHistoryHeader from '../../../../components/B2CUser/History/B2CUserHistoryHeader';
import B2CUserInformation from '../../../../components/B2CUser/History/B2CUserInformation';
import CustomLoading from '../../../../components/SharedLayouts/CustomLoading';

export default function B2CUserHistory() {
  //#region defination

  const { id: userId } = useParams();
  //#endregion

  //#region query
  const {
    data: { data: customersDetailsData = {} } = {},
    isLoading: userDetailsLoading
  } = useQuery([`/api/Report/GetCustomerDetails?UserId=${userId}`, userId], {
    enabled: !!userId
  });
  //#endregion

  // const user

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
                  <B2CUserHistoryHeader data={customersDetailsData} />
                </div>
                <div className="col-xl-12 mt-5">
                  <B2CUserInformation data={customersDetailsData} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
  //#endregion
}
