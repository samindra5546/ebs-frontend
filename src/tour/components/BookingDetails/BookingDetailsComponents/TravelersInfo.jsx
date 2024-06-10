import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from './DetailsTable';

const TravelersInfo = ({ data = {} }) => {
  // console.log('🚀 ~ TravelersInfo ~ data:', data);
  const columnsData = [
    { key: 'name', header: () => <span>Name</span> },
    { key: 'mobileNumber', header: () => <span>Mobile Number</span> },
    { key: 'email', header: () => <span>Email</span> },
    { key: 'gender', header: () => <span>Gender</span> },
    { key: 'age', header: () => <span>Age</span> },
    { key: 'passportNid', header: () => <span>Passport/NID</span> }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  const travelersData = [
    {
      name: 'Shourov',
      mobileNumber: '01700',
      email: 'shourov@foisal.com',
      gender: 'male',
      age: 20,
      passportNid: 'DGLHA'
    },
    {
      name: 'Foisal',
      mobileNumber: '01600',
      email: 'foisal@shourov.com',
      gender: 'male',
      age: 30,
      passportNid: 'PIRJG'
    }
  ];

  return (
    <div className="mx-4">
      {travelersData && (
        <DetailsTable
          title="Travelers Info"
          columns={columns}
          data={travelersData}
          theme="regular"
        />
      )}
    </div>
  );
};

export default TravelersInfo;

