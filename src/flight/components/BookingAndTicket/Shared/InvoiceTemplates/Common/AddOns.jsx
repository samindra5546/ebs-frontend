import React, { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

export default function AddOns({ addOnsInfo = [] }) {
  const addOnsInfoWithUniquePassengerNames = addOnsInfo
    ?.reduce((addOns, item) => {
      const {
        bookingPassengerName,
        addOnType,
        addOnTypeName,
        amount,
        shortDescription,
        code,
        ...rest
      } = item;

      if (!bookingPassengerName) return addOns;

      let passenger = addOns?.find(
        (p) => p?.bookingPassengerName === bookingPassengerName
      );

      if (!passenger) {
        passenger = {
          addOnTypes: [],
          bookingPassengerName,
          addOns: [],
          amounts: [],
          shortDescriptions: [],
          ...rest
        };
        addOns?.push(passenger);
      }
      passenger?.addOnTypes?.push(addOnType);
      passenger?.addOns?.push(convertToTitleCase(addOnTypeName) ?? 'N/A');
      passenger?.amounts?.push(amount ?? '');
      passenger?.shortDescriptions?.push(
        addOnType === 5 ? (code ?? '') : (shortDescription ?? '')
      );
      return addOns;
    }, [])
    ?.sort((a, b) =>
      (a.passengerType || '').localeCompare(b.passengerType || '')
    )
    ?.sort((a, b) =>
      (a.bookingPassengerId?.toString() || '').localeCompare(
        b.bookingPassengerId || ''
      )
    );

  // Pop Up

  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th>Passenger Name</th>
            <th style={{ width: '200px' }}>Add on&#39;s Type</th>
            <th>Short Description</th>
            <th style={{ width: '100px' }}>Price</th>
          </tr>
        </thead>

        <tbody>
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
                    <td className="align-top">
                      {addOnInfo?.addOns?.[subIndex] || 'N/A'}
                    </td>
                    <td className="align-top">
                      {addOnInfo?.shortDescriptions?.[subIndex] || 'N/A'}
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
      </Table>
    </div>
  );
}
