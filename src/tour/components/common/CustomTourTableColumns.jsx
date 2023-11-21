import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import {
  ActiveInactive,
  CustomCell,
  DeleteAction,
  EditAction
} from './CustomTourTableActions';

const columnHelper = createColumnHelper();

const salesChannelColumn = (row) => {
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
};

const packageActionColumn = (props) => {
  const navigate = useNavigate();
  return (
    <EditAction
      onCLick={() => {
        navigate('/package', {
          state: {
            packageId: props.getValue()
          }
        });
      }}
    />
  );
};

const durationColumn = (row) => {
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
    accessorFn: durationColumn
  }),
  columnHelper.accessor('salesChannel', {
    header: () => <span>Sales Channel</span>,
    accessorFn: salesChannelColumn
  }),
  columnHelper.accessor('isHajjUmrahPackage', {
    header: () => <span>Is Hajj/Umrah</span>,
    cell: (props) => (
      <ActiveInactive props={props} active={'Yes'} inactive={'No'} />
    )
  }),
  columnHelper.accessor('isActive', {
    header: () => <span>Status</span>,
    cell: (props) => <ActiveInactive props={props} />
  }),
  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: packageActionColumn
  })
];

const locationActionFn = ({ row }) => {
  const navigate = useNavigate();

  return (
    <>
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/location', {
              state: row?.original
            });
          }}
        />

        <DeleteAction
          apiEndpoint={`/locations`}
          title={'Location'}
          id={row?.original?.id}
          // refetch={refetch}
        />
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
    cell: (props) => <CustomCell props={props} />
  }),
  columnHelper.accessor('latitude', {
    header: () => <span>Latitude</span>
  }),
  columnHelper.accessor('longitude', {
    header: () => <span>Longitude</span>
  }),
  columnHelper.accessor('weather', {
    header: () => <span>Weather Information</span>,
    cell: (props) => <CustomCell props={props} />
  }),
  columnHelper.accessor('localCurrency', {
    header: () => <span>Local Currency</span>
  }),
  columnHelper.accessor('localLanguage', {
    header: () => <span>Local Language</span>
  }),
  columnHelper.accessor('isActive', {
    header: () => <span>Status</span>,
    cell: (props) => <ActiveInactive props={props} />
  }),
  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: locationActionFn
  })
];
