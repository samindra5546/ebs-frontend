import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import Select from "react-select";
import useFlightCreate from "../../hooks/useFlightCreate";
import { downloadExcelCsvFile } from "../../helpers/downloadExelCsvFile";

const SuppliersWiseSalesReports = () => {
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

  //.........getting Suppliers Type data.........//
  const { data: { data: suppliersData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForSuppliers",
  ]);

  //.........getting data low to high Type data.........//
  const { data: { data: lowToHighData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForFilterTypes",
  ]);

  // POST search mutation
  const {
    mutate: allSuppliersReportsDataMutate,
    isLoading: allSuppliersReportsDataLoading,
    data: { data: allSuppliersReportsData = {} } = {},
    reset: queryReset,
  } = useFlightCreate({
    endpoint: "/api/Report/GetSupplierWiseSalesReportN",
    onSuccess: () => {},
  });

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFile({
      payload: { ...donwloadPayload, type: downloadType },
      apiEndoint: "/api/Report/GetSupplierWiseSalesReportNExport",
      fileName: "Suppliers_WiseSalesReports",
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
      supplierIds = [],
      filterTypeId = null,
    } = data;

    const tripTypeList = tripTypeIds?.map((item) => {
      return item.id;
    });
    const flightTypeList = flightTypeIds?.map((item) => {
      return item.id;
    });
    const suppliersIdList = supplierIds?.map((item) => {
      return item.id;
    });

    if (fromDate && toDate) {
      const payload = {
        pageNumber: 1,
        pageSize: 1,
        fromDate: fromDate,
        toDate: toDate,
        tripTypeIds: tripTypeList,
        flightTypeIds: flightTypeList,
        filterTypeId: filterTypeId ? parseInt(filterTypeId) : null,
        supplierIds: suppliersIdList,
      };
      setDonwloadPayload(payload);
      allSuppliersReportsDataMutate(payload);
    }
  };

  const fromDate = watch("fromDate");
  const toDate = watch("toDate");

  return (
    <div>
      <PageTitle
        activeMenu={"Suppliers Wise Sales Reports"}
        motherMenu={"Sales Reports"}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header ">
              <h4 className="card-title">Suppliers Wise Sales Filter</h4>
              <div className="form-group  d-flex gap-2">
                <div className="">
                  <select
                    className="form-select"
                    id="downloadType"
                    name="downloadType"
                    disabled={!allSuppliersReportsData?.data?.data}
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
                    {/* Suppliers   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="supplierIds"
                        >
                          Suppliers
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name={"supplierIds"}
                            defaultValue={[]}
                            render={({ field, fieldState: { error } }) => (
                              <Select
                                isMulti
                                menuShouldScrollIntoView
                                inputId={field?.name}
                                options={suppliersData}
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
                          disabled={allSuppliersReportsDataLoading}
                        >
                          {allSuppliersReportsDataLoading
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
      </div>
    </div>
  );
};

export default SuppliersWiseSalesReports;
