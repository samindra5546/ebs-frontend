import { Table } from 'react-bootstrap';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

export default function AddOns({ addOnsInfo = [] }) {
  const addOnsInfoWithUniquePassengerNames = addOnsInfo?.reduce(
    (addOns, item) => {
      const {
        bookingPassengerName,
        addOnTypeName,
        amount,
        shortDescription,
        fullDescription,
        ...rest
      } = item;

      if (!bookingPassengerName) return addOns;

      let passenger = addOns?.find(
        (p) => p?.bookingPassengerName === bookingPassengerName
      );

      if (!passenger) {
        passenger = {
          bookingPassengerName,
          addOns: [],
          amounts: [],
          shortDescriptions: [],
          fullDescriptions: [],
          ...rest
        };
        addOns?.push(passenger);
      }

      passenger?.addOns?.push(convertToTitleCase(addOnTypeName) ?? 'N/A');
      passenger?.amounts?.push(amount ?? '');
      passenger?.shortDescriptions?.push(shortDescription ?? '');
      passenger?.fullDescriptions?.push(fullDescription ?? '');
      return addOns;
    },
    []
  );

  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border">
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
          {addOnsInfoWithUniquePassengerNames?.map((addOnInfo, index) => {
            return (
              <tr key={index + 1}>
                <td style={{ verticalAlign: 'top' }}>
                  {addOnInfo?.bookingPassengerName || ''}
                </td>
                <td>
                  <GroupByAdsRender data={addOnInfo?.addOns} />
                </td>
                <td>
                  <GroupByAdsRender data={addOnInfo?.shortDescriptions} />
                </td>
                <td>
                  <GroupByAdsRender data={addOnInfo?.amounts} isAmount={true} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

function GroupByAdsRender({ data, isAmount = false }) {
  return data?.map((ad, index) => (
    <div key={index + 1} className="d-flex flex-column">
      <span className="d-inline-block py-1">
        {ad || (isAmount ? 'Free' : 'N/A')}
      </span>
    </div>
  ));
}
