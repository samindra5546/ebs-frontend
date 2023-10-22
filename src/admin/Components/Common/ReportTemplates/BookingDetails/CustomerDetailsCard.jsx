import React from 'react'

const CustomerDetailsCard = () => {
    return (
        <div className="mt-3 ticket-card-container break-avoid">
            <table className=" custom-ticket-table table table-sm table-borderless">
                <thead>
                    <tr>
                        <th className="border-right-dashed top-semicircle-border col-3">
                            <b>Name</b>
                        </th>
                        <th className="text-center">
                            <b>Type</b>
                        </th>
                        <th className="text-center">
                            <b>Contact Number</b>
                        </th>
                        <th className="text-center">
                            <b>E-ticket Number</b>
                        </th>
                        <th className="text-center">
                            <b>Ticket Issue Date</b>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {/* {ticketData?.eTicketPassengerInfoReport?.map((passenger, idx) => {
                      return (
                          <tr key={idx}>
                              <td className="border-right-dashed bottom-semicircle-border">
                                  {passenger?.name}
                              </td>
                              <td className="text-center">{passenger?.type}</td>
                              <td className="text-center">{passenger?.phone}</td>
                              <td className="text-center">{passenger?.eTicketNumber}</td>
                              <td className="text-center">
                                  {moment(passenger?.ticketIssueDate).format("DD-MM-YY, ddd")}
                              </td>
                          </tr>
                      );
                  })} */}
                </tbody>
            </table>
        </div>
    )
}

export default CustomerDetailsCard