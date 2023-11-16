import React, { Fragment, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import Select from "react-select";
import useFlightCreate from "../../hooks/useFlightCreate";
import { downloadExcelCsvFile } from "../../helpers/downloadExelCsvFile";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../components/SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../components/SharedLayouts/TableEmptyMessage";

const dummyData = [
  {
    airlinesCode: null,
    route: "DAC-CXB",
    salesAmount: 4270319.8,
    salesContribution: 52.64,
    numberOfTicket: 855,
    sumOfTicketCount: 85.5,
    totalSegment: 534,
    detailsList: [
      {
        airlinesCode: "2A",
        route: "DAC-CXB",
        salesAmount: 103724,
        salesContribution: 1.28,
        numberOfTicket: 24,
        sumOfTicketCount: 2.4,
        totalSegment: 10,
      },
      {
        airlinesCode: "BG",
        route: "DAC-CXB",
        salesAmount: 248466.8,
        salesContribution: 3.06,
        numberOfTicket: 68,
        sumOfTicketCount: 6.8,
        totalSegment: 45,
      },
      {
        airlinesCode: "BS",
        route: "DAC-CXB",
        salesAmount: 2680936.4,
        salesContribution: 33.05,
        numberOfTicket: 682,
        sumOfTicketCount: 68.2,
        totalSegment: 420,
      },
      {
        airlinesCode: "VQ",
        route: "DAC-CXB",
        salesAmount: 1237192.6,
        salesContribution: 15.25,
        numberOfTicket: 81,
        sumOfTicketCount: 8.1,
        totalSegment: 59,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-DEL",
    salesAmount: 159679,
    salesContribution: 1.97,
    numberOfTicket: 10,
    sumOfTicketCount: 1,
    totalSegment: 6,
    detailsList: [
      {
        airlinesCode: "AI",
        route: "DAC-DEL",
        salesAmount: 21759,
        salesContribution: 0.27,
        numberOfTicket: 2,
        sumOfTicketCount: 0.2,
        totalSegment: 2,
      },
      {
        airlinesCode: "UL",
        route: "DAC-DEL",
        salesAmount: 137920,
        salesContribution: 1.7,
        numberOfTicket: 8,
        sumOfTicketCount: 0.8,
        totalSegment: 4,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-BKK,BKK-DAC",
    salesAmount: 53340,
    salesContribution: 0.66,
    numberOfTicket: 2,
    sumOfTicketCount: 0.2,
    totalSegment: 2,
    detailsList: [
      {
        airlinesCode: "BG",
        route: "DAC-BKK,BKK-DAC",
        salesAmount: 53340,
        salesContribution: 0.66,
        numberOfTicket: 2,
        sumOfTicketCount: 0.2,
        totalSegment: 2,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-CGP,CGP-DAC",
    salesAmount: 8612,
    salesContribution: 0.11,
    numberOfTicket: 1,
    sumOfTicketCount: 0.1,
    totalSegment: 2,
    detailsList: [
      {
        airlinesCode: "BG",
        route: "DAC-CGP,CGP-DAC",
        salesAmount: 8612,
        salesContribution: 0.11,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 2,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-CXB,CXB-CGP,CGP-DAC",
    salesAmount: 40080,
    salesContribution: 0.49,
    numberOfTicket: 2,
    sumOfTicketCount: 0.2,
    totalSegment: 8,
    detailsList: [
      {
        airlinesCode: "BG",
        route: "DAC-CXB,CXB-CGP,CGP-DAC",
        salesAmount: 40080,
        salesContribution: 0.49,
        numberOfTicket: 2,
        sumOfTicketCount: 0.2,
        totalSegment: 8,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-CXB,DAC-JSR",
    salesAmount: 7942,
    salesContribution: 0.1,
    numberOfTicket: 1,
    sumOfTicketCount: 0.1,
    totalSegment: 2,
    detailsList: [
      {
        airlinesCode: "BG",
        route: "DAC-CXB,DAC-JSR",
        salesAmount: 7942,
        salesContribution: 0.1,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 2,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-CGP",
    salesAmount: 102294,
    salesContribution: 1.26,
    numberOfTicket: 30,
    sumOfTicketCount: 3,
    totalSegment: 23,
    detailsList: [
      {
        airlinesCode: "BS",
        route: "DAC-CGP",
        salesAmount: 102294,
        salesContribution: 1.26,
        numberOfTicket: 30,
        sumOfTicketCount: 3,
        totalSegment: 23,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-CXB,CXB-DAC",
    salesAmount: 93906,
    salesContribution: 1.16,
    numberOfTicket: 10,
    sumOfTicketCount: 1,
    totalSegment: 18,
    detailsList: [
      {
        airlinesCode: "BS",
        route: "DAC-CXB,CXB-DAC",
        salesAmount: 93906,
        salesContribution: 1.16,
        numberOfTicket: 10,
        sumOfTicketCount: 1,
        totalSegment: 18,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-DXB",
    salesAmount: 1368526,
    salesContribution: 16.87,
    numberOfTicket: 35,
    sumOfTicketCount: 3.5,
    totalSegment: 27,
    detailsList: [
      {
        airlinesCode: "BS",
        route: "DAC-DXB",
        salesAmount: 1129422,
        salesContribution: 13.92,
        numberOfTicket: 30,
        sumOfTicketCount: 3,
        totalSegment: 16,
      },
      {
        airlinesCode: "H1",
        route: "DAC-DXB",
        salesAmount: 90448,
        salesContribution: 1.12,
        numberOfTicket: 2,
        sumOfTicketCount: 0.2,
        totalSegment: 4,
      },
      {
        airlinesCode: "MU",
        route: "DAC-DXB",
        salesAmount: 67346,
        salesContribution: 0.83,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 3,
      },
      {
        airlinesCode: "UK",
        route: "DAC-DXB",
        salesAmount: 81310,
        salesContribution: 1,
        numberOfTicket: 2,
        sumOfTicketCount: 0.2,
        totalSegment: 4,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-DXB,DXB-DAC",
    salesAmount: 490491,
    salesContribution: 6.05,
    numberOfTicket: 9,
    sumOfTicketCount: 0.9,
    totalSegment: 12,
    detailsList: [
      {
        airlinesCode: "BS",
        route: "DAC-DXB,DXB-DAC",
        salesAmount: 414545,
        salesContribution: 5.11,
        numberOfTicket: 7,
        sumOfTicketCount: 0.7,
        totalSegment: 8,
      },
      {
        airlinesCode: "H9",
        route: "DAC-DXB,DXB-DAC",
        salesAmount: 75946,
        salesContribution: 0.94,
        numberOfTicket: 2,
        sumOfTicketCount: 0.2,
        totalSegment: 4,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-JSR",
    salesAmount: 15230,
    salesContribution: 0.19,
    numberOfTicket: 6,
    sumOfTicketCount: 0.6,
    totalSegment: 2,
    detailsList: [
      {
        airlinesCode: "BS",
        route: "DAC-JSR",
        salesAmount: 15230,
        salesContribution: 0.19,
        numberOfTicket: 6,
        sumOfTicketCount: 0.6,
        totalSegment: 2,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-SPD",
    salesAmount: 22869,
    salesContribution: 0.28,
    numberOfTicket: 8,
    sumOfTicketCount: 0.8,
    totalSegment: 8,
    detailsList: [
      {
        airlinesCode: "BS",
        route: "DAC-SPD",
        salesAmount: 22869,
        salesContribution: 0.28,
        numberOfTicket: 8,
        sumOfTicketCount: 0.8,
        totalSegment: 8,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-ZYL",
    salesAmount: 12259,
    salesContribution: 0.15,
    numberOfTicket: 4,
    sumOfTicketCount: 0.4,
    totalSegment: 1,
    detailsList: [
      {
        airlinesCode: "BS",
        route: "DAC-ZYL",
        salesAmount: 12259,
        salesContribution: 0.15,
        numberOfTicket: 4,
        sumOfTicketCount: 0.4,
        totalSegment: 1,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-DXB,DXB-JFK",
    salesAmount: 165724,
    salesContribution: 2.04,
    numberOfTicket: 1,
    sumOfTicketCount: 0.1,
    totalSegment: 2,
    detailsList: [
      {
        airlinesCode: "EK",
        route: "DAC-DXB,DXB-JFK",
        salesAmount: 165724,
        salesContribution: 2.04,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 2,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-JFK",
    salesAmount: 328944,
    salesContribution: 4.06,
    numberOfTicket: 4,
    sumOfTicketCount: 0.4,
    totalSegment: 5,
    detailsList: [
      {
        airlinesCode: "KU",
        route: "DAC-JFK",
        salesAmount: 327552,
        salesContribution: 4.04,
        numberOfTicket: 3,
        sumOfTicketCount: 0.3,
        totalSegment: 2,
      },
      {
        airlinesCode: "QR",
        route: "DAC-JFK",
        salesAmount: 1392,
        salesContribution: 0.02,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 3,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-LHR,LHR-DAC",
    salesAmount: 770674,
    salesContribution: 9.5,
    numberOfTicket: 17,
    sumOfTicketCount: 1.7,
    totalSegment: 38,
    detailsList: [
      {
        airlinesCode: "KU",
        route: "DAC-LHR,LHR-DAC",
        salesAmount: 569397,
        salesContribution: 7.02,
        numberOfTicket: 14,
        sumOfTicketCount: 1.4,
        totalSegment: 32,
      },
      {
        airlinesCode: "MU",
        route: "DAC-LHR,LHR-DAC",
        salesAmount: 201277,
        salesContribution: 2.48,
        numberOfTicket: 3,
        sumOfTicketCount: 0.3,
        totalSegment: 6,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-KUL",
    salesAmount: 81150,
    salesContribution: 1,
    numberOfTicket: 2,
    sumOfTicketCount: 0.2,
    totalSegment: 4,
    detailsList: [
      {
        airlinesCode: "SQ",
        route: "DAC-KUL",
        salesAmount: 81150,
        salesContribution: 1,
        numberOfTicket: 2,
        sumOfTicketCount: 0.2,
        totalSegment: 4,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-DXB,DXB-LHR",
    salesAmount: 92891,
    salesContribution: 1.15,
    numberOfTicket: 1,
    sumOfTicketCount: 0.1,
    totalSegment: 4,
    detailsList: [
      {
        airlinesCode: "SV",
        route: "DAC-DXB,DXB-LHR",
        salesAmount: 92891,
        salesContribution: 1.15,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 4,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-CXB,DAC-CXB,CXB-DAC",
    salesAmount: 21692,
    salesContribution: 0.27,
    numberOfTicket: 1,
    sumOfTicketCount: 0.1,
    totalSegment: 3,
    detailsList: [
      {
        airlinesCode: "VQ",
        route: "DAC-CXB,DAC-CXB,CXB-DAC",
        salesAmount: 21692,
        salesContribution: 0.27,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 3,
      },
    ],
  },
  {
    airlinesCode: null,
    route: "DAC-RJH",
    salesAmount: 5225,
    salesContribution: 0.06,
    numberOfTicket: 1,
    sumOfTicketCount: 0.1,
    totalSegment: 1,
    detailsList: [
      {
        airlinesCode: "VQ",
        route: "DAC-RJH",
        salesAmount: 5225,
        salesContribution: 0.06,
        numberOfTicket: 1,
        sumOfTicketCount: 0.1,
        totalSegment: 1,
      },
    ],
  },
];
const RoutesWiseSalesReports = () => {
  const [downloadTypes] = useState([
    { id: "excel", name: "Excel" },
    { id: "csv", name: "CSV" },
  ]);
  const [donwloadPayload, setDonwloadPayload] = useState({});

  //.........getting sector Type data.........//
  const { data: { data: sectorsData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForFlightTypes",
  ]);

  //.........getting routes Type data.........//
  const { data: { data: routesData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForTripTypes",
  ]);

  //.........getting data low to high Type data.........//
  const { data: { data: lowToHighData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForFilterTypes",
  ]);

  // POST search mutation
  const {
    mutate: allRoutesReportsDataMutate,
    isLoading: allRoutesReportsDataLoading,
    data: { data: allRoutesReportsData = {} } = {},
    reset: queryReset,
  } = useFlightCreate({
    endpoint: "/api/Report/GetRouteWiseSalesReport",
    onSuccess: () => {},
  });

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFile({
      payload: { ...donwloadPayload, type: downloadType },
      apiEndoint: "/api/Report/GetRouteWiseSalesReportExport",
      fileName: "Routes_WiseSalesReports",
      type: downloadType,
    });
  };

  const filter_schema = yup.object({
    fromDate: yup.string().trim().required("From date is required"),
    toDate: yup.string().trim().required("To date is required"),
  });

  //  Hook form for  validation  and  form  handling //
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(filter_schema),
  });

  //onSubmit
  const onSubmit = (data) => {
    const {
      fromDate = "",
      toDate = "",
      tripTypeIds = [],
      flightTypeIds = [],
      filterTypeId = null,
    } = data;

    const payload = {
      pageNumber: 1,
      pageSize: 1,
      fromDate,
      toDate,
      tripTypeIds: tripTypeIds.map((item) => item.id),
      flightTypeIds: flightTypeIds.map((item) => item.id),
      filterTypeId: filterTypeId ? parseInt(filterTypeId) : null,
    };

    if (fromDate && toDate) {
      setDonwloadPayload(payload);
      allRoutesReportsDataMutate(payload);
    }
  };

  const fromDate = watch("fromDate");
  const toDate = watch("toDate");

  // const detailsLength = allRoutesReportsData.data.data.map(
  const detailsLength = dummyData.map((d) => d.detailsList.length);

  return (
    <div>
      <PageTitle
        activeMenu={"Routes Wise Sales Reports"}
        motherMenu={"Sales Reports"}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header ">
              <h4 className="card-title">Routes Wise Sales Filter</h4>
              <div className="form-group  d-flex gap-2">
                <div className="">
                  <select
                    className="form-select"
                    id="downloadType"
                    name="downloadType"
                    disabled={!allRoutesReportsData?.data?.data}
                    {...register("type")}
                    onChange={(e) => {
                      reportDonwloadhandler(e.target.value);
                    }}
                  >
                    <option value={""} hidden>
                      Download As
                    </option>
                    {downloadTypes?.map(({ name = "", id = "" }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    {/* from date  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="fromDate"
                        >
                          From Date
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="date"
                            className="form-control"
                            id="fromDate"
                            name="fromDate"
                            {...register("fromDate")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.fromDate?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* To date  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="toDate "
                        >
                          To Date
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="Date"
                            className="form-control"
                            id="toDate"
                            name="toDate"
                            {...register("toDate")}
                            min={fromDate}
                            disabled={!fromDate}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.toDate?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* sector / flighType  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="flightTypeIds"
                        >
                          Sector
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name={"flightTypeIds"}
                            defaultValue={[]}
                            render={({ field, fieldState: { error } }) => (
                              <Select
                                isMulti
                                menuShouldScrollIntoView
                                inputId={field?.name}
                                options={sectorsData}
                                getOptionLabel={(option) => option?.name}
                                getOptionValue={(option) => option?.id}
                                classNamePrefix="select"
                                placeholder="Select one or more"
                                {...field}
                                isDisabled={!fromDate || !toDate}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    {/* route /tripType  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="tripTypeIds"
                        >
                          Route Type
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name={"tripTypeIds"}
                            defaultValue={[]}
                            render={({ field, fieldState: { error } }) => (
                              <Select
                                isMulti
                                menuShouldScrollIntoView
                                inputId={field?.name}
                                options={routesData}
                                getOptionLabel={(option) => option?.name}
                                getOptionValue={(option) => option?.id}
                                classNamePrefix="select"
                                placeholder="Select one or more"
                                {...field}
                                isDisabled={!fromDate || !toDate}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    {/* high/log // filterType  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="filterTypeId"
                        >
                          High/Low
                        </label>
                        <div className="col-lg-12">
                          <select
                            className="form-select"
                            id="filterTypeId"
                            name="filterTypeId"
                            {...register("filterTypeId")}
                            disabled={!fromDate || !toDate}
                          >
                            <option value={""} hidden>
                              Select one
                            </option>
                            {lowToHighData?.map(({ name = "", id = "" }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                    {/* action button  */}
                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-12  d-flex justify-content-center align-items-center flex-wrap  gap-1 ">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={allRoutesReportsDataLoading}
                        >
                          {allRoutesReportsDataLoading
                            ? "Searching..."
                            : "Search"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            queryReset();
                            reset();
                          }}
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header"></div>
            <div className="card-body">
              <Table
                responsive
                className="primary-table-bordered table-bordered"
              >
                <thead className="thead-primary text-center">
                  <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
                    <th colSpan={2}>Route and Airlines Code</th>
                    <th>Sales</th>
                    <th>Sales Contribution</th>
                    <th>Number of Ticket</th>
                    <th>Sum of Ticket Count</th>
                    <th>Total Segment</th>
                  </tr>
                </thead>
                {allRoutesReportsDataLoading ? (
                  <TableLoaderSkeleton />
                ) : (
                  <tbody>
                    {/* {allRoutesReportsData?.data?.data?.length === 0 && ( */}
                    {dummyData?.length === 0 && <TableEmptyMessage />}
                    {/* {allRoutesReportsData?.data?.data?.map((data, i) => ( */}
                    {dummyData?.map((data, i) => (
                      <Fragment key={i}>
                        <>
                          <tr>
                            <td>{data.route}</td>
                            <td></td>
                            <td>{data.salesAmount}</td>
                            <td>{data.salesContribution}</td>
                            <td>{data.numberOfTicket}</td>
                            <td>{data.sumOfTicketCount}</td>
                            <td>{data.totalSegment}</td>
                          </tr>
                          {data.detailsList.map((details) => (
                            <tr key={details.airlinesCode}>
                              <td></td>
                              <td>{details.airlinesCode || ""}</td>
                              <td>{details.salesAmount}</td>
                              <td>{details.salesContribution}%</td>
                              <td>{details.numberOfTicket}</td>
                              <td>{details.sumOfTicketCount}%</td>
                              <td>{details.totalSegment}</td>
                            </tr>
                          ))}
                        </>
                      </Fragment>
                    ))}
                    {/* {allRoutesReportsData?.data?.data?.length > 0 && ( */}
                    {dummyData?.length > 0 && (
                      <tr className="fw-bold">
                        <td colSpan={2} className="text-end">
                          Grand Total:
                        </td>
                        <td>8,111,847.80</td>
                        <td>100%</td>
                        <td>1,000.00</td>
                        <td>100%</td>
                        <td>702.00</td>
                      </tr>
                    )}
                    <tr>
                      <th>A</th>
                      <th>B</th>
                      <th>C</th>
                      <th>D</th>
                      <th>E</th>
                      <th>F</th>
                      <th>G</th>
                    </tr>
                    <tr>
                      <td>r</td>
                      <td></td>
                      <td>sa</td>
                      <td>sc</td>
                      <td>nt</td>
                      <td>st</td>
                      <td>ts</td>
                    </tr>
                    <tr>
                      <td></td>
                      <td>ac</td>
                      <td>sa</td>
                      <td>sc</td>
                      <td>nt</td>
                      <td>st</td>
                      <td>ts</td>
                    </tr>
                    <tr>
                      <td></td>
                      <td>ac</td>
                      <td>sa</td>
                      <td>sc</td>
                      <td>nt</td>
                      <td>st</td>
                      <td>ts</td>
                    </tr>
                    <tr>
                      <td></td>
                      <td>ac</td>
                      <td>sa</td>
                      <td>sc</td>
                      <td>nt</td>
                      <td>st</td>
                      <td>ts</td>
                    </tr>
                    <tr>
                      <td>r</td>
                      <td></td>
                      <td>sa</td>
                      <td>sc</td>
                      <td>nt</td>
                      <td>st</td>
                      <td>ts</td>
                    </tr>
                    <tr>
                      <td></td>
                      <td>ac</td>
                      <td>sa</td>
                      <td>sc</td>
                      <td>nt</td>
                      <td>st</td>
                      <td>ts</td>
                    </tr>
                  </tbody>
                )}
              </Table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutesWiseSalesReports;

