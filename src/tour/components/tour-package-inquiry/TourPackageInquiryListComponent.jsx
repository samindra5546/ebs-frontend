import React, { Fragment, useEffect, useState } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { dateFormatter } from '../../../utilities/dateFormatter';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import {
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  BookingAction,
  DeclineAction,
  ResponseAction,
  WithToolTip,
  ViewAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { declineConfirmation } from '../../../shared/utils/swal';
import { InquiryStatuses, PACKAGE_BOOKING } from '../../constants/constants';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../common/CommonTypes';
import CustomModal from '../../../shared/components/CustomModal';

const TourPackageInquiryListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null);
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

  // const advanceSearchSchema = yup
  //   .object({
  //     inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
  //     location: yup.array().of(yup.object()).optional().nullable(),
  //     mobile: yup.array().of(yup.object()).optional().nullable(),
  //     name: yup.array().of(yup.object()).optional().nullable(),
  //     package: yup.array().of(yup.object()).optional().nullable(),
  //     status: yup.array().of(yup.object()).optional().nullable(),
  //     fromDate: yup.string().nullable().optional(),
  //     toDate: yup.string().optional().nullable()
  //   })
  //   .test({
  //     test: function (values, schema) {
  //       const nonNullFields = Object.values(values).filter((value) => {
  //         return (
  //           value !== null &&
  //           value !== undefined &&
  //           Array.isArray(value) &&
  //           value.length !== 0
  //         );
  //       });
  //       if (values.fromDate && !values.toDate) {
  //         return schema.createError({
  //           path: 'toDate',
  //           message: `'To Date' cannot be blank when 'From Date' is set`
  //         });
  //       } else if (values.toDate && !values.fromDate) {
  //         if (!values.fromDate) {
  //           return schema.createError({
  //             path: 'fromDate',
  //             message: `'From Date' cannot be blank when 'To Date' is set`
  //           });
  //         }
  //       } else if (values.fromDate && values.toDate) {
  //         let fromDate = formattedDate(values.fromDate);
  //         let toDate = formattedDate(values.toDate);
  //         if (fromDate > toDate) {
  //           return schema.createError({
  //             path: 'fromDate',
  //             message: `'From Date' cannot be larger than 'To Date'`
  //           });
  //         }
  //       } else if (nonNullFields.length === 0) {
  //         return schema.createError({
  //           path: 'search',
  //           message: 'At least one field must be filled'
  //         });
  //       }
  //       return true;
  //     }
  //   });

  // const advanceSearchDefault = {
  //   inquiryNumber: null,
  //   location: null,
  //   mobile: null,
  //   name: null,
  //   package: null,
  //   status: null,
  //   fromDate: null,
  //   toDate: null
  // };

  // const {
  //   handleSubmit,
  //   control,
  //   reset,
  //   formState: { errors }
  // } = useForm({
  //   mode: 'all',
  //   // resolver: yupResolver(advanceSearchSchema),
  //   defaultValues: advanceSearchDefault
  // });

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
    data?.inquiryId && data?.inquiryId?.length > 0
      ? (params.inquiryId = data?.inquiryId)
      : (params.inquiryId = null);
    data?.inquiryLocation && data?.inquiryLocation?.length > 0
      ? (params.location = data?.inquiryLocation)
      : (params.location = null);
    data?.mobileNumber && data?.mobileNumber?.length > 0
      ? (params.phone = data?.mobileNumber)
      : (params.phone = null);
    data?.customerName && data?.customerName?.length > 0
      ? (params.name = data?.customerName)
      : (params.name = null);
    data?.packageName && data?.packageName?.length > 0
      ? (params.holidayName = data?.packageName)
      : (params.holidayName = null);
    data?.status && data?.status?.length > 0
      ? (params.status = data?.status?.map((item) => item?.value))
      : (params.status = null);
    data?.startDate
      ? (params.startDate = new Date(data?.startDate)
          .toISOString()
          .split('T')[0])
      : (params.startDate = null);
    data?.endDate
      ? (params.endDate = new Date(data?.endDate).toISOString().split('T')[0])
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
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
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
      id: 'requirement',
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
      name: 'customerName',
      label: 'Customer Name',
      type: 'input'
    },
    {
      name: 'status',
      label: 'InquiryStatus',
      options: InquiryStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'mobileNumber',
      label: 'Mobile Number',
      type: 'input'
    },
    {
      name: 'packageName',
      label: 'Package Name',
      type: 'input'
    },

    {
      name: 'startDate',
      label: 'From Date',
      type: 'date'
    },
    {
      name: 'endDate',
      label: 'To Date',
      type: 'date'
    }
  ];

  return (
    <Fragment>
      <CustomModal
        showModal={showModal}
        onClose={() => setShowModal(false)}
        title="Requirements">
        <div className="border border-2 rounded-3 p-2 modal-data-class">
          {modalData}
        </div>
      </CustomModal>
      <PageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
        motherMenu="Dashboard"
        pageContent={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
      />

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
          fieldArray={advanceSearchFields}
          onSearch={onSubmit}
          title={
            hajjUmrahPackage
              ? 'Hajj Package Inquiry List'
              : 'Tour Package Inquiry List'
          }
          serverPagination
        />
      </div>
    </Fragment>
  );
};

export default TourPackageInquiryListComponent;
