import React, { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import {
  useGetQuery,
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  BookingAction,
  DeclineAction,
  ResponseAction,
  ViewAction,
  WithToolTip
} from '../../../shared/components/table/CustomTableActions';
import useHookForm from '../../../shared/hooks/useHookForm';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { declineConfirmation } from '../../../shared/utils/swal';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { PACKAGE_BOOKING } from '../../constants/constants';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../common/CommonTypes';
import { AdvanceSearchComponentForInquiry } from './AdvanceSearchComponentForInquiry';
import { Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';

const GeneralInquiryList = ({ isModalOpen, setIsModalOpen }) => {
  const navigate = useNavigate();
  // const [generalInquiryId, setGeneralInquiryId] = useState(null);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState('');
  const { page, size, setPage, setSize, setPagination } = useUrlPagination();
  const [searchState, setSearchState] = useState({
    inquiryId: '',
    bookingNumber: '',
    name: '',
    mobile: '',
    package: '',
    location: '',
    inquiryStatus: ''
  });
  const defaultParam = {
    isAllNull: true,
    inquiryId: null,
    inquiryLocation: null,
    mobileNumber: null,
    name: null,
    packageId: null,
    status: null,
    startDate: null,
    endDate: null
  };

  //decline mutate
  const { mutate: generalInquiryDeclineMutate } = usePatchMutation(
    `tourInquiries/decline`,
    {
      onSuccess: () => {
        Swal.fire('Declined!', `Tour Inquiry has been declined.`, 'success');
        refetchGeneralInquiryList();
        // setGeneralInquiryId(null);
      }
    }
  );
  const generalInquiryDeclineHandler = (tourInquiryId) => {
    if (tourInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          // setGeneralInquiryId(tourInquiryId);
          generalInquiryDeclineMutate({ id: tourInquiryId });
        }
      });
    }
  };

  const { data: inquiryNumbers } = useGetQuery(
    [searchState?.inquiryId],
    `tourInquiries/inquiryNumbers/dropDown`,
    { enabled: isModalOpen },
    {
      inquiryNumber: searchState?.inquiryId,
      inquiryType: 1,
      isHajjUmrah: false
    }
  );

  const { data: locations } = useGetQuery(
    [searchState?.location],
    `tourInquiries/inquiryLocations/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { inquiryLocation: searchState?.location, isHajjUmrah: false }
  );

  const { data: names } = useGetQuery(
    [searchState?.name],
    `tourInquiries/names/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { name: searchState?.name, inquiryType: 1, isHajjUmrah: false }
  );

  const { data: mobileNumbers } = useGetQuery(
    [searchState?.mobile],
    `tourInquiries/mobileNumbers/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { mobileNumber: searchState?.mobile, inquiryType: 1, isHajjUmrah: false }
  );

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      location: yup.array().of(yup.object()).optional().nullable(),
      mobile: yup.array().of(yup.object()).optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      status: yup.array().of(yup.object()).optional().nullable(),
      fromDate: yup.string().nullable().optional(),
      toDate: yup.string().optional().nullable()
    })
    .test({
      test: function (values, schema) {
        const nonNullFields = Object.values(values).filter((value) => {
          return (
            value !== null &&
            value !== undefined &&
            Array.isArray(value) &&
            value.length !== 0
          );
        });
        if (values.fromDate && !values.toDate) {
          return schema.createError({
            path: 'toDate',
            message: `'To Date' cannot be blank when 'From Date' is set`
          });
        } else if (values.toDate && !values.fromDate) {
          if (!values.fromDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be blank when 'To Date' is set`
            });
          }
        } else if (values.fromDate && values.toDate) {
          let fromDate = new Date(values.fromDate);
          let toDate = new Date(values.toDate);
          if (fromDate > toDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be larger than 'To Date'`
            });
          }
        } else if (nonNullFields.length === 0) {
          return schema.createError({
            path: 'search',
            message: 'At least one field must be filled'
          });
        }
        return true;
      }
    });

  const advanceSearchDefault = {
    inquiryNumber: null,
    location: null,
    mobile: null,
    name: null,
    status: null,
    fromDate: null,
    toDate: null
  };

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useHookForm({
    schema: advanceSearchSchema,
    defaultValues: advanceSearchDefault
  });

  const resetForm = () => {
    reset(advanceSearchDefault);
    setPage(1);
    setSize(10);
    setIsSearchOn(false);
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
          if (isSearchOn) {
            setIsModalOpen(false);
          }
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
    data?.inquiryNumber && data?.inquiryNumber?.length > 0
      ? (params.inquiryId = data?.inquiryNumber?.map((item) => item?.id))
      : (params.inquiryId = null);
    data?.location && data?.location?.length > 0
      ? (params.inquiryLocation = data?.location?.map((item) => item?.value))
      : (params.inquiryLocation = null);
    data?.mobile && data?.mobile?.length > 0
      ? (params.mobileNumber = data?.mobile?.map((item) => item?.value))
      : (params.mobileNumber = null);
    data?.name && data?.name?.length > 0
      ? (params.name = data?.name?.map((item) => item?.value))
      : (params.name = null);
    data?.status && data?.status?.length > 0
      ? (params.status = data?.status?.map((item) => item?.value))
      : (params.status = null);
    data?.fromDate
      ? (params.startDate = new Date(data?.fromDate).toISOString())
      : (params.startDate = null);
    data?.toDate
      ? (params.endDate = new Date(data?.toDate).toISOString())
      : (params.endDate = null);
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
  }, [page, size, isSearchOn]);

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
                <div className="d-flex gap-2 align-items-center">
                  <i className="fa-regular fa-calendar text-secondary"></i>
                  <span>{dateFormatter(row.original.dateOfInquiry)}</span>
                </div>
              </WithToolTip>
            </div>
            <div className="mt-2">
              <WithToolTip text="Preferred Journey Date">
                <div className="d-flex gap-2 align-items-center">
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
          <div className="d-flex gap-2 align-items-center">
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
        <div>
          {row?.original?.requirement?.length > 0 && (
            <ViewAction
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
      key: 'inquiry Status',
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

  const AdvanceSearchFields = [
    {
      name: 'inquiryNumber',
      options: inquiryNumbers,
      label: "Inquiry ID",
      type: 'search'
    },
  ]

  return (
    <Fragment>
      <Modal
        show={showModal}
        size="lg"
        data
        onEscapeKeyDown={() => setShowModal(false)}>
        <Modal.Header>
          <Modal.Title>Requirement</Modal.Title>
          <IoIosCloseCircleOutline
            onClick={() => setShowModal(false)}
            style={{
              width: '32px',
              height: '32px',
              color: 'red',
              cursor: 'pointer'
            }}
          />
        </Modal.Header>
        <Modal.Body
          className="modal-body-scrollable "
          style={{
            maxHeight: 'calc(100vh - 200px)',
            overflowY: 'auto',
            overflowX: 'hidden',
            width: '100%',
            whiteSpace: 'normal',
            wordWrap: 'break-word'
          }}>
          <div className="border border-2 rounded-3 p-2">{modalData}</div>
        </Modal.Body>
      </Modal>
      <CustomTable
        isLoading={generalInquiriesLoading}
        columns={generalInquiryColumn}
        data={allGeneralInquiries?.data?.content}
        title="General Inquiry List"
        serverPagination
      />

      <AdvanceSearchComponentForInquiry
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        setSearchState={setSearchState}
        isTour={false}
        packageNames={null}
        inquiryNumbers={inquiryNumbers}
        inquiryLocations={locations}
        customerNames={names}
        contactNumbers={mobileNumbers}
        control={control}
        resetForm={resetForm}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        errors={errors}
      />
    </Fragment>
  );
};

export default GeneralInquiryList;
