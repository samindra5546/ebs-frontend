import React from 'react';
import CRMCustomerProfileHeader from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerProfileHeader';
import CRMCustomerProfileInfomation from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerProfileInfomation';
import CRMCustomerTravelerInfomation from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerTravelerInfomation';
import CRMCustomerSupportRequests from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerSupportRequests';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import CustomLoading from '../../../../flight/components/SharedLayouts/CustomLoading';

const CRMCustomerProfile = () => {
  const { customer_id } = useParams();

  //GET All data
  const {
    data: { data: customersDetailsData = {} } = {},
    isLoading: customersDetailsLoading
  } = useQuery(
    [`/api/Report/GetCustomerDetails?UserId=${customer_id}`, customer_id],
    {
      enabled: !!customer_id
    }
  );
  return (
    <>
      <PageTitle
        activeMenu="All Customers / Customer Profile"
        motherMenu="Support Reports"
        isBack={true}
      />
      <div className=" m-0 mx-auto ">
        <div className="card p-4">
          {customersDetailsLoading ? (
            <CustomLoading />
          ) : (
            <div className="row">
              <div className="col-xl-12">
                <CRMCustomerProfileHeader data={customersDetailsData} />
              </div>
              <div className="col-xl-12 mt-5">
                <CRMCustomerProfileInfomation data={customersDetailsData} />
              </div>
              <div className="col-xl-12 mt-3">
                <CRMCustomerTravelerInfomation
                  data={customersDetailsData?.travelerInfoList}
                />
              </div>
              <div className="col-xl-12 mt-3">
                <CRMCustomerSupportRequests
                  data={customersDetailsData?.supportRequests}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CRMCustomerProfile;
