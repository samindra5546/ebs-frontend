// --- third-party packages ---
import React, { useEffect, useRef } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Accordion, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import useGET from '@accounting/hooks/use-get.hook';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import useBranches from '@accounting/pages/reports/useBranches';
import { buildQueryString, isEmptyObject } from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getCurrentDate } from '@/utilities/dateFormatter';

function InvoiceListFilters({
  currentTab,
  getSearchValues = () => null,
  voucherTypesData = [],
  isChecker = false
}) {
  const { GetDropdownForUsers, DATA_SOURCES_DD } = API;
  const { userData } = useUserContext();

  const location = useLocation();
  const { state = {} } = location || {};

  const postedTab = 'postedTab';
  const { SUBMIT, CLEAR } = FORM_TEXTS;

  const voucherTypeDropDown =
    voucherTypesData?.map((item) => ({ label: item?.name, value: item?.id })) ||
    [];

  const { data: { data: usersData = [] } = {} } = useGET(GetDropdownForUsers);
  const loggedInUserId = userData?.id?.toString();
  const userDropDown =
    usersData
      ?.filter((item) => item?.id?.toString() !== loggedInUserId)
      ?.map((item) => ({
        name: item?.name,
        id: item?.id?.toString()
      })) || [];

  const { data: { data: dataSourceOptions = [] } = {} } =
    useGET(DATA_SOURCES_DD);
  const dataSourceDropdown =
    dataSourceOptions?.map((item) => ({ name: item?.name, id: item?.id })) ||
    [];

  const { dimensionFields, dimensionLoading } = useCompanyDimensions();
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const { activeBranch, isActiveBranchConsolidated } = useBranches();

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
    },
    {
      label: 'Currency',
      name: 'currencyCode',
      type: 'radioGroup',
      dataLabel: 'label',
      dataValue: 'value',
      isRequired: true,
      colProps: { xs: 12, sm: 12, lg: 12, xl: 6, xxl: 6 },
      labelCol: 2
    }
  ];

  const clearChildren = (parentId) => {
    const children = dimensionFields?.filter((d) => d?.parentId === parentId);
    children?.forEach((child) => {
      setValue(`dimension_${child?.id}`, null);
      clearChildren(child?.id);
    });
  };

  const searchableDropdownHandler = async (dimension, value) => {
    clearChildren(dimension?.id);
    if (!value?.id) return;
    const children = dimensionFields?.filter(
      (d) => d?.parentId === dimension?.id
    );
    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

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
    ...(isChecker
      ? [
          {
            type: 'searchableDropdown',
            name: 'userId',
            label: 'User',
            dataLabel: 'name',
            dataValue: 'id',
            options: userDropDown
          }
        ]
      : []),
    {
      type: 'text',
      name: 'narration',
      label: 'Particular',
      placeholder: 'Enter Particular'
    },
    // {
    //   type: 'text',
    //   name: 'bookingCode',
    //   label: 'Booking Code',
    //   placeholder: 'Enter Booking Code'
    // },
    // {
    //   type: 'text',
    //   name: 'paymentGatewayTrackingId',
    //   label: 'Gateway Tracking ID',
    //   placeholder: 'Enter ID'
    // },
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
    dataSource: null,
    currencyCode: isActiveBranchConsolidated
      ? 'bdt'
      : activeBranch?.currencyCode?.toLowerCase()
  };

  const {
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          voucherCategoryIds: yup
            .array()
            .min(1, 'Select at least one option')
            .required('This field is required'),
          currencyCode: yup.string().trim().required('Currency is required')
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

  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue,
    alwaysSendCurrencyWhenConsolidated: false
  });

  const onSubmit = (data) => {
    userHasSetDatesRef.current = !!(data.fromDate && data.toDate);

    const dimensionData = dimensionResolver(data)?.[0];

    const formData = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      currencyCode: toPayloadCurrency(data?.currencyCode),
      voucherCategoryIds: data?.voucherCategoryIds
        ?.map((item) => item?.value)
        .join(',')
    };

    const filteredData = Object.fromEntries(
      Object.entries(formData).filter(([key]) => !key.startsWith('dimension'))
    );

    getSearchValues(
      buildQueryString({
        ...filteredData,
        dimensionItem: Object.keys(dimensionData ?? {}).length
          ? JSON.stringify({ ...dimensionData })
          : null
      })
    );
  };

  const handleReset = () => {
    userHasSetDatesRef.current = false;
    reset(initialValues);
  };

  useEffect(() => {
    if (!isChecker) setValue('userId', null);
  }, [isChecker]);

  const hasInitialized = useRef(false);
  const hasMounted = useRef({ prev: null, curr: null });
  const userHasSetDatesRef = useRef(false);

  useEffect(() => {
    if (!voucherTypeDropDown?.length > 0) return;

    let selectedDocumentTypes = [];
    Object.entries(getValues()).forEach(([key, values]) => {
      if (key === 'voucherCategoryIds') {
        selectedDocumentTypes =
          values?.map((v) =>
            voucherTypeDropDown?.find((opt) => opt?.value === v?.value)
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
        fromDate: userHasSetDatesRef.current && !!fromDate ? fromDate : '',
        toDate: userHasSetDatesRef.current && !!toDate ? toDate : ''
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
        fromDate:
          userHasSetDatesRef.current && !!fromDate
            ? fromDate
            : state?.batchFilters?.batchCode
              ? ''
              : getCurrentDate(),
        toDate:
          userHasSetDatesRef.current && !!toDate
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
        const searchParams = new URLSearchParams(state?.filterState);

        const filterObject = {};
        for (const [key, value] of searchParams.entries()) {
          if (!filterObject[key]) filterObject[key] = [];
          filterObject[key].push(value);
        }

        Object.entries(filterObject).forEach(([key, values]) => {
          if (key === 'voucherCategoryIds') {
            const mapped = values
              ?.map((v) => voucherTypeDropDown?.find((opt) => opt?.value === v))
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
        if (searchParams.has('fromDate') && searchParams.has('toDate')) {
          userHasSetDatesRef.current = true;
        }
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
            <Col
              key={field?.name}
              {...(field?.colProps ?? { xs: 12, sm: 12, lg: 6, xl: 3, xxl: 3 })}>
              <CommonInputFields
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                labelCol={field?.labelCol}
                placeholder={field?.placeholder}
                required={field?.isRequired}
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
                {...(field?.type === 'radioGroup' && {
                  options: currencyOptions,
                  dataLabel: field?.dataLabel,
                  dataValue: field?.dataValue
                })}
              />
            </Col>
          ))}
        </Row>

        {dimensionLoading ? (
          <InputLoaderSkeleton
            count={4}
            xs={12}
            sm={12}
            lg={6}
            xl={3}
            xxl={3}
          />
        ) : (
          <Row className="g-2">
            {dimensionFields?.map((field) => (
              <Col key={field?.name} xs={12} sm={12} lg={6} xl={3} xxl={3}>
                <CommonInputFields
                  control={control}
                  type={field?.type}
                  name={field?.name}
                  label={field?.label}
                  placeholder={field?.placeholder}
                  errors={errors}
                  {...(field?.type === 'searchableDropdown' && {
                    isClearable: true,
                    ...(field?.isDynamic
                      ? {
                          options: getOptions(
                            field?.id,
                            watch(`dimension_${field?.parentId}`)
                          ),
                          onChangeHandler: (data) =>
                            searchableDropdownHandler(field, data)
                        }
                      : { options: field?.options })
                  })}
                />
              </Col>
            ))}
          </Row>
        )}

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
