import React from 'react';
import CRMCustomerProfileHeader from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerProfileHeader';
import CRMCustomerProfileInfomation from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerProfileInfomation';
import CRMCustomerTravelerInfomation from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerTravelerInfomation';
import CRMCustomerSupportRequests from '../../../components/CRMAllCustomers/CRMCustomerProfile/CRMCustomerSupportRequests';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';

const CRMCustomerProfile = () => {
  return (
    <>
      <PageTitle
        activeMenu="All Customers / Customer Profile"
        motherMenu="Support Reports"
        isBack={true}
      />
      <div className=" m-0 mx-auto ">
        <div className="card p-4">
          <div className="row">
            <div className="col-xl-12">
              <CRMCustomerProfileHeader />
            </div>
            <div className="col-xl-12 mt-5">
              <CRMCustomerProfileInfomation />
            </div>
            <div className="col-xl-12 mt-3">
              <CRMCustomerTravelerInfomation />
            </div>
            <div className="col-xl-12 mt-3">
              <CRMCustomerSupportRequests />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CRMCustomerProfile;
