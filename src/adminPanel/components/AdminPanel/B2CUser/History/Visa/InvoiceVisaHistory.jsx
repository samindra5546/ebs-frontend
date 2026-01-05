import { Tab, Tabs } from 'react-bootstrap';
import { DataTable } from '../Tour/DataTable';

const InvoiceVisaHistory = ({ previewData = {} }) => {
  const tables = [
    {
      title: 'Booking Info',
      headers: [
        'Booking Id',
        'Inquiry Number',
        'Contact Name',
        'Phone Number',
        'Email',
        'Courier Address'
      ],
      dataKeys: [
        'id',
        'inquiryNumber',
        'contactName',
        'phoneNumber',
        'email',
        'courierAddress'
      ]
    },
    {
      title: 'Additional Info',
      headers: [
        'Visa Service Name',
        'No Of Travelers',
        'Preferred Journey Date',
        'Supplier ID',
        'Visa Inquiry Id',
        'Visa Type ID'
      ],
      dataKeys: [
        'visaServiceName',
        'noOfTravellers',
        'preferredJourneyDate',
        'supplierId',
        'visaInquiryId',
        'visaTypeId'
      ]
    }
  ];

  return (
    <Tabs id="uncontrolled-tab-example" className="mb-3 custom-tab">
      <Tab key={1} eventKey={0 + 1} title={'Visa Booking'}>
        {tables.map((table, index) => (
          <DataTable
            key={index + 1}
            title={table.title}
            headers={table.headers}
            data={table.dataKeys.map((key) => previewData[key])}
          />
        ))}
        {previewData?.visaBookingTravellerInfo?.length > 0 &&
          previewData.visaBookingTravellerInfo.map((travelerInfo, index) => (
            <DataTable
              key={travelerInfo?.id}
              title={`Traveler Info ${index + 1}`}
              headers={[
                'ID',
                'Inquiry Number',
                'Traveler Name',
                'Nationality',
                'Passport Number',
                'Passport Expiry Date'
              ]}
              data={[
                travelerInfo?.id,
                travelerInfo?.inquiryNumber,
                travelerInfo?.travellerName,
                travelerInfo?.nationality,
                travelerInfo?.passportNumber,
                travelerInfo?.passportExpiryDate
              ]}
            />
          ))}
      </Tab>
    </Tabs>
  );
};

export default InvoiceVisaHistory;
