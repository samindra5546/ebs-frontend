import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import { dateFormatter } from '../../../utilities/dateFormatter';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import {
  useGetQuery,
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  BookingAction,
  DeclineAction,
  ResponseAction,
  WithToolTip
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { formattedDate } from '../../../shared/utils/dateFormatter';
import { declineConfirmation } from '../../../shared/utils/swal';
import { PACKAGE_BOOKING } from '../../constants/constants';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../common/CommonTypes';
import { AdvanceSearchComponentForInquiry } from '../tour-inquiry/AdvanceSearchComponentForInquiry';
import { Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';

const TourPackageInquiryListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(false);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState('');
  const [searchParam, setSearchParam] = useState({});
  const {
    page: page,
    size: size,
    setPage,
    setSize,
    setPagination
  } = useUrlPagination();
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

  const { data: inquiryNumbers } = useGetQuery(
    [searchState?.inquiryId, hajjUmrahPackage],
    `tourInquiries/inquiryNumbers/dropDown`,
    { enabled: isModalOpen },
    {
      inquiryNumber: searchState?.inquiryId,
      inquiryType: 2,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const { data: locations } = useGetQuery(
    [searchState?.location, hajjUmrahPackage],
    `tourInquiries/inquiryLocations/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { inquiryLocation: searchState?.location, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: names } = useGetQuery(
    [searchState?.name, hajjUmrahPackage],
    `tourInquiries/names/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { name: searchState?.name, inquiryType: 2, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: mobileNumbers } = useGetQuery(
    [searchState?.mobile, hajjUmrahPackage],
    `tourInquiries/mobileNumbers/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    {
      mobileNumber: searchState?.mobile,
      inquiryType: 2,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const { data: packageNames } = useGetQuery(
    [searchState?.package, hajjUmrahPackage],
    `tourPackages/packageNames/DropDown`,
    { enabled: isModalOpen },
    {
      packageName: searchState?.package,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      location: yup.array().of(yup.object()).optional().nullable(),
      mobile: yup.array().of(yup.object()).optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      package: yup.array().of(yup.object()).optional().nullable(),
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
          let fromDate = formattedDate(values.fromDate);
          let toDate = formattedDate(values.toDate);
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
    package: null,
    status: null,
    fromDate: null,
    toDate: null
  };

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(advanceSearchSchema),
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
    data: tourPackageInquiries,
    isLoading: tourPackageInquiriesLoading
  } = usePostMutation(
    `/tourInquiries/tourPackageInquiries/search`,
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
        isUmrah: hajjUmrahPackage,
        page,
        size
      }
    }
  );

  //TODO:: change dateTime to date only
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
    data?.package && data?.package?.length > 0
      ? (params.packageId = data?.package?.map((item) => item?.id))
      : (params.packageId = null);
    data?.status && data?.status?.length > 0
      ? (params.status = data?.status?.map((item) => item?.value))
      : (params.status = null);
    data?.fromDate
      ? (params.startDate = new Date(
          moment(data?.fromDate).startOf('days').toISOString()
        ))
      : (params.startDate = null);
    data?.toDate
      ? (params.endDate = new Date(
          moment(data?.toDate).add(1, 'days').startOf('day').toISOString()
        ))
      : (params.endDate = null);
    setIsSearchOn(true);
    setSearchParam(params);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  const refetchTourPackageInquiryList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchTourPackageInquiryList();
  }, [page, size, isSearchOn, hajjUmrahPackage]);

  // decline mutate
  const {
    mutate: tourPackageInquiryDeclineMutate,
    isLoading: tourPackageInquiryDeclineLoading
  } = usePatchMutation(`tourInquiries/decline`, {
    onSuccess: () => {
      Swal.fire(
        'Declined!',
        hajjUmrahPackage
          ? 'Hajj Package Inquiry has been declined '
          : 'Tour Package Inquiry has been declined',
        'success'
      );
      refetchTourPackageInquiryList();
      setTourPackageInquiryId(null);
    }
  });
  const tourPackageInquiryDeclineHandler = (tourInquiryId) => {
    if (tourInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          setTourPackageInquiryId(tourInquiryId);
          tourPackageInquiryDeclineMutate({ id: tourInquiryId });
        }
      });
    }
  };

  const handleHajjUmrahMode = (value) => {
    localStorage.setItem('__tour_package_inquiry_filter_by_hajj__', value);
    setPagination({ pageNumber: 1 });
    setHajjUmrahPackage(value);
  };

  useEffect(() => {
    const isHajjMode = localStorage.getItem(
      '__tour_package_inquiry_filter_by_hajj__'
    );
    setHajjUmrahPackage(!!JSON.parse(isHajjMode));
  }, []);

  //action function
  const tourPackageInquiryActionFn = (row) => {
    return tourPackageInquiryDeclineLoading &&
      tourPackageInquiryId === row?.original.tourInquiryId ? (
      <Loader roleDeleteLoading />
    ) : Object.keys(actionableStatusMapping)?.includes(
        row.original?.inquiryStatus
      ) ? (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <BookingAction
            onCLick={() =>
              navigate(PACKAGE_BOOKING, {
                state: {
                  inquiryId: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'tourPackageInquiry'
                }
              })
            }
          />
          <ResponseAction
            onCLick={() => {
              navigate('/inquiry-response', {
                state: {
                  selectedData: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'tourPackageInquiry'
                }
              });
            }}
          />
          <DeclineAction
            onCLick={() => {
              tourPackageInquiryDeclineHandler(row?.original.tourInquiryId);
            }}
          />
        </div>
      </>
    ) : null;
  };
  const columnsData = [
    {
      id: 'inquiryNumber',
      header: () => <span>Inquiry ID</span>,
      accessorFn: (row) => `${row?.inquiryNumber}`,
      cell: ({ row }) => {
        return <div>{row.original.inquiryNumber}</div>;
      }
    },
    {
      id: 'personalInfo',
      header: () => <span>Personal Info</span>,
      accessorFn: (row) => `${row?.name} ${row?.email} ${row?.mobileNumber}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span className="class-for-name">{row.original.name}</span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.email}
            </span>
            <span className="class-for-name">{row.original.mobileNumber}</span>
          </div>
        );
      }
    },
    {
      id: 'dateOf Inquiry',
      header: () => <span>Inquiry Date/Preferred Date</span>,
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
      id: 'tourCode',
      header: () => <span>Tour Code</span>,
      accessorFn: (row) => `${row?.tourCode} `,
      cell: ({ row }) => {
        return <div>{row.original.tourCode}</div>;
      }
    },
    {
      id: 'packageName',
      header: () => <span>Package Name</span>,
      accessorFn: (row) => `${row?.packageName} `,
      cell: ({ row }) => {
        return <div>{row.original.packageName}</div>;
      }
    },
    {
      id: 'inquiryLocation',
      header: () => <span>Location</span>,
      cell: ({ row }) => {
        return <div>{row.original.inquiryLocation}</div>;
      }
    },
    //
    {
      id: 'nextReminderDate',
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
      id: 'requirement',
      header: () => <span>Requirement</span>,
      cell: ({ row }) => (
        <div>
          {row?.original.requirement.length > 0 && (
            <i
              style={{
                cursor: 'pointer'
              }}
              onClick={() => {
                setShowModal(true);
                setModalData(row?.original.requirement);
              }}
              className="fa-solid text-warning fa-eye d-flex justify-content-center"></i>
          )}
        </div>
      )
    },
    {
      id: 'customerTypes',
      header: () => <span>Customer Type</span>,
      accessorFn: (row) => `${customerTypeMapping[row.inquiryStatus]}`,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {customerTypeMapping[row.original.inquiryStatus]}
          </div>
        );
      }
    },
    {
      id: 'inquiry Status',
      header: () => <span className="d-block text-center ">Status</span>,
      accessorFn: (row) => `${statusMapping[row.inquiryStatus]}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex gap-2">
            <WithToolTip text="Status">
              <span
                className={`badge light badge-${statusMapping[row.original.inquiryStatus] === 'Pending' ? 'warning' : statusMapping[row.original.inquiryStatus] == 'Declined' ? 'danger' : 'info'}`}>
                {statusMapping[row.original.inquiryStatus]}
              </span>
            </WithToolTip>
          </div>
        );
      }
    },

    {
      id: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => tourPackageInquiryActionFn(row)
    }
  ];

  const { columnData: tourPackageInquiryColumn } = useTableColumn({
    columnsData
  });

  useEffect(() => {
    state && handleHajjUmrahMode(state.isHajj);
  }, []);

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
      <PageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
        motherMenu="Dashboard"
        pageContent={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
      />
      {/* <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <div className="mb-2">
                <input
                  id="tour"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={false}
                  onChange={() => handleHajjUmrahMood(false)}
                  checked={!hajjUmrahPackage}
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="tour" className="ms-2 me-3">
                  <span style={{ fontSize: '18px' }}>Tour Package</span>
                </label>

                <input
                  id="hajj"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={true}
                  onChange={() => handleHajjUmrahMood(true)}
                  checked={hajjUmrahPackage}
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="hajj" className="ms-2">
                  <span style={{ fontSize: '18px' }}>Hajj Package</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div> */}
      <div className="d-flex justify-content-end mb-4">
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setIsModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>

      <Tabs
        onSelect={(eventKey) => handleHajjUmrahMode(eventKey === 'hajj')}
        activeKey={hajjUmrahPackage ? 'hajj' : 'tour'}
        className="custom-tab border-0 ps-2">
        <Tab title="Tour Package" eventKey="tour"></Tab>
        <Tab title="Hajj Package" eventKey="hajj"></Tab>
      </Tabs>

      <div>
        <CustomTable
          isLoading={tourPackageInquiriesLoading}
          columns={tourPackageInquiryColumn}
          data={tourPackageInquiries?.data?.content}
          title={
            hajjUmrahPackage
              ? 'Hajj Package Inquiry List'
              : 'Tour Package Inquiry List'
          }
          serverPagination={true}
        />

        <AdvanceSearchComponentForInquiry
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          setSearchState={setSearchState}
          isTour={true}
          isHajj={hajjUmrahPackage}
          packageNames={packageNames}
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
      </div>
    </Fragment>
  );
};

export default TourPackageInquiryListComponent;
