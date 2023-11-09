import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import { ActiveInactive, EditAction } from './TableActionComponent';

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

const actionCell = (props) => {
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
    cell: actionCell
  })
];


