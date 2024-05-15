import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import B2CUserHistoryHeader from '../../../../components/B2CUser/History/B2CUserHistoryHeader';
import B2CUserInformation from '../../../../components/B2CUser/History/B2CUserInformation';
import CustomLoading from '../../../../components/SharedLayouts/CustomLoading';
import crmAPI from '../../../../../crm/utilities/crmAPI';
import CustomTable from '../../../../components/Common/TableComponents/CustomTable';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import B2CUserHistoryDetailsModal from '../../../../components/B2CUser/History/B2CUserHistoryDetailsModal';
import { Tab, Tabs } from 'react-bootstrap';
import {
  dateFormatter,
  prettyDateTime,
  timeFormatter
} from '../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';
import TablePagination from '../../../../components/Common/TableComponents/TablePagination';
import flightQueryClient from '../../../../helpers/flightQueryClient';
import { visaQueryClient } from './../../../../../visa/visa-api/visaQueryClient';
import crmQueryClient from './../../../../../crm/utilities/crmQueryClient';
import B2CUserHistoryBookingListTable from '../../../../components/B2CUser/History/B2CUserHistoryBookingListTable';
import { tourQueryClient } from './../../../../../tour/tour-api/tourQueryClient';
import groupFareQueryClient from './../../../../../groupFare/helpers/groupFareQueryClient';
import greetingsQueryClient from './../../../../../greetings/helpers/greetingsQueryClient';

export default function B2CUserHistory() {
  //#region defination
  const [open, setOpen] = useState(false);
  const [ticketFilterType, setTicketFilterType] = useState(1);
  const [currentTabId, setCurretTabId] = useState(1);

  const { id: userId } = useParams();
  const { page, size, setPage } = useUrlPagination();

  const bookingTabs = [
    {
      id: 1,
      title: 'Current Booking'
    },
    {
      id: 2,
      title: 'Previous Booking'
    }
  ];

  const queryClientList = {
    1: flightQueryClient,
    2: tourQueryClient,
    3: visaQueryClient,
    4: flightQueryClient,
    5: groupFareQueryClient,
    6: greetingsQueryClient,
    7: flightQueryClient,
    8: flightQueryClient,
    9: flightQueryClient
  };

  const handleOpenUserDetailsModal = () => setOpen(true);
  const handleCloseUserDetailsModal = () => setOpen(false);
  const setFirstPage = () => setPage(1);
  const onRefetchBooking = (onRefetchFn) => {
    onRefetchFn();
  };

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

  const {
    data: { data: allServiceList = [] } = {},
    isLoading: isAllServiceLoading
  } = useQuery(['/api/CommonDropdown/DropdownForB2CServiceCode']);
  //#endregion
  //#region presentation
  return (
    <div>
      <PageTitle activeMenu="B2C User List" motherMenu="User Management" />

      {/* user info card */}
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
            {/* user details modal */}
            <B2CUserHistoryDetailsModal
              show={open}
              handleClose={handleCloseUserDetailsModal}
            />
          </div>
        </div>
      </div>

      {/* service details card */}
      <div className="card">
        <div className="card-header pb-0">
          <Tabs
            defaultActiveKey={1}
            id="service-tabs"
            className="custom-tab border-0"
            onSelect={(key) => {
              setCurretTabId(key);
              setFirstPage();
            }}>
            <Tab title={'Flight'} eventKey={1} />
            <Tab title={'Tour'} eventKey={2} />
            <Tab title={'Visa'} eventKey={3} />
            <Tab title={'TravelInsurance'} eventKey={4} />
            <Tab title={'GroupFare'} eventKey={5} />
            <Tab title={'MeetAndGreet'} eventKey={6} />
            <Tab title={'Hotel'} eventKey={7} />
            <Tab title={'Umrah'} eventKey={8} />
            <Tab title={'CashOnDelivery'} eventKey={9} />
          </Tabs>
        </div>

        <div className="card-body pt-3">
          <Tabs
            defaultActiveKey={1}
            id="servicewise-booking-tab"
            className="border-0"
            onSelect={setFirstPage}>
            {bookingTabs?.map((bookingTab) => (
              <Tab
                key={bookingTab?.id}
                title={bookingTab?.title}
                eventKey={bookingTab?.id}>
                <QueryClientProvider client={queryClientList[currentTabId]}>
                  <B2CUserHistoryBookingListTable
                    onRefetchBooking={onRefetchBooking}
                    handleOpenUserDetailsModal={handleOpenUserDetailsModal}
                  />
                </QueryClientProvider>
              </Tab>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
  //#endregion
}
