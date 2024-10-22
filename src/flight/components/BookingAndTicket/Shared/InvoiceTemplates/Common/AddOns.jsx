import { Table } from "react-bootstrap";

export default function AddOns({addOnsInfo = []}) {
  let seenPassengerNames = {};

  const addOnsInfoWithUniquePassengerNames = addOnsInfo.map((item) => {
    if (seenPassengerNames[item?.bookingPassengerName]) {
      return { ...item, bookingPassengerName: "" };
    } else {
      seenPassengerNames[item?.bookingPassengerName] = true;
      return item;
    }
  });

  return <div className="break-avoid invoice-table-container table-first-cell-dashed-border">
  <Table>
    <thead>
      <tr>
        <th>Passenger Name</th>
        <th>Add on&#39;s Type</th>
        <th>Short Description</th>
        <th>Price</th>
      </tr>
    </thead>

    <tbody>
      {addOnsInfoWithUniquePassengerNames.map((addOn, index) => {
        return (
          <tr key={index + 1}>
            <td>{(seenPassengerNames && addOn?.bookingPassengerName) || ''}</td>
            <td>{addOn?.addOnTypeName || 'N/A'}</td>
            <td>{addOn?.shortDescription || 'N/A'}</td>
            <td>
              {addOn?.amount || 'Free'}
            </td>
          </tr>
        );
      })}
    </tbody>
  </Table>
</div>;
}
