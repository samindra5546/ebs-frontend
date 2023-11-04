import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Select from "react-select";
import useFlightCreate from "../../../hooks/useFlightCreate";

const AdvanceFilter = ({ show }) => {
  //.........getting Flight Type data.........//
  const { data: { data: flightTypesData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForFlightTypes",
  ]);

  //.........getting Suppliers Type data.........//
  const { data: { data: suppliersData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForSuppliers",
  ]);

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
      airlinesIds = [],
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
      airlineIds: airlinesIds.map((item) => item.id),
    };

    if (fromDate && toDate) {
      setDonwloadPayload(payload);
      filterDataMutate(payload);
    }
  };

  // POST search mutation
  const {
    mutate: filterDataMutate,
    isLoading: filterDataLoading,
    data: { data: filterData = {} } = {},
    reset: queryReset,
  } = useFlightCreate({
    endpoint: "/api/",
    onSuccess: () => {},
  });

  const fromDate = watch("fromDate");
  const toDate = watch("toDate");
  return <></>;
};

export default AdvanceFilter;
