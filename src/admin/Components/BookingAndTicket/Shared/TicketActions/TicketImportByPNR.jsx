import { useQuery } from "@tanstack/react-query";
import React from "react";
import { useForm } from "react-hook-form";

const TicketImportByPNR = () => {
  const { data: { data: suppliers = [] } = {} } = useQuery([
    "/api/Supplier/DropdownForSuppliers",
  ]);

  const { control, handleSubmit } = useForm();

  return (
    <div className="ticket-action-container">
      <div className="mb-3">
        <h5>Ticket Import by PNR</h5>
      </div>

      <form onSubmit={handleSubmit(console.log)} className="row">
        <div className="col-md-3">
          <div className="form-group row">
            <label className="col-lg-5 col-form-label" htmlFor="val-Supplier">
              Airline PNR
            </label>
            <div className="col-lg-7">
              <input
                type="text"
                className="form-control"
                id="val-Supplier"
                name="val-Supplier"
              />
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor="val-Supplier">
              Supplier
            </label>
            <div className="col-lg-8">
              <select
                className="form-select"
                id="val-Supplier"
                name="val-Supplier"
              >
                <option value={""} hidden>
                  Select Supplier
                </option>
                {suppliers?.map((supplier) => (
                  <option key={supplier?.id} value={supplier?.id}>
                    {supplier?.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="form-group row">
            <label className="col-lg-3 col-form-label" htmlFor="val-Airline">
              Airline
            </label>
            <div className="col-lg-9">
              <input
                type="text"
                className="form-control"
                id="val-Airline"
                name="val-Airline"
              />
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-warning">
              Clear
            </button>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
        </div>
      </form>

      <hr />

      <div className="ticket-invoice-container">
        <div className="row">
          <div className="col-md-3">
            <p className="text-accent fw-bold">Booking Details</p>
          </div>
          <div className="col-md-9">
            <table className="custom-ticket-table table table-sm table-borderless">
              <thead>
                <tr>
                  <th className="">
                    <b>Booking ID</b>
                  </th>
                  <th className="text-center">
                    <b>Supplier PNR</b>
                  </th>
                  <th className="text-center">
                    <b>Airline PNR</b>
                  </th>
                  <th className="text-center">
                    <b>Journey Type</b>
                  </th>
                  <th className="text-center">
                    <b>Ticket Status</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-bottom">
                  <td>FST543636323</td>
                  <td className="text-center">ABCD1234</td>
                  <td className="text-center">ABCD1234</td>
                  <td className="text-center">One Way</td>
                  <td className="text-center">Confirmed</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <div className="row">
          <div className="col-md-3">
            <p className="text-accent fw-bold">Passenger Details</p>
          </div>
          <div className="col-md-9">
            <table className="custom-ticket-table table table-sm table-borderless">
              <thead>
                <tr>
                  <th className="">
                    <b>Name</b>
                  </th>
                  <th className="text-center">
                    <b>Type</b>
                  </th>
                  <th className="text-center">
                    <b>Contact Number</b>
                  </th>
                  <th className="text-center">
                    <b>Email</b>
                  </th>
                  <th className="text-center">
                    <b>E-Ticket Number</b>
                  </th>
                  <th className="text-center">
                    <b>Ticket Issue Date</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-bottom">
                  <td>Samin Yaser</td>
                  <td className="text-center">Adult</td>
                  <td className="text-center">+880123456789</td>
                  <td className="text-center">demo@test.com</td>
                  <td className="text-center">9989667441731</td>
                  <td className="text-center">9 Aug 2023</td>
                </tr>
                <tr className="border-bottom">
                  <td>Samin Yaser</td>
                  <td className="text-center">Adult</td>
                  <td className="text-center">+880123456789</td>
                  <td className="text-center">demo@test.com</td>
                  <td className="text-center">9989667441731</td>
                  <td className="text-center">9 Aug 2023</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <div className="row">
          <div className="col-md-3">
            <p className="text-accent fw-bold">Flight Details</p>
          </div>
          <div className="col-md-9">
            <table className="custom-ticket-table table table-sm table-borderless">
              <thead>
                <tr>
                  <th className="">
                    <b>Departure</b>
                  </th>
                  <th>
                    <b>Arrival</b>
                  </th>
                  <th>
                    <b>Flight Number</b>
                  </th>
                  <th>
                    <b>Duration</b>
                  </th>
                  <th>
                    <b>Baggage</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-bottom">
                  <td>
                    DAC (Dhaka, Bangladesh) <br />
                    Shahjalal International Airport <br />
                    12 Jul 2023 19:15
                  </td>
                  <td>
                    DXB (Dubai, UAE) <br />
                    Dubai International Airport <br />
                    13 Jul 2023 01:15
                  </td>
                  <td>
                    BG-386 <br />
                    Economy (C) <br />
                    Boeing 738
                  </td>
                  <td>3 hr 55 min</td>
                  <td>
                    Adult <br />
                    Check in: 40 kg
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 justify-content-center mt-4">
        <button type="button" className="btn btn-info">
          Back
        </button>
        <button type="button" className="btn btn-primary">
          Save
        </button>
      </div>
    </div>
  );
};

export default TicketImportByPNR;
