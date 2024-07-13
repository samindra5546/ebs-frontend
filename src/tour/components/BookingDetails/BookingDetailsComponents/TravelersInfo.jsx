import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from './DetailsTable';

const TravelersInfo = ({ data = [] }) => {
  const columnsData = [
    { key: 'name', header: () => <span>Name</span> },
    { key: 'mobileNumber', header: () => <span>Mobile Number</span> },
    { key: 'email', header: () => <span>Email</span> },
    { key: 'gender', header: () => <span>Gender</span> },
    { key: 'age', header: () => <span>Age</span> },
    { key: 'passportNid', header: () => <span>Passport/NID</span> }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  return (
    Array.isArray(data) &&
    data.length > 0 && (
      <div className="mx-4 no-break-in-print-mode break-avoid">
        <DetailsTable
          title="Travelers Info"
          columns={columns}
          data={data?.map((traveller) => ({
            name: traveller?.name,
            mobileNumber: traveller?.mobile,
            email: traveller?.email,
            gender: traveller?.gender,
            age: traveller?.age,
            passportNid: traveller?.identityInfo
          }))}
          theme="regular"
        />
      </div>
    )
  );
};

export default TravelersInfo;

