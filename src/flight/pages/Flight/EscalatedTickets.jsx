import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import AdvanceFilter from '../../components/Common/AdvanceFilter/AdvanceFilter';
import AdvanceFilterIcon from '../../components/Common/AdvanceFilter/AdvanceFilterIcon';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import EscalatedTicketsTable from '../../components/PotentialLeads/EscalatedTicket/EscalatedTicketsTable';
import PageTitle from '../../components/SharedLayouts/PageTitle';

const EscalatedTickets = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  //getting all data
  const {
    isLoading: allFailedBookingLoading,
    data: { data: allFailedBookingData = {} } = {}
  } = useQuery(
    [
      `/api/EscalatedTicket/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  return (
    <Fragment>
      <PageTitle activeMenu="Escalated Tickets" motherMenu="Action Center" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Escalated Tickets</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText={'Enter booking id'} />
                <AdvanceFilterIcon
                  show={show}
                  handleShow={handleShow}
                  handleClose={handleClose}
                />
              </div>
            </div>
            <div>
              <AdvanceFilter
                show={show}
                setAdvanceSearchQuery={setAdvanceSearchQuery}
              />
            </div>
            <div className="card-body">
              <EscalatedTicketsTable
                allFailedBookingData={allFailedBookingData}
                allFailedBookingLoading={allFailedBookingLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default EscalatedTickets;
