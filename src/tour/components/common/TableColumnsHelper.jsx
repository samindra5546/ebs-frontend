import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';

const columnHelper = createColumnHelper();

const salesChannelAccessorFn = (row) => {
  if (row.salesChannel == 1) {
    return 'Front Office';
  } else if (row.salesChannel == 2) {
    return 'Back Office';
  } else if (row.salesChannel == 3) {
    return 'Both';
  } else if (row.salesChannel == 4) {
    return 'B2B';
  } else if (row.salesChannel == 5) {
    return 'Mobile';
  } else if (row.salesChannel == 6) {
    return 'All';
  }
  // else {
  // 	return row.salesChannel
  // }
};

const isHajjUmrahPackageCell = (props) => {
  if (props.getValue()) {
    return (
      <div className="d-flex align-items-center">
        <i className="fa fa-circle text-success me-1"></i> Yes
      </div>
    );
  } else {
    return (
      <div className="d-flex align-items-center">
        <i className="fa fa-circle text-danger me-1"></i> No
      </div>
    );
  }
};

const isActiveCell = (props) => {
  if (props.getValue()) {
    return <span style={{ color: '#009D81' }}>Active</span>;
  } else {
    return <span style={{ color: '#FF2E74' }}>Inactive</span>;
  }
};

const actionCell = (props) => {
  const navigate = useNavigate();
  return (
    <div
      className="d-flex gap-1 justify-content-center "
      onClick={() => {
        navigate('/package', {
          state: {
            packageId: props.getValue()
          }
        });
      }}>
      <button className="btn btn-primary shadow btn-xs sharp me-1">
        <i className="fas fa-pencil-alt"></i>
      </button>
    </div>
  );
};

const durationAccessorFn = (row) => {
  if (row.packageMode == 'Activity Based') {
    return row.activityDuration + ' hr';
  }

  if (row.packageMode == 'Night Stay') {
    return row.noOfNights + ' nights, ' + row.noOfDays + ' days';
  }
};

export const PackageListColumns = [
  columnHelper.accessor('packageCode', {
    header: () => <span>Package Code</span>
  }),
  columnHelper.accessor('location', {
    header: () => <span>Location</span>
  }),
  columnHelper.accessor('packageName', {
    header: () => <span>Package Name</span>
  }),
  columnHelper.accessor('tourDirection', {
    header: () => <span>Tour Direction</span>
  }),
  columnHelper.accessor('category', {
    header: () => <span>Category</span>
  }),
  columnHelper.accessor('packageMode', {
    header: () => <span>Package Mode</span>
  }),
  columnHelper.accessor('travelMode', {
    header: () => <span>Tour Mode</span>
  }),

  columnHelper.accessor('activityDuration', {
    header: () => <span>Duration</span>,
    accessorFn: durationAccessorFn
  }),
  columnHelper.accessor('salesChannel', {
    header: () => <span>Sales Channel</span>,
    accessorFn: salesChannelAccessorFn
  }),
  columnHelper.accessor('isHajjUmrahPackage', {
    header: () => <span>Is Hajj/Umrah</span>,
    cell: isHajjUmrahPackageCell
  }),
  columnHelper.accessor('isActive', {
    header: () => <span>Status</span>,
    cell: isActiveCell
  }),
  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: actionCell
  })
];

// const locationActionFn = (row) => {
//   const navigate = useNavigate();
//   return (
//     <div
//       className="d-flex gap-1 justify-content-center "
//       onClick={() => {
//         navigate('/location', {
//           state: {
//             data: row
//           }
//         });
//       }}>
//       <button className="btn btn-primary shadow btn-xs sharp me-1">
//         <i className="fas fa-pencil-alt"></i>
//       </button>
//     </div>
//   );
// };

const locationActionFn = (row) => {
  const navigate = useNavigate();

  return (
    <>
      <div className="d-flex gap-1 justify-content-center">
        <button
          onClick={() => {
            navigate('/location');
          }}
          className="btn btn-primary shadow btn-xs sharp me-1">
          <i className="fas fa-pencil-alt"></i>
        </button>

        <button
          className="btn btn-danger shadow btn-xs sharp"
          // onClick={() => {
          //   deleteHandler(item)
          // }}
        >
          <i className="fa fa-trash"></i>
        </button>
      </div>
    </>
  );
};

export const LocationColumns = [
  columnHelper.accessor('locationName', {
    header: () => <span>Location Name</span>
  }),
  columnHelper.accessor('countryName', {
    header: () => <span>Country</span>
  }),
  columnHelper.accessor('description', {
    header: () => <span>Description</span>,
    cell: (p) => (
      <>
        <div
          className="text-break"
          style={{ whiteSpace: 'pre-line', maxHeight: '100px' }}>
          {' '}
          {p.getValue()}{' '}
        </div>
      </>
    )
  }),
  columnHelper.accessor('latitude', {
    header: () => <span>Latitude</span>
  }),
  columnHelper.accessor('longitude', {
    header: () => <span>Longitude</span>
  }),
  columnHelper.accessor('weather', {
    header: () => <span>Weather Information</span>
  }),
  columnHelper.accessor('localCurrency', {
    header: () => <span>Local Currency</span>
  }),
  columnHelper.accessor('localLanguage', {
    header: () => <span>Local Language</span>
  }),
  columnHelper.accessor('isActive', {
    header: () => <span>Status</span>,
    cell: (props) => (
      <>
        {props.getValue() ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )}
      </>
    )
  }),
  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: locationActionFn
  })
];
