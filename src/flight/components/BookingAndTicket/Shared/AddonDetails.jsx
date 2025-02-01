import { Fragment } from 'react';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

export default function AddonDetails({ addonsData = [] }) {
  const addOnsInfoWithUniquePassengerNames = addonsData?.reduce(
    (addOns, item) => {
      const {
        bookingPassengerName,
        bookingPassengerTicket,
        addOnTypeName,
        amount,
        shortDescription,
        statusName,
        ...rest
      } = item;

      if (!bookingPassengerName) return addOns;

      let passenger = addOns?.find(
        (p) => p?.bookingPassengerName === bookingPassengerName
      );

      if (!passenger) {
        passenger = {
          bookingPassengerName,
          bookingPassengerTicket,
          addOns: [],
          amounts: [],
          shortDescriptions: [],
          statuses: [],
          ...rest
        };
        addOns?.push(passenger);
      }

      passenger?.addOns?.push(convertToTitleCase(addOnTypeName) ?? 'N/A');
      passenger?.amounts?.push(amount ?? '');
      passenger?.shortDescriptions?.push(shortDescription ?? '');
      passenger?.statuses?.push(statusName ?? '');
      return addOns;
    },
    []
  );
  console.log(addOnsInfoWithUniquePassengerNames);
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={{ width: '180px' }}>Name</th>
            <th style={{ width: '160px' }}>Ticket Number</th>
            <th style={{ width: '160px' }}>Type</th>
            <th style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
              Description
            </th>
            <th style={{ width: '100px' }}>Status</th>
            <th style={{ width: '70px' }}>Price</th>
          </tr>
          {addOnsInfoWithUniquePassengerNames?.map((addOnInfo, index) => {
            return (
              <Fragment key={index + 1}>
                {addOnInfo?.addOns?.map((_, subIndex) => (
                  <tr key={`${index}-${subIndex}`}>
                    {subIndex === 0 ? (
                      <td style={{ verticalAlign: 'top' }}>
                        {addOnInfo?.bookingPassengerName || ''}
                      </td>
                    ) : (
                      <td></td>
                    )}
                    {subIndex === 0 ? (
                      <td style={{ verticalAlign: 'top' }}>
                        {addOnInfo?.bookingPassengerTicket || ''}
                      </td>
                    ) : (
                      <td></td>
                    )}
                    <td className="align-top">
                      {addOnInfo?.addOns?.[subIndex] || 'N/A'}
                    </td>
                    <td
                      className="align-top"
                      style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                      {addOnInfo?.shortDescriptions?.[subIndex] || 'N/A'}
                    </td>
                    <td className="align-top">
                      {addOnInfo?.statuses?.[subIndex] || 'N/A'}
                    </td>
                    <td className="align-top">
                      {addOnInfo?.amounts?.[subIndex] || 'Free'}
                    </td>
                  </tr>
                ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
