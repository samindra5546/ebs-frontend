export default function NoticeForMeetTravellers() {
  const noticeData = [
    {
      id: 1,
      title: 'Service Availability',
      content:
        'Meet and greet services are available at selected airports. Please check availability at your destination before booking.'
    },
    {
      id: 2,
      title: 'Service Details',
      content:
        "This service includes assistance with baggage, expedited check-in, and other personalized services as specified in your booking confirmation."
    },
    {
      id: 3,
      title: 'Booking Changes',
      content:
        'Changes to meet and greet bookings must be made at least 48 hours before the scheduled service time. Late changes may not be accommodated and are subject to availability.\n Any service or carriage provided is subject to the terms and conditions specified by FirstTrip and the respective service providers. Any deviation from these terms and conditions releases FirstTrip from liability.'
    }
  ];

  return (
    <div className="break-avoid">
      <div className="break-avoid mt-4">
        <h4 className="text-accent font-w600">
          Important Notice For Travellers
        </h4>
      </div>

      {noticeData?.map(({ id, title, content }) => (
        <article key={id} className="break-avoid mb-2">
          <p className="font-w600 lh-base">{title}:</p>
          <p>{content}</p>
        </article>
      ))}

      <article className="break-avoid text-danger">
        <p>
          <span className="font-w600 lh-base">Important:</span> For more
          detailed terms and conditions, which include important information
          about your booking, rights, and responsibilities, please refer to the
          full terms and conditions on FirstTrip website.
        </p>
      </article>
    </div>
  );
}
