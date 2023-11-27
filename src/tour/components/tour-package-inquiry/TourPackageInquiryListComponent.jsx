import { useTourPatch, useTourQuery } from '../../tour-api/tourQueryClient';
import declineConfirmation from '../../tour-utils/swal/decline-confirmation';
import { dateFormatter } from '../../../utilities/dateFormatter';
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

const TourPackageInquiryListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const columnHelper = createColumnHelper();

  const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null);
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(!!state);
  const [queryState, setQueryState] = useState(0);

  const handleRadioChange = () => {
    setHajjUmrahPackage((state) => !state);
  };

  const status = {
    NEW: 'Pending',
    LEAD_GENERATED: 'Reminder',
    BOOKED: 'Booked'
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
              navigate('/package-booking/inquiry/create', {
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
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </div>
        </>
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
        <>
          <div className="text-break">{dateFormatter(p.getValue())}</div>
        </>
      )
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </div>
        </>
      )
    }),
    columnHelper.accessor('requirement', {
      header: () => <span>Requirement</span>
    }),
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>,
      cell: ({ row }) => {
        return (
          <div>
            <span className="class-for-name">
              {row.original.inquiryStatus === 'NEW' ? 'New' : 'Lead'}
            </span>
          </div>
        );
      }
    }),
    //
    columnHelper.accessor('inquiryStatus', {
      header: () => <span>Status</span>,
      cell: ({ row }) => {
        return (
          <div>
            <span className="class-for-name">
              {status[row.original.inquiryStatus]}
            </span>
          </div>
        );
      }
    }),

    // columnHelper.accessor('tagDescription', {
    //   header: () => <span>Description</span>,
    //   cell: (p) => (
    //     <>
    //       <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
    //         {p.getValue()}
    //       </div>
    //     </>
    //   )
    // }),
    // cell: (row) => (
    //   <td>
    //     <span>{row.name}</span> <br />
    //     <span style={{ color: '#999999' }}>{row.email}</span>
    //   </td>
    // )
    // accessorFn: durationColumn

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
      <div>
        <CustomTourTableClient
          columns={PackageInquiryColumns}
          data={packageInquiries?.content}
          title="Tour Package Inquiry List"
        />
      </div>
    </Fragment>
  );
};

export default TourPackageInquiryListComponent;
