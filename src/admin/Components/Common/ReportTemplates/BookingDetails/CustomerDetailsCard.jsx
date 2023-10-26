import React from 'react'

const CustomerDetailsCard = () => {
    return (
        <div className="mx-4 my-3 ticket-card-container break-avoid">
            <table className=" custom-ticket-table table table-sm table-borderless">
                <thead>
                    <tr>
                        <th className="border-right-dashed top-semicircle-border col-3">
                            <b>Name</b>
                        </th>
                        <th className="text-center">
                            <b>User Id</b>
                        </th>
                        <th className="text-center">
                            <b>Contact Number</b>
                        </th>
                        <th className="text-center">
                            <b>Email</b>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr >
                        <td className="border-right-dashed bottom-semicircle-border">
                            Rafa
                        </td>
                        <td className="text-center">rafa1234</td>
                        <td className="text-center">01631906091</td>
                        <td className="text-center">abc@gmail.com</td>

                    </tr>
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