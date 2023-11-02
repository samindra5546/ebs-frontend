import React, { useEffect, useState } from 'react';

const PaymentDetailsCard = ({ props = {} }) => {
    const { packageName, tourPackageId, packageSalesPrice, discountPercentage, totalPaid, totalDue } = props.data;
    const [discountPrice, setDiscountPrice] = useState(0);
    const [grandTotal, setGrandTotal] = useState(0);



    useEffect(() => {
        const discountAmount = (discountPercentage / 100) * packageSalesPrice;
        const total = packageSalesPrice - discountAmount;
        setGrandTotal(total);
        setDiscountPrice(discountAmount)
    }, [discountPercentage])

    return (
        <div className="mx-4 mt-3 ticket-card-container break-avoid">
            <table className=" custom-ticket-table table table-sm table-borderless">
                <thead>
                    <tr>
                        <th className="border-right-dashed top-semicircle-border col-3">
                            <b>Item :</b>
                        </th>
                        <th className="text-start" style={{ padding: "0rem 2rem" }}>
                            Item Description
                        </th>

                        <th className="text-end ms-3">
                            Total(৳)
                        </th>

                    </tr>
                </thead>
                <tbody>

                    {/* Modification start  */}
                    <tr >
                        <td className="border-right-dashed bottom-semicircle-border" style={{ verticalAlign: "top" }}>
                            {packageName}
                        </td>
                        <td className="text-start descriptionData" style={{ verticalAlign: "top", padding: "1rem 2rem", height: "auto" }}>
                            <div className='w-50 h-100'>
                                <div className='fw-bold'>
                                    <p className='fw-bold' style={{ lineHeight: 0 }}>Package ID: {tourPackageId}</p>
                                </div>
                                <div >
                                    Package ID: MDV01
                                    Trip to magnificent Maldives
                                    Air Tickets, Hotels, Activities
                                    (2 adults, 1 child)

                                </div>
                            </div>
                        </td>

                        <td className='inner-table-container '>
                            <table className="inner-table rounded rounded-top">
                                <tbody>
                                    <tr>
                                        <td></td>
                                        <td className="text-end">{packageSalesPrice}</td>
                                    </tr>
                                    <tr>
                                        <td>Sub Total</td>
                                        <td className="text-end">{packageSalesPrice.toLocaleString("en-IN")}</td>
                                    </tr>
                                    <tr>
                                        <td>Discount</td>
                                        <td className="text-end">{discountPrice.toLocaleString("en-IN")}</td>
                                    </tr>
                                    <tr>
                                        <td className='fw-bold'>Grand Total</td>
                                        <td className="text-end">{grandTotal.toLocaleString("en-IN")}</td>
                                    </tr>
                                    <tr>
                                        <td>Total Paid</td>
                                        <td className="text-end">{totalPaid.toLocaleString("en-IN")}</td>
                                    </tr>
                                    <tr>
                                        <td className='fw-bold'>Total Due</td>
                                        <td className="text-end">{totalDue.toLocaleString("en-IN")}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </td>
                    </tr>
                    {/* <tr>
                        <td>
                            <span>Sub Total</span>
                            <span>36,000</span>
                        </td>
                    </tr>
                    <tr>
                        <td> <span>Discount</span>
                            <span>1000</span></td>
                    </tr>
                    <tr>
                        <td>
                            <span>Grand Total</span>
                            <span className="text-end">35,000</span>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <span>Total Paid</span>
                            <span className="text-end">1,000</span>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <span>Total Due</span>
                            <span className="text-end">34,000</span>
                        </td>
                    </tr> */}
                    {/* <td className='inner-table-container'>
                        <table className="inner-table">
                            <tr>
                                <td></td>
                                <td className="text-end">36,000</td>
                            </tr>
                            <tr>
                                <td>Sub Total</td>
                                <td className="text-end">36,000</td>
                            </tr>
                            <tr>
                                <td>Discount</td>
                                <td className="text-end">1,000</td>
                            </tr>
                            <tr>
                                <td>Grand Total</td>
                                <td className="text-end">35,000</td>
                            </tr>
                            <tr>
                                <td>Total Paid</td>
                                <td className="text-end">1,000</td>
                            </tr>
                            <tr>
                                <td>Total Due</td>
                                <td className="text-end">34,000</td>
                            </tr>
                        </table>
                    </td> */}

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
        </div >
    )
}

export default PaymentDetailsCard