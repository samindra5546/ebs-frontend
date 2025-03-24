import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import CustomModal from '../../../shared/components/CustomModal';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  BookingAction,
  DeclineAction,
  ResponseAction,
  ViewAction,
  WithToolTip
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { declineConfirmation } from '../../../shared/utils/swal';
import {
  dateFormatter,
  formatDateOnly
} from '../../../utilities/dateFormatter';
import { InquiryStatuses, PACKAGE_BOOKING } from '../../constants/constants';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../common/CommonTypes';

const GeneralInquiryList = () => {
  const navigate = useNavigate();
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState('');

  const { page, size, setPage, setSize, setPagination } = useUrlPagination();

  const defaultParam = {
    inquiryId: null,
    location: null,
    phone: null,
    name: null,
    status: null,
    startDate: null,
    endDate: null
  };

  //decline mutate
  const { mutate: generalInquiryDeclineMutate } = usePatchMutation(
    `tourInquiries/decline`,
    {
      onSuccess: () => {
        Swal.fire('Declined!', `Holiday Inquiry has been declined.`, 'success');
        refetchGeneralInquiryList();
      }
    }
  );
  const generalInquiryDeclineHandler = (tourInquiryId) => {
    if (tourInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          generalInquiryDeclineMutate({ id: tourInquiryId });
        }
      });
    }
  };

  const {
    mutate,
    data: allGeneralInquiries,
    isLoading: generalInquiriesLoading
  } = usePostMutation(
    `/tourInquiries/generalInquiries/search`,
    {
      isDisableToaster: true,
      onSuccess: (data) => {
        if (data?.data) {
          const { content, ...rest } = data.data;
          setPagination(rest);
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
  const onSubmit = (data) => {
    const params = {};
    params.inquiryId = data?.inquiryId ?? null;
    params.location = data?.inquiryLocation ?? null;
    params.phone = data?.mobileNumber ?? null;
    params.name = data?.customerName ?? null;
    params.status =
      data?.status?.length > 0 ? data.status.map((item) => item?.value) : null;
    params.startDate = data?.startDate ? formatDateOnly(data.startDate) : null;
    params.endDate = data?.endDate ? formatDateOnly(data.endDate) : null;

    setIsSearchOn(true);
    setSearchParam(params);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  const refetchGeneralInquiryList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchGeneralInquiryList();
  }, [page, size]);

  //action function
  const generalInquiryActionFn = (row) => {
    return Object.keys(actionableStatusMapping)?.includes(
      row.original?.inquiryStatus
    ) ? (
      <>
        <div className="d-flex gap-2 justify-content-center">
          <BookingAction
            onCLick={() =>
              navigate(PACKAGE_BOOKING, {
                state: {
                  inquiryId: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'generalInquiry'
                }
              })
            }
          />
          <ResponseAction
            onCLick={() =>
              navigate('/inquiry-response', {
                state: {
                  selectedData: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'generalInquiry'
                }
              })
            }
          />
          <DeclineAction
            onCLick={() => {
              generalInquiryDeclineHandler(row?.original.tourInquiryId);
            }}
          />
        </div>
      </>
    ) : null;
  };

  const columnsData = [
    {
      key: 'inquiryNumber',
      header: () => <span>Inquiry ID</span>,
      cell: ({ row }) => {
        return <div className="">{row.original.inquiryNumber}</div>;
      }
    },
    {
      key: 'tagIdentifier',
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
    },
    {
      key: 'dateOf Inquiry',
      header: () => <span>Dates</span>,
      accessorFn: (data) =>
        `${dateFormatter(data?.dateOfInquiry)} ${dateFormatter(data?.preferredJourneyDate)}`,
      cell: ({ row }) => {
        return (
          <div>
            <div>
              <WithToolTip text="Inquiry Date">
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  <i className="fa-regular fa-calendar text-secondary"></i>
                  <span>{dateFormatter(row.original.dateOfInquiry)}</span>
                </div>
              </WithToolTip>
            </div>
            <div className="mt-2">
              <WithToolTip text="Preferred Journey Date">
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  <i className="fa-solid text-warning fa-person-walking-luggage"></i>

                  <span>
                    {dateFormatter(row.original.preferredJourneyDate)}
                  </span>
                </div>
              </WithToolTip>
            </div>
          </div>
        );
      }
    },
    {
      key: 'inquiryLocation',
      header: () => <span>Destination</span>,
      cell: ({ row }) => {
        return <div className="">{row.original.inquiryLocation}</div>;
      }
    },
    {
      key: 'platformType',
      header: () => <span>Platform type</span>,
      cell: ({ row }) => {
        return <div className="">{row.original.platformType}</div>;
      }
    },
    {
      key: 'customerLocation',
      header: () => <span>Leaving From</span>,
      cell: ({ row }) => {
        return <div className="">{row.original.customerLocation}</div>;
      }
    },
    {
      key: 'nextReminderDate',
      header: () => <span>Next Reminder Date</span>,
      accessorFn: (data) => dateFormatter(data?.nextReminderDate),
      cell: ({ row }) => (
        <WithToolTip text="Next Reminder Date">
          <div className="d-flex gap-2 align-items-center justify-content-center">
            {row.original.nextReminderDate && (
              <i className="fa-regular fa-calendar text-secondary"></i>
            )}

            <span>{dateFormatter(row.original.nextReminderDate)}</span>
          </div>
        </WithToolTip>
      )
    },
    {
      key: 'requirement',
      header: () => <span>Requirement</span>,
      cell: ({ row }) => (
        <div className="text-center">
          {row?.original?.requirement?.length > 0 && (
            <ViewAction
              label={'Requirement'}
              onCLick={() => {
                setShowModal(true);
                setModalData(row?.original.requirement);
              }}
            />
          )}
        </div>
      )
    },
    {
      key: ' customerTypes',
      header: () => <span>Customer Type</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {customerTypeMapping[row.original.inquiryStatus]}
          </div>
        );
      }
    },
    {
      key: 'inquiryStatus',
      header: () => <span className="d-block text-center ">Status</span>,
      cell: ({ row }) => {
        return (
          <div className="d-flex gap-2">
            <WithToolTip text="Status">
              <span
                className={`badge light badge-${statusMapping[row.original.inquiryStatus] === 'Pending' ? 'warning' : 'info'}`}>
                {statusMapping[row.original.inquiryStatus]}
              </span>
            </WithToolTip>
          </div>
        );
      }
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => generalInquiryActionFn(row)
    }
  ];

  const { columnData: generalInquiryColumn } = useTableColumn({ columnsData });

  const advanceSearchFields = [
    {
      name: 'inquiryId',
      label: 'Inquiry ID',
      type: 'input'
    },
    {
      name: 'inquiryLocation',
      label: 'Inquiry Location',
      type: 'input'
    },
    {
      name: 'status',
      label: 'Inquiry Status',
      options: InquiryStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'customerName',
      label: 'Customer Name',
      type: 'input'
    },
    {
      name: 'mobileNumber',
      label: 'Mobile Number',
      type: 'input'
    },

    {
      name: 'startDate',
      label: 'From Date (Inquiry Date)',
      type: 'date'
    },
    {
      name: 'endDate',
      label: 'To Date (Inquiry Date)',
      type: 'date'
    }
  ];

  return (
    <>
      <CustomModal
        showModal={showModal}
        onClose={() => setShowModal(false)}
        title="Requirements">
        <div className="border border-2 rounded-3 p-2 modal-data-class">
          {modalData}
        </div>
      </CustomModal>

      <PageTitle
        activeMenu="General Inquiries"
        motherMenu="Holiday Inquiry"
        pageContent="General Inquiries"
      />

      <div className="row">
        <div className="col-lg-12">
          <CustomTable
            isLoading={generalInquiriesLoading}
            columns={generalInquiryColumn}
            serverPagination
            fieldArray={advanceSearchFields}
            onSearch={onSubmit}
            data={allGeneralInquiries?.data?.content}
            title="General Inquiry List"
          />
        </div>
      </div>
    </>
  );
};

export default GeneralInquiryList;

