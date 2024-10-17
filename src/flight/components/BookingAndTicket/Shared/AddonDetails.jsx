export default function AddonDetails({ addonsData = [] }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Ticket Number</th>
            <th>Type</th>
            <th>Description</th>
            <th>Status</th>
          </tr>
          {addonsData?.map((addon) => {
            return (
              <tr className="data" key={addon?.id}>
                <td>{addon?.bookingPassengerName || 'N/A'}</td>
                <td>{addon?.bookingPassengerTicket || 'N/A'}</td>
                <td>{addon?.addOnTypeName || 'N/A'}</td>
                <td className="w-25">
                  <span className="text-wrap text-break">
                    {addon?.code}
                    {(addon?.code && addon?.shortDescription) && ' - '}
                    {addon?.shortDescription}
                    {!addon?.code && !addon?.shortDescription && "N/A"}
                  </span>
                </td>
                <td>
                  {addon?.statusName ||
                    'N/A' + (addon?.errorMessage && `- ${addon?.errorMessage}`)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
