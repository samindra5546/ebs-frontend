import {
  useTourPatch,
  useTourPost,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import declineConfirmation from '../../tour-utils/swal/decline-confirmation';
import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  BookingAction,
  DeclineAction,
  ResponseAction
} from '../common/CustomTourTableActions';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import TourPageTitle from '../common/TourPageTitle';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { PACKAGE_BOOKING } from '../../constants/constants';
import TableCellLargeText from '../common/TableCellLargeText';
import { Button } from 'react-bootstrap';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { AdvanceSearchComponentForInquiry } from '../tour-inquiry/AdvanceSearchComponentForInquiry';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../common/CommonTypes';

const TourPackageInquiryListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const columnHelper = createColumnHelper();

  const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(!!state);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});
  const {
    page: page,
    size: size,
    setPage,
    setSize,
    setPagination
  } = useTourUrlPagination();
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

  const { data: inquiryNumbers } = useTourQuery(
    [searchState?.inquiryId, hajjUmrahPackage],
    `tourInquiries/inquiryNumbers/dropDown`,
    { enabled: isModalOpen },
    {
      inquiryNumber: searchState?.inquiryId,
      inquiryType: 2,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const { data: locations } = useTourQuery(
    [searchState?.location, hajjUmrahPackage],
    `tourInquiries/inquiryLocations/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { inquiryLocation: searchState?.location, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: names } = useTourQuery(
    [searchState?.name, hajjUmrahPackage],
    `tourInquiries/names/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { name: searchState?.name, inquiryType: 2, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: mobileNumbers } = useTourQuery(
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

  const { data: packageNames } = useTourQuery(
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
  } = useTourPost(
    `/tourInquiries/tourPackageInquiries/search?page=${page}&size=${size}
    &isUmrah=${hajjUmrahPackage}`,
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
    data?.package && data?.package?.length > 0
      ? (params.packageId = data?.package?.map((item) => item?.id))
      : (params.packageId = null);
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

  const refetchTourPackageInquiryList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchTourPackageInquiryList();
  }, [page, size, isSearchOn, hajjUmrahPackage]);

  const handleRadioChange = () => {
    setHajjUmrahPackage((state) => !state);
    resetForm();
  };

  // decline mutate
  const {
    mutate: tourPackageInquiryDeclineMutate,
    isLoading: tourPackageInquiryDeclineLoading
  } = useTourPatch(`tourInquiries/decline/${tourPackageInquiryId}`, {
    onSuccess: () => {
      Swal.fire(
        'Declined!',
        `Tour Package Inquiry has been declined.`,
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
          tourPackageInquiryDeclineMutate();
        }
      });
    }
  };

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
  const PackageInquiryColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>
    }),
    columnHelper.accessor('personalInfo', {
      header: () => <span>Personal Info</span>,
      accessorFn: (row) => `${row?.name} ${row?.email}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span className="class-for-name">{row.original.name}</span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.email}
            </span>
          </div>
        );
      }
    }),
    columnHelper.accessor('dateOfInquiry', {
      header: () => <span>Date of Inquiry</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    }),
    columnHelper.accessor('mobileNumber', {
      header: () => <span>Mobile</span>
    }),
    columnHelper.accessor('tourCode', {
      header: () => <span>Tour Code</span>
    }),
    columnHelper.accessor('packageName', {
      header: () => <span>Package Name</span>
    }),
    columnHelper.accessor('inquiryLocation', {
      header: () => <span>Location</span>
    }),
    //
    columnHelper.accessor('preferredJourneyDate', {
      header: () => <span>Preferred Date</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    }),
    columnHelper.accessor('requirement', {
      header: () => <span>Requirement</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    }),
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {customerTypeMapping[row.original.inquiryStatus]}
          </div>
        );
      }
    }),
    columnHelper.accessor('inquiryStatus', {
      header: () => <span>Status</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {statusMapping[row.original.inquiryStatus]}
          </div>
        );
      }
    }),

    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => tourPackageInquiryActionFn(row)
    })
  ];
  return (
    <Fragment>
      <TourPageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
        motherMenu="Dashboard"
        pageContent={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
      />
      <div className="row">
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
                  onChange={handleRadioChange}
                  defaultChecked={!state}
                  // checked={!hajjUmrahPackage}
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
                  onChange={handleRadioChange}
                  defaultChecked={!!state}
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="hajj" className="ms-2">
                  <span style={{ fontSize: '18px' }}>Hajj Package</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex justify-content-end mb-4">
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setIsModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>
      <div>
        {!tourPackageInquiriesLoading && (
          <CustomTourTableClient
            columns={PackageInquiryColumns}
            data={tourPackageInquiries?.data?.content || []}
            title="Tour Package Inquiry List"
            serverPagination={true}
          />
        )}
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
