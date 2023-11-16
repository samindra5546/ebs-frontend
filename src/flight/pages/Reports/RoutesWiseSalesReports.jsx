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
  console.log(allRoutesReportsData.data.data);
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

  const totalSalesAmount = allRoutesReportsData?.data?.data.reduce(
    (sum, data) => {
      const mainSalesAmount = data.salesAmount;
      const detailsSalesAmount = data.detailsList.reduce(
        (detailsSum, details) => detailsSum + details.salesAmount,
        0,
      );
      return sum + mainSalesAmount + detailsSalesAmount;
    },
    0,
  );
  const totalSalesContribution = allRoutesReportsData?.data?.data.reduce(
    (sum, data) => {
      const mainSalesContribution = data.salesContribution;
      const detailsSalesContribution = data.detailsList.reduce(
        (detailsSum, details) => detailsSum + details.salesContribution,
        0,
      );
      return sum + mainSalesContribution + detailsSalesContribution;
    },
    0,
  );
  const totalNumberOfTicket = allRoutesReportsData?.data?.data.reduce(
    (sum, data) => {
      const mainnumberOfTicket = data.numberOfTicket;
      const detailsnumberOfTicket = data.detailsList.reduce(
        (detailsSum, details) => detailsSum + details.numberOfTicket,
        0,
      );
      return sum + mainnumberOfTicket + detailsnumberOfTicket;
    },
    0,
  );
  const totalSumOfTicketCount = allRoutesReportsData?.data?.data.reduce(
    (sum, data) => {
      const mainsumOfTicketCount = data.sumOfTicketCount;
      const detailssumOfTicketCount = data.detailsList.reduce(
        (detailsSum, details) => detailsSum + details.sumOfTicketCount,
        0,
      );
      return sum + mainsumOfTicketCount + detailssumOfTicketCount;
    },
    0,
  );
  const grandTotalSegment = allRoutesReportsData?.data?.data.reduce(
    (sum, data) => {
      const maintotalSegment = data.totalSegment;
      const detailstotalSegment = data.detailsList.reduce(
        (detailsSum, details) => detailsSum + details.totalSegment,
        0,
      );
      return sum + maintotalSegment + detailstotalSegment;
    },
    0,
  );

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
                    {allRoutesReportsData?.data?.data?.length === 0 && (
                      <TableEmptyMessage />
                    )}
                    {allRoutesReportsData?.data?.data?.map((data, i) => (
                      <Fragment key={i}>
                        <>
                          <tr className="fw-bold">
                            <td>{data.route}</td>
                            <td></td>
                            <td>{data.salesAmount.toFixed(2)}</td>
                            <td>{data.salesContribution}%</td>
                            <td>{data.numberOfTicket}</td>
                            <td>{data.sumOfTicketCount}%</td>
                            <td>{data.totalSegment}</td>
                          </tr>
                          {data.detailsList.map((details) => (
                            <tr key={details.airlinesCode}>
                              <td></td>
                              <td>{details.airlinesCode || ""}</td>
                              <td>{details.salesAmount.toFixed(2)}</td>
                              <td>{details.salesContribution}%</td>
                              <td>{details.numberOfTicket}</td>
                              <td>{details.sumOfTicketCount}%</td>
                              <td>{details.totalSegment}</td>
                            </tr>
                          ))}
                        </>
                      </Fragment>
                    ))}
                    {allRoutesReportsData?.data?.data?.length > 0 && (
                      <tr className="fw-bold">
                        <td colSpan={2} className="text-end">
                          Grand Total:
                        </td>
                        <td>{totalSalesAmount.toFixed(2)}</td>
                        <td>{totalSalesContribution.toFixed(2)}%</td>
                        <td>{totalNumberOfTicket.toFixed(2)}</td>
                        <td>{totalSumOfTicketCount.toFixed(2)}%</td>
                        <td>{grandTotalSegment.toFixed(2)}</td>
                      </tr>
                    )}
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

