import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';

import LoadingButton from '../../common/LoadingButton';
import Holiday_Array_validationSchema from './holidayarray-validation-schema';

// External Imports .....
import { yupResolver } from '@hookform/resolvers/yup';
import { differenceInDays } from 'date-fns';
import React, { useEffect, useState } from 'react';
import { Button, Form, Table } from 'react-bootstrap';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import Select from 'react-select';

// Icon Imports ....
import { MdRemoveCircle } from 'react-icons/md';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import CommonInputFields from '../../common/CommonInputFields';
import formatDate from '../../../utils/formatDate';
import Loading from '../../common/Loading';
import AccDatePickerController from '../../common/AccDatePickerController';
import TableNoDataFound from '../../common/TableNoDataFound';

export const CreateHoliday = ({ closeBtn, refetch }) => {
  const [fiscalYearId, setFiscalId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // For Form Data ....
  const initialFormData = {
    holidayName: '',
    holidayStartDate: null,
    holidayEndDate: null,
    noOfDays: 0,
    branchId: [],
    financialYearId: fiscalYearId,
    isDeleted: false
  };

  const [formData, setFormData] = useState([initialFormData]);

  // Holiday Data Calling FUnction
  const fetchExistingHolidayData = async (fid) => {
    setIsLoading(true);

    try {
      const response = await accountingAxiosInstance.get(
        API.GetHolidayYearById + fid
      );

      const holidayList = response?.data?.data?.holidayList;

      if (holidayList && holidayList?.length > 0) {
        const _holidayList = holidayList?.map((item) => {
          return {
            financialYearId: item?.financialYearId,
            holidayName: item?.holidayName,
            holidayStartDate: formatDate(item?.holidayStartDate),
            holidayEndDate: formatDate(item?.holidayEndDate),
            noOfDays: item?.noOfDays,
            branchId: item?.branchList?.map((branch) => branch?.id),
            isDeleted: item?.isDeleted
          };
        });
        reset({ holidayList: _holidayList, financialYearName: fiscalYearId });
      } else {
        reset({ holidayList: [], financialYearName: fiscalYearId });
      }
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (fiscalYearId) {
      fetchExistingHolidayData(fiscalYearId);
    }
  }, [fiscalYearId]);

  // For Financial Dropdown .....
  const handleSelectChange = (obj) => {
    setFiscalId(obj?.id);
  };

  // For Branch DropDown and Multi Select API
  const { data: branchData } = useGET(
    API.Branchdropdownyear + '?isActive=true&includeHeadOffice=true'
  );

  let optionBranch = branchData?.data?.map((item) => ({
    label: item?.name,
    value: item?.id
  }));

  // Get fetch dropdown for Financial Year.....
  const { data: fiscalData, isLoading: fiscalLoading } = useGET(
    API.fiscaldropdownyear + '?isActive=true'
  );

  // For handle Add Row...
  const handleAddRow = () => {
    append(initialFormData);
  };

  const {
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    // register,
    // getValues,
    // setError,
    // clearErrors,
    reset,
    watch
  } = useForm({
    resolver: yupResolver(Holiday_Array_validationSchema)
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'holidayList'
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closeBtn();
  };

  const apiEndpoint = API.AddHolidayYear;
  const { mutate: submitHoliday, isLoading: holidayLoading } = usePost(
    apiEndpoint,
    onSuccess
  );

  const _handleSubmit = async (data) => {
    const __formData = data?.holidayList?.map((holiday) => ({
      id: holiday?.id ?? 0,
      financialYearId: holiday?.financialYearId ?? 0,
      branchId: holiday?.branchId ?? [],
      holidayStartDate: formatDate(holiday?.holidayStartDate) ?? '',
      holidayEndDate: formatDate(holiday?.holidayEndDate) ?? '',
      noOfDays: holiday?.noOfDays ?? 0,
      holidayName: holiday?.holidayName ?? '',
      isDeleted: !!holiday?.isDeleted ?? false
    }));
    // console.log(__formData);

    submitHoliday(__formData);
  };

  function handleClear() {
    reset({ holidayList: [] });
    if (fiscalYearId) {
      fetchExistingHolidayData(fiscalYearId);
    }
  }

  // Watch all start and end dates for the holiday list
  const startDates = watch(
    fields.map((_, index) => `holidayList.${index}.holidayStartDate`)
  );
  const endDates = watch(
    fields.map((_, index) => `holidayList.${index}.holidayEndDate`)
  );

  useEffect(() => {
    fields.forEach((_, index) => {
      const startDate = startDates[index];
      const endDate = endDates[index];

      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);

        // Calculate the difference in days, ensuring at least 1 day is shown
        const noOfDays = Math.max(differenceInDays(end, start) + 1, 0);

        // Set noOfDays in the form
        setValue(`holidayList.${index}.noOfDays`, noOfDays);
      } else {
        // Reset noOfDays to 0 if either date is missing
        setValue(`holidayList.${index}.noOfDays`, 0);
      }
    });
  }, [startDates, endDates, fields, setValue]);

  return (
    <div className="card-body">
      <div className="form-validation">
        <Form onSubmit={handleSubmit(_handleSubmit)}>
          <div className="row justify-content-center">
            <div className="col-5">
              <CommonInputFields
                label="Financial Year Name"
                name={'financialYearName'}
                placeholder="Select Financial Year"
                required={true}
                dataLabel="name"
                dataValue="id"
                options={fiscalData && fiscalData?.data}
                type={'dropdown'}
                control={control}
                errors={errors}
                getSelectedValue={handleSelectChange}
              />
            </div>
          </div>

          {!isLoading && (
            <div
              className="row justify-content-end px-4"
              style={{ marginTop: '25px' }}>
              <Button
                variant="success"
                className="mb-3 "
                style={{ width: '200px' }}
                onClick={handleAddRow}
                disabled={!fiscalYearId}>
                Add
              </Button>
            </div>
          )}

          <div className="row px-4" style={{ paddingBottom: '20px' }}>
            {isLoading && <Loading />}

            {!isLoading && formData?.length > 0 && (
              <>
                <Table className="primary-table-bordered table-bordered mx-auto">
                  <thead className="thead-primary ">
                    <tr className="w-100">
                      <th className="w-auto">Holiday Name</th>
                      <th className="w-auto">Start Date</th>
                      <th className="w-auto">End Date</th>
                      <th className="w-10">No of Days </th>
                      <th className="w-25">Branch </th>
                      <th className="w-auto">Remove</th>
                    </tr>
                  </thead>

                  <tbody>
                    {fields?.length > 0 ? (
                      fields.map((item, index) => {
                        return (
                          <tr key={item.id}>
                            <td>
                              <div className="mt-2">
                                <CommonInputFields
                                  // errors={errors}
                                  type={'text'}
                                  name={`holidayList.${index}.holidayName`}
                                  control={control}
                                />
                                {errors?.holidayList && (
                                  <div
                                    className="text-danger"
                                    style={{ marginTop: '-10px' }}>
                                    {
                                      errors?.holidayList[index]?.holidayName
                                        ?.message
                                    }
                                  </div>
                                )}
                              </div>
                            </td>

                            <td>
                              <div>
                                <AccDatePickerController
                                  control={control}
                                  name={`holidayList.${index}.holidayStartDate`}
                                  onDateSelect={(date) => {
                                    // setValue(
                                    //   `holidayList.${index}.holidayEndDate`,
                                    //   ''
                                    // );
                                    if (
                                      new Date(
                                        watch(
                                          `holidayList.${index}.holidayStartDate`
                                        )
                                      ) >
                                      new Date(
                                        watch(
                                          `holidayList.${index}.holidayEndDate`
                                        )
                                      )
                                    ) {
                                      setValue(
                                        `holidayList.${index}.holidayEndDate`,
                                        watch(
                                          `holidayList.${index}.holidayStartDate`
                                        )
                                      );
                                    }
                                  }}
                                  dateOnly
                                  showError={false}
                                />
                              </div>
                              {errors.holidayList?.[index]
                                ?.holidayStartDate && (
                                <div
                                  className="text-danger"
                                  style={{ marginTop: '5px' }}>
                                  {
                                    errors?.holidayList[index]?.holidayStartDate
                                      ?.message
                                  }
                                </div>
                              )}
                            </td>

                            <td>
                              <AccDatePickerController
                                control={control}
                                name={`holidayList.${index}.holidayEndDate`}
                                dateOnly
                                showError={false}
                                min={
                                  new Date(
                                    watch(
                                      `holidayList.${index}.holidayStartDate`
                                    )
                                  )
                                }
                                readOnly={
                                  watch(`holidayList.${index}.holidayStartDate`)
                                    ? false
                                    : true
                                }
                              />
                              {errors.holidayList?.[index]?.holidayEndDate && (
                                <div
                                  className="text-danger"
                                  style={{ marginTop: '5px' }}>
                                  {
                                    errors?.holidayList[index]?.holidayEndDate
                                      ?.message
                                  }
                                </div>
                              )}
                            </td>

                            <td>
                              <div className="mt-2">
                                <CommonInputFields
                                  // errors={errors}
                                  type={'text'}
                                  name={`holidayList.${index}.noOfDays`}
                                  control={control}
                                  disabled={true}
                                />
                              </div>
                            </td>
                            <td>
                              <div>
                                <Controller
                                  className="form-control"
                                  style={{
                                    border: '1px solid #FFFFFF'
                                  }}
                                  name={`holidayList.${index}.branchId`}
                                  control={control}
                                  render={({ field }) => (
                                    <Select
                                      className="fs-5"
                                      placeholder={`Select Branch`}
                                      closeMenuOnSelect={false}
                                      isMulti={true}
                                      options={optionBranch}
                                      dataLabel={'label'}
                                      dataValue={'value'}
                                      value={optionBranch.filter((option) =>
                                        field.value?.includes(option.value)
                                      )}
                                      onChange={(selectedOptions) => {
                                        const selectedValues =
                                          selectedOptions.map(
                                            (option) => option.value
                                          );
                                        field.onChange(selectedValues); // Update form state with selected values
                                      }}
                                    />
                                  )}
                                />
                              </div>
                              {errors.holidayList?.[index]?.branchId && (
                                <div className="text-danger mt-1">
                                  {
                                    errors?.holidayList[index]?.branchId
                                      ?.message
                                  }
                                </div>
                              )}
                            </td>

                            <td
                              style={{
                                position: 'sticky',
                                right: '0',
                                zIndex: '1',
                                background: '#fff',
                                maxWidth: '100px'
                              }}>
                              <Button
                                onClick={() => remove(index)}
                                style={{
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  display: 'flex'
                                }}
                                variant="none">
                                <MdRemoveCircle
                                  style={{
                                    fontSize: '30px',
                                    color: 'red'
                                  }}
                                />
                              </Button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <TableNoDataFound
                        colSpan={6}
                        title="Empty! (No holiday in the selected year)"
                      />
                    )}
                  </tbody>
                </Table>
              </>
            )}
          </div>

          {fiscalYearId && !isLoading && (
            <div className="d-flex align-items-center justify-content-center gap-3">
              <LoadingButton
                isLoading={holidayLoading}
                onClick={handleSubmit(_handleSubmit)}>
                {holidayLoading ? 'Loading...' : 'Save'}
              </LoadingButton>

              <button className="btn btn-danger mt-2" onClick={handleClear}>
                Clear
              </button>
            </div>
          )}
        </Form>
      </div>
    </div>
  );
};

