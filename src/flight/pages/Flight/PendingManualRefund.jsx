import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import PendingManualRefundTable from '../../components/ActionCenter/PendingManualRefund/PendingManualRefundTable';
import AdvanceFilter from '../../components/Common/AdvanceFilter/AdvanceFilter';
import AdvanceFilterIcon from '../../components/Common/AdvanceFilter/AdvanceFilterIcon';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../components/SharedLayouts/PageTitle';

const PendingManualRefund = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  //getting all  data
  const {
    isLoading: allPendingManualRefundLoading,
    data: { data: allPendingManualRefundData = {} } = {}
  } = useQuery(
    [
      `/api/PendingManualRefund/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu="Pending Manual Refund"
        motherMenu="Action Center"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Pending Manual Refund</h4>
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
              <PendingManualRefundTable
                allPendingManualRefundData={allPendingManualRefundData}
                allPendingManualRefundLoading={allPendingManualRefundLoading}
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

export default PendingManualRefund;
