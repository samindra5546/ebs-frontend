import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useMemo, useRef } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';
import { FORM_TEXTS } from '@accounting/utils/formText';

/**
 * Filter for the Employee Activity Report.
 *
 * A dedicated component rather than another branch inside
 * ActivityReportFilter: that one is driven by an `isSupplier` BOOLEAN, so every
 * field is written twice (once per side) and a third party type cannot be
 * expressed without turning each of those pairs into a three-way. Employee also
 * genuinely differs - there is no Group dropdown, because Partner Groups only
 * exist for Supplier and Customer (partnerType 1 and 2).
 */
const validationSchema = yup
  .object()
  .shape({
    reconGlIds: yup
      .array()
      .nullable()
      .min(1, 'Select at least one option')
      .default([]),
    accountIds: yup
      .array()
      .nullable()
      .min(1, 'Select at least one option')
      .default([]),
    isIgnoreZero: yup.mixed(),
    fromDate: yup.string().required('From Date is required'),
    toDate: yup.string().required('To Date is required')
  })
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => !(new Date(values?.fromDate) > new Date(values?.toDate))
  );

const INITIAL_VALUES = { isIgnoreZero: true };

const EmployeeBalanceFilter = ({
  setFields,
  filteringParams,
  reconGlOptions = []
}) => {
  const multiSelectClearAllRef = useRef(null);

  const { data: employeeList } = useGET(API.EMPLOYEE_DD, null, true);

  const employeeOptions = useMemo(
    () =>
      employeeList?.data?.map((item) => ({
        label: item?.code ? `${item?.name} (${item?.code})` : item?.name,
        value: item?.id
      })) ?? [],
    [employeeList]
  );

  const fields = useMemo(
    () => [
      {
        type: 'searchableMultiselectDropdown',
        name: 'reconGlIds',
        label: 'Recon GL',
        options: reconGlOptions,
        required: true,
        floatingLabel: true
      },
      {
        type: 'searchableMultiselectDropdown',
        name: 'accountIds',
        label: 'Employees',
        options: employeeOptions,
        required: true,
        floatingLabel: true
      },
      {
        type: 'checkbox',
        name: 'isIgnoreZero',
        text: 'Ignore Zero Balance'
      },
      {
        label: 'From Date',
        name: 'fromDate',
        type: 'datePicker',
        required: true,
        floatingLabel: true
      },
      {
        label: 'To Date',
        name: 'toDate',
        type: 'datePicker',
        required: true,
        floatingLabel: true
      }
    ],
    [reconGlOptions, employeeOptions]
  );

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: INITIAL_VALUES
  });

  // Two jobs, and they are mutually exclusive:
  //
  //  - arriving WITH filters (drilled in from the summary report, or a browser
  //    refresh that preserved location.state) - restore exactly those, mapping
  //    the stored id arrays back onto full option objects, which is the shape
  //    the multiselects hold;
  //  - arriving clean - preselect every option, so the report is one click from
  //    running instead of making the user tick a list first.
  //
  // Keyed on the option arrays because both dropdowns load asynchronously; the
  // ids cannot be matched to options until they arrive.
  useEffect(() => {
    if (!isEmptyObject(filteringParams)) {
      setValue(
        'reconGlIds',
        reconGlOptions?.filter((item) =>
          filteringParams?.reconGlIds?.includes(item?.value)
        ) ?? []
      );
      setValue(
        'accountIds',
        employeeOptions?.filter((item) =>
          filteringParams?.accountIds?.includes(item?.value)
        ) ?? []
      );
      setValue('isIgnoreZero', filteringParams?.isIgnoreZero);
      setValue('fromDate', filteringParams?.fromDate);
      setValue('toDate', filteringParams?.toDate);
      return;
    }

    setValue('reconGlIds', reconGlOptions);
    setValue('accountIds', employeeOptions);
    clearErrors(['reconGlIds', 'accountIds']);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reconGlOptions, employeeOptions, filteringParams]);

  const handleFormReset = () => {
    reset({ ...INITIAL_VALUES });
    multiSelectClearAllRef.current?.clearAll();
  };

  const submitForm = (data) => {
    setFields({
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    });
  };

  return (
    <div className="p-3">
      <form onSubmit={handleSubmit(submitForm)}>
        <Row className="g-2">
          {fields?.map((field) => (
            <Col key={field?.name} xs={12} md={6} xl={4}>
              <CommonInputFields
                errors={errors}
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                required={field?.required}
                floatingLabel={field?.floatingLabel}
                {...(field?.type === 'datePicker' && { canEdit: true })}
                {...(field?.type === 'checkbox' && { text: field?.text })}
                {...(field?.type === 'searchableMultiselectDropdown' && {
                  options: field?.options?.length > 0 ? field?.options : []
                })}
              />
            </Col>
          ))}
        </Row>

        {/* The from/to comparison is a schema-level .test(), so its message
            lands on the root path rather than on either date field - it has to
            be rendered explicitly or it never appears. */}
        {errors?.['']?.message && (
          <p className="text-danger m-0 ps-2 text-center">
            {errors?.['']?.message}
          </p>
        )}

        <div className="d-flex align-items-center justify-content-center gap-3 mt-3">
          <Button type="button" variant="danger" onClick={handleFormReset}>
            {FORM_TEXTS.CLEAR}
          </Button>
          <Button type="submit" variant="success">
            {FORM_TEXTS.PREVIEW}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeBalanceFilter;
