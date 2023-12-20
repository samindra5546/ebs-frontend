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
import { Button } from 'react-bootstrap';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { AdvanceSearchComponentForInquiry } from '../tour-inquiry/AdvanceSearchComponentForInquiry';

const TourPackageInquiryListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const columnHelper = createColumnHelper();

  const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(!!state);
  const [queryState, setQueryState] = useState(0);
  const [inquiryId, setInquiryId] = useState(null);
  const [inquiryLocation, setInquiryLocation] = useState(null);
  const [inquiryStatus, setInquiryStatus] = useState(null);
  const [name, setName] = useState(null);
  const [mobileNumber, setMobileNumber] = useState(null);
  const [packageName, setPackageName] = useState(null);
  const [searchedResult, setSearchedResult] = useState([]);
  const [isSearchOn, setIsSearchOn] = useState(false);

  const { data: inquiryNumbers } = useTourQuery(
    [inquiryId, hajjUmrahPackage],
    `tourInquiries/inquiryNumbers/dropDown`,
    {},
    { inquiryNumber: inquiryId, inquiryType: 2, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: locations } = useTourQuery(
    [inquiryLocation, hajjUmrahPackage],
    `tourInquiries/inquiryLocations/dropDown`,
    {},
    { inquiryLocation: inquiryLocation, isHajjUmrah: hajjUmrahPackage }
  );
  const inquiryLocations = locations?.map((item) => ({
    label: item,
    value: item
  }));

  const { data: names } = useTourQuery(
    [name, hajjUmrahPackage],
    `tourInquiries/names/dropDown`,
    {},
    { name: name, inquiryType: 2, isHajjUmrah: hajjUmrahPackage }
  );

  const customerNames = names?.map((item) => ({
    label: item,
    value: item
  }));

  const { data: mobileNumbers } = useTourQuery(
    [mobileNumber, hajjUmrahPackage],
    `tourInquiries/mobileNumbers/dropDown`,
    {},
    {
      mobileNumber: mobileNumber,
      inquiryType: 2,
      isHajjUmrah: hajjUmrahPackage
    }
  );
  const contactNumbers = mobileNumbers?.map((item) => ({
    label: item,
    value: item
  }));

  const { data: packageNames } = useTourQuery(
    [packageName, hajjUmrahPackage],
    `tourPackages/packageNames/DropDown`,
    {},
    {
      mobileNumber: packageName,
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
          return value !== null && value !== undefined;
        });
        if (values.fromDate && !values.toDate) {
          return schema.createError({
            path: 'toDate',
            message: 'To Date cannot be blank when from Date is set'
          });
        } else if (values.toDate && !values.fromDate) {
          if (!values.fromDate) {
            return schema.createError({
              path: 'fromDate',
              message: 'From Date cannot be blank when To Date is set'
            });
          }
        } else if (values.fromDate && values.toDate) {
          let fromDate = new Date(values.fromDate);
          let toDate = new Date(values.toDate);
          if (fromDate > toDate) {
            return schema.createError({
              path: 'fromDate',
              message: 'From Date cannot be larger than To Date'
            });
          }
        } else if (nonNullFields.length === 0) {
          return schema.createError({
            path: 'search',
            message: ' At least one field must be filled'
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
    setSearchedResult([]);
    setIsSearchOn(false);
  };

  const { mutate } = useTourPost(
    `/tourInquiries/tourPackageInquiries/search?page=${1}&size=${1000}
    &isUmrah=${hajjUmrahPackage}`,
    {
      onSuccess: (data) => {
        setIsModalOpen(false);
        setSearchedResult(data?.data?.content);
      }
    }
  );
  const onSubmit = (data) => {
    const searchParam = {};
    data?.inquiryNumber
      ? (searchParam.inquiryId = data?.inquiryNumber?.map((item) => item?.id))
      : (searchParam.inquiryId = null);
    data?.location
      ? (searchParam.inquiryLocation = data?.location?.map(
          (item) => item?.value
        ))
      : (searchParam.inquiryLocation = null);
    data?.mobile
      ? (searchParam.mobileNumber = data?.mobile?.map((item) => item?.value))
      : (searchParam.mobileNumber = null);
    data?.name
      ? (searchParam.name = data?.name?.map((item) => item?.value))
      : (searchParam.name = null);
    data?.package
      ? (searchParam.packageId = data?.package?.map((item) => item?.id))
      : (searchParam.packageId = null);
    data?.status
      ? (searchParam.status = data?.status?.map((item) => item?.value))
      : (searchParam.status = null);
    data?.fromDate
      ? (searchParam.startDate = new Date(data?.fromDate).toISOString())
      : (searchParam.startDate = null);
    data?.toDate
      ? (searchParam.endDate = new Date(data?.toDate).toISOString())
      : (searchParam.endDate = null);
    mutate(searchParam);
    setIsSearchOn(true);
  };

  const handleRadioChange = () => {
    setHajjUmrahPackage((state) => !state);
    setIsSearchOn(false);
    setSearchedResult([]);
  };

  const customerTypes = {
    New: 'Pending',
    Lead: 'Reminder',
    Declined: 'Declined',
    Closed: 'Closed',
    Booked: 'Booked'
  };

  useEffect(() => {
    setQueryState((state) => state + 1);
  }, [hajjUmrahPackage]);

  const {
    data: packageInquiries,
    isLoading: allPackageInquiriesLoading,
    refetch: tourPackageRefetch
  } = useTourQuery(
    ['packageQueryManual', queryState],
    `/tourInquiries/getAllInquiriesByInquiryFor?page=${1}&size=${1000}&isUmrah=${hajjUmrahPackage}`
  );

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
      tourPackageRefetch();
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
    ) : (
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
    );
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
      header: () => <span>Requirement</span>
    }),
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name  d-flex gap-1 justify-content-center">
            {customerTypes[row.original.inquiryStatus]}
          </div>
        );
      }
    }),
    //
    columnHelper.accessor('inquiryStatus', {
      header: () => <span>Status</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name  d-flex gap-1 justify-content-center">
            {row.original.inquiryStatus}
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
                  // checked={hajjUmrahPackage}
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
        <AdvanceSearchComponentForInquiry
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          setInquiryId={setInquiryId}
          setInquiryLocation={setInquiryLocation}
          setMobileNumber={setMobileNumber}
          setName={setName}
          setPackageName={setPackageName}
          setInquiryStatus={setInquiryStatus}
          isTour={true}
          isHajj={hajjUmrahPackage}
          packageNames={packageNames}
          inquiryNumbers={inquiryNumbers}
          inquiryLocations={inquiryLocations}
          customerNames={customerNames}
          contactNumbers={contactNumbers}
          control={control}
          resetForm={resetForm}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          errors={errors}
        />
        {!allPackageInquiriesLoading && (
          <CustomTourTableClient
            columns={PackageInquiryColumns}
            data={isSearchOn ? searchedResult : packageInquiries?.content}
            title="Tour Package Inquiry List"
          />
        )}
      </div>
    </Fragment>
  );
};

export default TourPackageInquiryListComponent;
