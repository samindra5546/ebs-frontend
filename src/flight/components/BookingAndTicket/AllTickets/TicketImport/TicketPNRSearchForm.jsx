import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import * as yup from 'yup';

const TicketPNRSearchForm = ({ onSearch, isDisabled }) => {
  const { state: routerState } = useLocation();
  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForSuppliers'
  ]);

  //branch create validation schema
  let supplierIds = suppliers?.map(({ id = 0 }) => id);
  const ticketInfoQuery_schema = yup
    .object()
    .shape({
      SupplierPnr: yup.string().trim().required(),
      SupplierId: yup
        .number()
        .typeError()
        .oneOf(supplierIds ?? [])
    })
    .required();

  const { control, handleSubmit } = useForm({
    mode: 'onChange',
    resolver: yupResolver(ticketInfoQuery_schema),
    defaultValues: {
      SupplierPnr: routerState?.supplierPnr,
      SupplierId: routerState?.supplierId
    }
  });

  const handleSearchSubmit = (data) => {
    onSearch(data);
  };

  return (
    <form onSubmit={handleSubmit(handleSearchSubmit)} className="row">
      <div className="col-md-4">
        <Controller
          control={control}
          name="SupplierPnr"
          defaultValue=""
          render={({ field, fieldState: { error } }) => (
            <div className="form-group row">
              <label
                className={`col-lg-4 col-form-label ${
                  error ? 'text-danger' : ''
                }`}
                htmlFor="val-SupplierPNR">
                Supplier PNR:
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className={`form-control  ${error ? 'border-danger' : ''}`}
                  id="val-SupplierPNR"
                  name="val-SupplierPNR"
                  {...field}
                />
              </div>
            </div>
          )}
        />
      </div>
      <div className="col-md-4">
        <Controller
          control={control}
          name="SupplierId"
          defaultValue={''}
          render={({ field, fieldState: { error } }) => (
            <div className="form-group mb-3 row">
              <label
                className={`col-lg-4 col-form-label ${
                  error ? 'text-danger' : ''
                }`}
                htmlFor="val-Supplier">
                Supplier:
              </label>
              <div className="col-lg-6">
                <select
                  className={`form-select  ${error ? 'border-danger' : ''}`}
                  id="val-Supplier"
                  name="val-Supplier"
                  {...field}>
                  <option value={''} hidden>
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
          )}
        />
      </div>
      <div className="col-md-2">
        <div className="d-flex gap-2 justify-content-end">
          <button
            type="submit"
            className="btn btn-success w-100"
            disabled={isDisabled}>
            {isDisabled ? 'Searching' : 'Search'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default TicketPNRSearchForm;
