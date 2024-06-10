import { Tab, Tabs } from 'react-bootstrap';
import { DataTable } from '../Tour/DataTable';

const InvoiceHajjUmrahHistory = ({ previewData = {} }) => {
  const tables = [
    {
      title: 'Booking Info',
      headers: [
        'Booking Id',
        'Booking Date',
        'Package Name',
        'Package Code',
        'Name',
        'Mobile Number'
      ],
      dataKeys: [
        'bookingNumber',
        'bookingDate',
        'packageName',
        'packageCode',
        'name',
        'mobileNumber'
      ]
    },
    {
      title: 'Additional Info',
      headers: [
        'Email',
        'Address',
        'Package Mode',
        'Travel Mode',
        'No Of Nights',
        'No Of Days'
      ],
      dataKeys: [
        'email',
        'address',
        'packageMode',
        'travelMode',
        'noOfNights',
        'noOfDays'
      ]
    },
    {
      title: 'Travel Info',
      headers: [
        'Journey Date',
        'No Of Adults',
        'No Of Childs',
        'No Of Travellers',
        'Tour Direction',
        'Tour Package Id'
      ],
      dataKeys: [
        'journeyDate',
        'noOfAdults',
        'noOfChilds',
        'noOfTravellers',
        'tourDirection',
        'tourPackageId'
      ]
    }
  ];

  return (
    <Tabs id="uncontrolled-tab-example" className="mb-3 custom-tab">
      <Tab key={1} eventKey={0 + 1} title={'Hajj & Umrah Booking'}>
        {tables.map((table, index) => (
          <DataTable
            key={index}
            title={table.title}
            headers={table.headers}
            data={table.dataKeys.map((key) => previewData[key])}
          />
        ))}
      </Tab>
    </Tabs>
  );
};

export default InvoiceHajjUmrahHistory;
