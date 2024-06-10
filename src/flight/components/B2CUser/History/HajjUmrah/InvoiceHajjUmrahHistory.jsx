import { DataTable } from "../Tour/DataTable";

const InvoiceHajjUmrahHistory = ({ previewData = {} }) => {
  const tables = [
    {
      title: 'Hajj / Umrah Booking Info',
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
      title: 'Tour Booking Info',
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
      title: 'Tour Booking Info',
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
    <>
      {tables.map((table, index) => (
        <DataTable
          key={index}
          title={table.title}
          headers={table.headers}
          data={table.dataKeys.map((key) => previewData[key])}
        />
      ))}
    </>
  );
};

export default InvoiceHajjUmrahHistory;
