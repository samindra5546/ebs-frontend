import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useEffect, useState } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  useGetQuery,
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import {
  BookingAction,
  DeclineAction,
  ResponseAction,
  TableCellLargeText,
  ViewAction
} from '../../../shared/components/table/CustomTableActions';
import { declineConfirmation } from '../../../shared/utils/swal';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../../../tour/components/common/CommonTypes';
import {
  dateFormatter,
  formatDateOnly
} from '../../../utilities/dateFormatter';
import { VisaInquiryStatuses } from '../../constants/constants';
import PageTitle from './../../../shared/components/Pagetitle';
import { CustomTable } from './../../../shared/components/table/CustomTable';
import useUrlPagination from './../../../shared/hooks/useUrlPagination';
import RemarksModal from './RemarksModal';

const VisaInquiryList = () => {
  const navigate = useNavigate();
  const { page, size, setPage, setSize, setPagination } = useUrlPagination();
  const [visaInquiryId, setVisaInquiryId] = useState(null);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState('');

  const columnHelper = createColumnHelper();

  const {
    mutate,
    data: allVisaInquiries,
    isLoading: visaInquiriesLoading
  } = usePostMutation(
    `/visaInquiries/search`,
    {
      isDisableToaster: true,
      onSuccess: (data) => {
        if (data?.data) {
          const { content, ...rest } = data.data;
          setPagination(rest);
          // setIsSearchOn(false);
        }
      }
    },
    {
      params: {
        page,
        size
      }
    }
  );

  const { data: modes } = useGetQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown'
  );

  const defaultParam = {
    requestId: null,
    countryName: null,
    visaModeId: null,
    customerName: null,
    inquiryStatus: null,
    fromDate: null,
    toDate: null
  };

  const onSubmit = (data) => {
    const params = {};
    params.requestId = data?.requestId ?? null;
    params.customerName = data?.customerName ?? null;
    params.countryName = data?.countryName ?? null;
    params.visaMode =
      modes?.find((item) => item?.id == data?.visaModeId)?.name ?? null;

    params.inquiryStatus =
      data?.inquiryStatus?.length > 0
        ? data?.inquiryStatus?.map((item) => item?.value)
        : null;

    params.fromDate = data?.fromDate ? formatDateOnly(data.fromDate) : null;

    params.toDate = data?.toDate ? formatDateOnly(data.toDate) : null;

    setIsSearchOn(true);
    setSearchParam(params);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  //decline mutate
  const { mutate: visaInquiryDeclineMutate } = usePatchMutation(
    `visaInquiries/decline/${visaInquiryId}`,
    {
      onSuccess: () => {
        Swal.fire('Declined!', `Visa Inquiry has been declined.`, 'success');
        refetchVisaInquiries();
        setVisaInquiryId(null);
      }
    }
  );
  const visaInquiryDeclineHandler = (visaInquiryId) => {
    if (visaInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          setVisaInquiryId(visaInquiryId);
          visaInquiryDeclineMutate(visaInquiryId);
        }
      });
    }
  };

  //action function
  const visaInquiryActionFn = (row) => {
    return Object.keys(actionableStatusMapping)?.includes(
      row.original?.inquiryStatus
    ) ? (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <BookingAction
            onCLick={() =>
              navigate('/visa-booking-list/create', {
                state: {
                  inquiryId: row?.original?.id,
                  inquiryNumber: row?.original?.inquiryNumber
                }
              })
            }
          />
          <ResponseAction
            onCLick={() => {
              navigate('/inquiry-response-visa', {
                state: {
                  selectedData: row?.original.id,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'visa-inquiry-list'
                }
              });
            }}
          />
          <DeclineAction
            onCLick={() => {
              visaInquiryDeclineHandler(row?.original?.id);
            }}
          />
        </div>
      </>
    ) : null;
  };
  const columnsData = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Request ID</span>
    }),

    columnHelper.accessor('personalInfo', {
      header: () => <span>Personal Info</span>,
      accessorFn: (row) => `${row?.name} ${row?.email} ${row?.mobileNumber}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span
              className="class-for-name text-break"
              style={{ whiteSpace: 'pre-line' }}>
              {row.original.name}
            </span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.email}
            </span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.mobileNumber}
            </span>
          </div>
        );
      }
    }),

    columnHelper.accessor('country', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('bookin gDate', {
      header: () => <span>Inquiry/Journey Date</span>,
      accessorFn: (data) =>
        `${dateFormatter(data?.dateOfInquiry)} ${dateFormatter(data?.departureDate)}`,
      cell: ({ row }) => {
        return (
          <div>
            <div>
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Inquiry Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  <i className="fa-regular fa-calendar text-secondary"></i>
                  <span>{row.original.dateOfInquiry}</span>
                </div>
              </OverlayTrigger>
            </div>
            {row.original.departureDate && (
              <div className="mt-2 d-flex justify-content-center">
                <OverlayTrigger
                  placement="top"
                  overlay={
                    <Tooltip placement="top" className="in" id="tooltip-top">
                      Preferred Journey Date
                    </Tooltip>
                  }>
                  <div className="d-flex gap-2 align-items-center">
                    <i className="text-secondary fa-solid fa-calendar"></i>
                    <span>{row.original.departureDate}</span>
                  </div>
                </OverlayTrigger>
              </div>
            )}
          </div>
        );
      }
    }),
    columnHelper.accessor('noOfTravellers', {
      header: () => <span>No Of Travellers</span>
    }),
    columnHelper.accessor('platformType', {
      header: () => <span>Platform Type</span>
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>,
      // cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
      cell: ({ row }) => (
        <div className="text-center">
          {row?.original?.remarks?.length > 0 && (
            <ViewAction
              onCLick={() => {
                setShowModal(true);
                setModalData(row?.original.remarks);
              }}
            />
          )}
        </div>
      )
    }),
    columnHelper.accessor('visaType', {
      header: () => <span>Service Type</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    }),
    columnHelper.accessor('visaModeName', {
      header: () => <span>Visa Mode</span>
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      accessorFn: (data) => `${dateFormatter(data?.nextReminderDate)} `,
      cell: ({ row }) => {
        return (
          <div>
            {row.original.nextReminderDate && (
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Next Reminder Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  <i className="fa-regular fa-calendar text-secondary"></i>
                  <span>{row.original.nextReminderDate}</span>
                </div>
              </OverlayTrigger>
            )}
          </div>
        );
      }
    }),
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>,

      cell: ({ row }) => {
        return <span>{customerTypeMapping[row.original.inquiryStatus]}</span>;
      }
    }),
    columnHelper.accessor('inquiryStatus', {
      header: () => <span className="d-block text-center ">Status</span>,
      accessorFn: (row) => `${row?.inquiryStatus} `,
      cell: ({ row }) => {
        return (
          <div className="d-flex gap-2">
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Inquiry Status
                </Tooltip>
              }>
              <span
                className={`badge text-black badge-${statusMapping[row.original.inquiryStatus] === 'Pending' ? 'warning' : row?.original.inquiryStatus === 'New' ? 'info' : 'primary'}`}>
                {statusMapping[row.original.inquiryStatus]}
              </span>
            </OverlayTrigger>
          </div>
        );
      }
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => visaInquiryActionFn(row)
    })
  ];

  const advanceSearchFields = [
    {
      name: 'requestId',
      label: 'Request ID',
      type: 'input'
    },
    {
      name: 'visaModeId',
      label: 'Visa Mode',
      type: 'select',
      options: modes
    },
    {
      name: 'countryName',
      label: 'Country',
      type: 'input'
    },
    {
      name: 'inquiryStatus',
      label: 'Inquiry Status',
      options: VisaInquiryStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'customerName',
      label: 'Booking Customer Name',
      type: 'input'
    },

    {
      name: 'fromDate',
      label: 'From Date (Inquiry Date)',
      type: 'date'
    },
    {
      name: 'toDate',
      label: 'To Date (Inquiry Date)',
      type: 'date'
    }
  ];

  const refetchVisaInquiries = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };

  useEffect(() => {
    refetchVisaInquiries();
  }, [page, size]);

  return (
    <Fragment>
      <PageTitle
        activeMenu="Visa Inquiry List"
        motherMenu="Visa Service"
        pageContent="Visa Inquiry List"
      />

      <CustomTable
        isLoading={visaInquiriesLoading}
        columns={columnsData}
        serverPagination
        fieldArray={advanceSearchFields}
        onSearch={onSubmit}
        data={allVisaInquiries?.data?.content}
        title="Visa Inquiry List"
      />

      <RemarksModal
        setShowModal={setShowModal}
        showModal={showModal}
        modalData={modalData}
      />
    </Fragment>
  );
};

export default VisaInquiryList;

