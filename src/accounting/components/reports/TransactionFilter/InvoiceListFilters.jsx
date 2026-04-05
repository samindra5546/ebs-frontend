import React, { useEffect, useRef, useState } from 'react';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { FORM_TEXTS } from '../../../utils/formText';
import { Col, Row, Collapse, Accordion } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import CommonInputFields from '../../common/CommonInputFields';
import {
  getCurrentDate,
  getLastWeekDate
} from '../../../../utilities/dateFormatter';
import formatDate from '../../../utils/formatDate';
import { buildQueryString, isEmptyObject } from '../../../utils/commonFunc';
import { useLocation } from 'react-router-dom';

function InvoiceListFilters({ currentTab, getSearchValues = () => null }) {
  const location = useLocation();
  const { state = {} } = location || {};

  const postedTab = 'postedTab';
  const { SUBMIT, CLEAR } = FORM_TEXTS;

  // fetch dropdowns
  const { data: { data: voucherTypesData = [] } = {} } = useGET(
    API.DOCUMENT_TYPES_DD
  );
  const voucherTypeDropDown =
    voucherTypesData?.map((item) => ({ label: item?.name, value: item?.id })) ||
    [];

  const { data: { data: usersData = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );
  const userDropDown =
    usersData?.map((item) => ({
      name: item?.name,
      id: item?.id?.toString()
    })) || [];

  const { data: { data: dataSourceOptions = [] } = {} } = useGET(
    API.DATA_SOURCES_DD
  );
  const dataSourceDropdown =
    dataSourceOptions?.map((item) => ({ name: item?.name, id: item?.id })) ||
    [];

  // const { data: profitCenterList } = useGET(API.GetDropdownForProfitCenters);
  // const { data: financialCenterList } = useGET(
  //   API.GetDropdownForFinancialSetups
  // );
  // const { data: businessCenterList } = useGET(
  //   API.GetDropdownForBusinessCenters
  // );
  const { data: departmentList } = useGET(API.GetDropdownForDepartmentSetup);
  const { data: airportList } = useGET(`${API.DropdownForAirport}`);
  const { data: posList } = useGET(`${API.DropdownForPOS}`);

  const baseFields = [
    {
      type: 'text',
      name: 'transactionNo',
      label: 'Voucher No.',
      placeholder: 'Enter Voucher No.'
    },
    {
      type: 'searchableMultiselectDropdown',
      name: 'voucherCategoryIds',
      label: 'Voucher Type',
      options: voucherTypeDropDown
    },
    {
      label: 'From Date',
      name: 'fromDate',
      type: 'datePicker'
    },
    {
      label: 'To Date',
      name: 'toDate',
      type: 'datePicker'
    }
  ];

  const centerSetupFields = [
    // {
    //   label: 'SBU',
    //   name: 'businessCenterId',
    //   type: 'searchableDropdown',
    //   options: businessCenterList?.data,
    //   dataLabel: 'name',
    //   disabled: true,
    //   floatingLabel: true,
    //   isClearable: true
    // },
    // {
    //   label: 'Service Line',
    //   name: 'profitCenterId',
    //   type: 'searchableDropdown',
    //   options: profitCenterList?.data,
    //   required: false,
    //   disabled: true,
    //   floatingLabel: true,
    //   isClearable: true
    // },
    {
      label: 'Department',
      name: 'departmentSetupId',
      type: 'searchableDropdown',
      options: departmentList?.data,
      required: false,
      disabled: true,
      floatingLabel: true,
      isClearable: true
    },
    {
      label: 'Airport',
      name: 'airportId',
      type: 'searchableDropdown',
      options: airportList?.data,
      floatingLabel: true,
      isClearable: true
    },
    {
      label: 'POS',
      name: 'posId',
      type: 'searchableDropdown',
      options: posList?.data,
      floatingLabel: true,
      isClearable: true
    }
    // {
    //   label: 'Financial Center',
    //   name: 'financialCenterId',
    //   type: 'searchableDropdown',
    //   options: financialCenterList?.data,,
    //   required: false,
    //   disabled: true,
    //   floatingLabel: true,
    //   isClearable: true
    // }
  ];

  const extraFields = [
    {
      type: 'text',
      name: 'referenceCode',
      label: 'Reference Number',
      placeholder: 'Enter Reference Number'
    },
    {
      type: 'searchableDropdown',
      name: 'dataSource',
      label: 'Data Source',
      dataLabel: 'name',
      dataValue: 'id',
      options: dataSourceDropdown
    },
    {
      type: 'searchableDropdown',
      name: 'userId',
      label: 'User',
      dataLabel: 'name',
      dataValue: 'id',
      options: userDropDown
    },
    {
      type: 'text',
      name: 'narration',
      label: 'Narration',
      placeholder: 'Enter Narration'
    },
    {
      type: 'text',
      name: 'bookingCode',
      label: 'Booking Code',
      placeholder: 'Enter Booking Code'
    },
    {
      type: 'text',
      name: 'paymentGatewayTrackingId',
      label: 'Gateway Tracking ID',
      placeholder: 'Enter ID'
    },
    {
      type: 'text',
      name: 'batchCode',
      label: 'Batch Number',
      placeholder: 'Enter number'
    }
  ];

  const initialValues = {
    fromDate: null,
    toDate: null,
    isPosted: null,
    postingStatus: null,
    voucherCategoryIds: [],
    userId: null,
    transactionNo: null,
    bookingCode: null,
    referenceCode: null,
    paymentGatewayTrackingId: null,
    dataSource: null
  };

  const {
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          voucherCategoryIds: yup
            .array()
            .min(1, 'Select at least one option')
            .required('This field is required')
        })
        .test(
          'dateValidation',
          '"From Date" is greater than "To Date"',
          (values) => !(new Date(values.fromDate) > new Date(values.toDate))
        )
        .test(
          'bothDateNeeded',
          'Both "From Date" & "To Date" is required',
          (values) => {
            const { fromDate, toDate } = values;

            if (fromDate && !toDate) return false;
            if (!fromDate && toDate) return false;

            return true;
          }
        )
    ),
    defaultValues: initialValues
  });

  const onSubmit = (data) => {
    const formData = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      voucherCategoryIds: data?.voucherCategoryIds
        ?.map((item) => item.value)
        .join(',')
    };

    getSearchValues(buildQueryString(formData));
  };

  const handleReset = () => reset(initialValues);

  const hasInitialized = useRef(false);
  const hasMounted = useRef({ prev: null, curr: null });

  useEffect(() => {
    if (!voucherTypeDropDown?.length > 0) return;

    let selectedDocumentTypes = [];
    Object.entries(getValues()).forEach(([key, values]) => {
      if (key === 'voucherCategoryIds') {
        selectedDocumentTypes =
          values?.map((v) =>
            voucherTypeDropDown?.find(
              (opt) => parseInt(opt?.value) === parseInt(v?.value)
            )
          ) ||
          []?.filter(Boolean) ||
          [];
      }
    });

    if (currentTab !== postedTab) {
      //unpostedTab
      if (!hasMounted.current.prev && state?.filterState) return;

      hasMounted.current = {
        prev: null,
        curr: 'unposted'
      };

      const { fromDate, toDate, ...rest } = getValues();

      reset({
        ...rest,
        voucherCategoryIds: selectedDocumentTypes,
        fromDate: !!fromDate ? fromDate : '',
        toDate: !!toDate ? toDate : ''
      });
    } else {
      // postedTab
      hasMounted.current = {
        prev: 'unposted',
        curr: 'posted'
      };

      const { fromDate, toDate, ...rest } = getValues();

      reset({
        ...rest,
        voucherCategoryIds: selectedDocumentTypes,
        fromDate: !!fromDate
          ? fromDate
          : state?.batchFilters?.batchCode
            ? ''
            : getCurrentDate(),
        toDate: !!toDate
          ? toDate
          : state?.batchFilters?.batchCode
            ? ''
            : getCurrentDate()
      });
    }
  }, [currentTab]);

  useEffect(() => {
    if (voucherTypeDropDown?.length > 0 && !hasInitialized.current) {
      hasInitialized.current = true;

      if (state?.filterState) {
        const searchParams = new URLSearchParams(state.filterState);

        const filterObject = {};
        for (const [key, value] of searchParams.entries()) {
          if (!filterObject[key]) filterObject[key] = [];
          filterObject[key].push(value);
        }

        Object.entries(filterObject).forEach(([key, values]) => {
          if (key === 'voucherCategoryIds') {
            const mapped = values
              ?.map((v) =>
                voucherTypeDropDown?.find((opt) => opt.value === parseInt(v))
              )
              ?.filter(Boolean);

            setValue(key, mapped);
          } else {
            setValue(key, values[0]);
          }
        });

        // Populate searchValues in parent so posted tab uses restored
        // filter dates instead of defaulting to today
        searchParams.delete('pageNumber');
        searchParams.delete('pageSize');
        searchParams.delete('isPosted');
        searchParams.delete('ignoreYearClose');
        getSearchValues(searchParams.toString());

        return;
      } else setValue('voucherCategoryIds', voucherTypeDropDown);
    }
  }, [voucherTypeDropDown]);

  useEffect(() => {
    if (state?.filterState) return;

    if (!isEmptyObject(state?.batchFilters)) {
      setValue('referenceCode', state?.searchParams?.batchReference || '');
      setValue(
        'userId',
        state?.batchFilters?.createdUserId?.toString() || null
      );
      setValue('batchCode', state?.batchFilters?.batchCode || '');
    }
  }, [state?.batchFilters]);

  return (
    <div className="form-validation">
      <form className="form-valid" onSubmit={handleSubmit(onSubmit)}>
        {/* --- Base Filters --- */}
        <Row className="g-2">
          {baseFields?.map((field) => (
            <Col key={field?.name} xs={12} sm={12} lg={6} xl={3} xxl={3}>
              <CommonInputFields
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                placeholder={field?.placeholder}
                errors={errors}
                {...(field?.type === 'searchableDropdown' && {
                  labelKey: field?.dataLabel,
                  valueKey: field?.dataValue,
                  options: field?.options,
                  isClearable: true
                })}
                {...(field?.type === 'searchableMultiselectDropdown' && {
                  options: field?.options
                })}
                {...(field?.type === 'datePicker' && { canEdit: true })}
              />
            </Col>
          ))}
        </Row>
        <Row className="g-2">
          {centerSetupFields?.map((field) => (
            <Col key={field?.name} xs={12} sm={12} lg={6} xl={3} xxl={3}>
              <CommonInputFields
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                placeholder={field?.placeholder}
                errors={errors}
                {...(field?.type === 'searchableDropdown' && {
                  labelKey: field?.dataLabel,
                  valueKey: field?.dataValue,
                  options: field?.options,
                  isClearable: true
                })}
                {...(field?.type === 'searchableMultiselectDropdown' && {
                  options: field?.options
                })}
                {...(field?.type === 'datePicker' && { canEdit: true })}
              />
            </Col>
          ))}
        </Row>

        {/* --- Collapsible Accordion Section --- */}
        <div className="mt-3">
          <Accordion>
            <Accordion.Item eventKey="0">
              <Accordion.Header
                style={{
                  padding: '0px 10px',
                  fontSize: '0.7rem',
                  minHeight: '20px',
                  lineHeight: '0.8'
                }}>
                <div className="d-flex align-items-center gap-2">
                  <span>Additional Filters</span>
                </div>
              </Accordion.Header>
              <Accordion.Body>
                <Row className="g-2">
                  {extraFields.map((field) => (
                    <Col
                      key={field?.name}
                      xs={12}
                      sm={12}
                      lg={6}
                      xl={3}
                      xxl={3}>
                      <CommonInputFields
                        control={control}
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        placeholder={field?.placeholder}
                        errors={errors}
                        {...(field?.type === 'searchableDropdown' && {
                          labelKey: field?.dataLabel,
                          valueKey: field?.dataValue,
                          options: field?.options,
                          isClearable: true
                        })}
                      />
                    </Col>
                  ))}
                </Row>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        </div>

        {/* --- Error Message --- */}
        {errors?.['']?.message && (
          <p className="text-danger m-0 py-2 text-center">
            {errors?.['']?.message}
          </p>
        )}

        {/* --- Action Buttons --- */}
        <div className="col-xl-12 form-group">
          <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center">
            <button
              type="reset"
              className="btn btn-danger px-3"
              onClick={handleReset}>
              {CLEAR}
            </button>

            <button type="submit" className="btn btn-success px-3">
              {SUBMIT}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default InvoiceListFilters;

