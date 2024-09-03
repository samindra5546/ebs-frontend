export default function NoticeForGroupFareTravellers() {
  const noticeData = [
    {
      id: 1,
      title: 'Booking Conditions',
      content:
        'Group fare bookings require a minimum number of passengers as specified by the airline. Terms and conditions for group fare bookings may vary by carrier.'
    },
    {
      id: 2,
      title: 'Payment Terms',
      content:
        "A deposit is required at the time of booking, with the balance due as per the airline's group fare policy. Payments must be made within the specified timelines to avoid booking cancellations."
    },
    {
      id: 3,
      title: 'Changes and Cancellations',
      content:
        'Group fare bookings require a minimum number of passengers as specified by the airline. Terms and conditions for group fare bookings may vary by carrier.'
    },
    {
      id: 4,
      title: 'Booking Conditions',
      content:
        'Changes to group fare bookings are subject to availability and may incur additional charges. Cancellation policies vary by airline and may involve penalties. \n\n Any service or carriage provided is subject to the terms and conditions specified by FirstTrip and the respective service providers. Any deviation from these terms and conditions releases FirstTrip from liability.'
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
