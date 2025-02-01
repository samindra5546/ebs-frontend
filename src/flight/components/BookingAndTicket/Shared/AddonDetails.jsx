import { convertToTitleCase } from '../../../../utilities/helperUtils';

export default function AddonDetails({ addonsData = [] }) {
  const groupedAddOns = addonsData.reduce((addOn, item) => {
    const key = `${item.bookingPassengerName}_${item.bookingPassengerTicket}`;
    if (!addOn[key]) {
      addOn[key] = {
        bookingPassengerName: item.bookingPassengerName,
        bookingPassengerTicket: item.bookingPassengerTicket,
        addOns: []
      };
    }
    addOn[key].addOns.push({
      id: item.id,
      addOnType: item.addOnType,
      addOnTypeName: convertToTitleCase(item.addOnTypeName),
      code: item.code,
      shortDescription: item.shortDescription,
      fullDescription: item.fullDescription,
      amount: item.amount,
      status: item.status,
      statusName: item.statusName,
      errorMessage: item.errorMessage
    });
    return addOn;
  }, {});

  const addOnsData = Object.values(groupedAddOns);

  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Ticket Number</th>
            <th>Type</th>
            <th style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
              Description
            </th>
            <th>Status</th>
            <th>Price</th>
          </tr>
          {addOnsData?.map((addon, i) => {
            return (
              <tr className="data" key={i + 1}>
                <td className="align-top">
                  {addon?.bookingPassengerName || 'N/A'}
                </td>
                <td className="align-top">
                  {addon?.bookingPassengerTicket || 'N/A'}
                </td>
                <td>
                  {addon?.addOns?.length > 0 && (
                    <GroupByAdsRender
                      data={addon?.addOns?.map((ad) =>
                        convertToTitleCase(ad?.addOnTypeName)
                      )}
                    />
                  )}
                </td>
                <td style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                  {addon?.addOns?.length > 0 && (
                    <GroupByAdsRender
                      data={addon?.addOns?.map((ad) => ad?.shortDescription)}
                    />
                  )}
                </td>
                <td>
                  {addon?.addOns?.length > 0 && (
                    <GroupByAdsRender
                      data={addon?.addOns?.map((ad) => ad?.statusName)}
                    />
                  )}
                </td>
                <td>
                  {addon?.addOns?.length > 0 && (
                    <GroupByAdsRender
                      data={addon?.addOns?.map((ad) => ad?.amount)}
                      isAmount
                    />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GroupByAdsRender({ data, isAmount = false }) {
  return data?.map((ad, i) => (
    <div key={i + 1} className="d-flex flex-column">
      <span className="d-inline-block pb-1">
        {ad || (isAmount ? 'Free' : 'N/A')}
      </span>
    </div>
  ));
}
