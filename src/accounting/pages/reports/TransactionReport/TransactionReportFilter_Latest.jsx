import React, { useEffect, useRef } from 'react';
import { FORM_TEXTS } from '../../../utils/formText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import CommonInputFields from '../../../components/common/CommonInputFields';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import formatDate from '../../../utils/formatDate';
// import {
//   getCurrentDate,
//   getLastWeekDate
// } from '../../../../utilities/dateFormatter';
import { buildQueryString } from '../../../utils/commonFunc';
import useDynamicCurrencyOptions from '../../../hooks/useDynamicCurrencyOptions';
import { useUserContext } from '../../../../context/UserProvider';
import { getActiveBranch } from '../../../../utilities/localStorage';
import useCompanyDimensions from '../../../components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '../../../components/DynamicDimensions/useDimensionOptions';
import { dimensionResolver } from '../../../components/GLmodule/Helpers365/initialConfiguration';

const TransactionReportFilter_Latest = ({ getSearchValues }) => {
  const { GEN_REP, CLEAR } = FORM_TEXTS;

  //#region Dropdown
  const { data: { data: voucherTypesData = [] } = {} } = useGET(
    API.DOCUMENT_TYPES_DD
  );
  const voucherTypeDropDown =
    voucherTypesData?.map((item) => ({
      label: `${item?.name}`,
      value: item?.id
    })) || [];

  const { data: { data: userDropDown = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );

  const { data: { data: dataSourceDropdown = [] } = {} } = useGET(
    API.DATA_SOURCES_DD
  );

  // const { data: profitCenterList } = useGET(
  //   `${API.GetDropdownForProfitCenters}`
  // );
  // const { data: financialCenterList } = useGET(
  //   `${API.GetDropdownForFinancialSetups}`
  // );
  // const { data: businessCenterList } = useGET(
  //   `${API.GetDropdownForBusinessCenters}`
  // );

  const { dimensionFields } = useCompanyDimensions();

  const { userData } = useUserContext();

  const availableBranches =
    userData?.userBranches
      ?.filter((b) => b?.branchTypeName === 'OperationalBranch')
      ?.map((b) => ({
        label: b?.branchName,
        value: b?.branchId,
        branchCurrency: b?.currencyCode
      })) ?? [];

  const activeBranch = getActiveBranch();
  const isActiveBranchConsolidated =
    activeBranch?.branchTypeName === 'ConsolidateBranch';

  //#endregion Dropdown

  const fields = [
    {
      label: 'From Date',
      name: 'fromDate',
      type: 'datePicker',
      isRequired: true
    },
    {
      label: 'To Date',
      name: 'toDate',
      type: 'datePicker',
      isRequired: true
    },
    {
      label: 'Branches',
      name: 'branchIds',
      type: 'searchableMultiselectDropdown',
      options: availableBranches ?? [],
      isRequired: true
    },
    {
      label: 'Currency',
      name: 'currencyCode',
      type: 'radioGroup',
      dataLabel: 'label',
      dataValue: 'value',
      isRequired: true
    },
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
      //   dataLabel: 'name',
      //   dataValue: 'id',
      options: voucherTypeDropDown,
      isRequired: true
    },
    // {
    //   label: 'SBU',
    //   name: 'businessCenterId',
    //   type: 'searchableDropdown',
    //   options: businessCenterList?.data
    // },
    // {
    //   label: 'Service Line',
    //   name: 'profitCenterId',
    //   type: 'searchableDropdown',
    //   options: profitCenterList?.data
    // },
    ...dimensionFields,
    // {
    //   label: 'Financial Center',
    //   name: 'financialCenterId',
    //   type: 'searchableDropdown',
    //   options: financialCenterList?.data
    // },
    {
      type: 'searchableDropdown',
      name: 'isPosted',
      label: 'Posting Status',
      options: isPostedOptions
    },
    {
      type: 'searchableDropdown',
      name: 'userId',
      label: 'User',
      options: userDropDown
    },
    {
      type: 'text',
      name: 'referenceCode',
      label: 'Reference Code',
      placeholder: 'Enter Reference Code'
    },
    {
      type: 'text',
      name: 'narration',
      label: 'Narration',
      placeholder: 'Enter Narration'
    }
  ];

  const accordionFields = [
    {
      type: 'searchableDropdown',
      name: 'dataSource',
      label: 'Data Source',
      options: dataSourceDropdown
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
      placeholder: 'Enter Code'
    }
  ];

  const initialValues = {
    isPosted: null,
    transactionNo: null,
    voucherCategoryIds: [],
    isProcessCompletedYear: false,
    fromDate: '',
    toDate: '',
    narration: '',
    batchCode: '',
    userId: null,
    bookingCode: null,
    referenceCode: null,
    dataSource: null,
    paymentGatewayTrackingId: null,
    currencyCode: isActiveBranchConsolidated
      ? 'bdt'
      : activeBranch?.currencyCode?.toLowerCase(),
    branchIds: isActiveBranchConsolidated
      ? availableBranches
      : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]

    // profitCenterId: null,
    // financialCenterId: null,
    // businessCenterId: null,
  };

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(ValidationSchema),
    defaultValues: initialValues
  });

  const { currencyOptions } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  //dynamic dimensions (replaces the static Department/Airport/POS fields)
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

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

  const onSubmit = (data) => {
    const dimensionData = dimensionResolver(data)?.[0];

    const formData = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      voucherCategoryIds: data?.voucherCategoryIds
        ?.map((item) => item.value)
        ?.join(','),
      branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
    };

    const filteredData = Object.fromEntries(
      Object.entries(formData).filter(([key]) => !key.startsWith('dimension'))
    );

    getSearchValues(
      buildQueryString({
        ...filteredData,
        metaData: JSON.stringify({ ...dimensionData })
      })
    );
  };

  const handleReset = () => {
    reset(initialValues);
  };

  const hasInitialized = useRef(false);

  useEffect(() => {
    if (voucherTypeDropDown?.length > 0 && !hasInitialized.current) {
      hasInitialized.current = true;
      setValue('voucherCategoryIds', voucherTypeDropDown);
      // setValue('fromDate', getCurrentDate());
      // setValue('toDate', getCurrentDate());
    }
  }, [voucherTypeDropDown]);

  return (
    <form className="form-valid" onSubmit={handleSubmit(onSubmit)}>
      <Row>
        {fields
          ?.filter((field) =>
            field?.name === 'branchIds' ? isActiveBranchConsolidated : true
          )
          ?.map((field) => (
            <Col key={field?.name} lg={6} xl={4} xxl={3}>
              <CommonInputFields
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                placeholder={field?.placeholder}
                required={field?.isRequired}
                // disabled={field?.disabled}
                // floatingLabel={field?.floatingLabel}
                // noBottomMargin={field?.noBottomMargin}

                errors={errors}
                {...(field?.type === 'searchableDropdown' && {
                  // labelKey: field?.dataLabel,
                  // valueKey: field?.dataValue,
                  options: field?.options,
                  isClearable: true,
                  //   onChangeHandler: (data) =>
                  //     handleSearchableDropdown(data, field)
                  ...(field?.isDynamic && {
                    options: getOptions(
                      field?.id,
                      watch(`dimension_${field?.parentId}`)
                    ),
                    onChangeHandler: (data) =>
                      searchableDropdownHandler(field, data)
                  })
                })}
                {...(field?.type === 'searchableMultiselectDropdown' && {
                  options: field?.options
                })}
                {...(field?.type === 'datePicker' && {
                  canEdit: true
                  // min: field?.name === 'toDate' ? new Date(fromDate) : '',
                  //   onDateSelect: (e) => handleDatePickerChange(e, field?.name)
                })}
                {...(field?.type === 'radioGroup' && {
                  options: currencyOptions,
                  dataLabel: field?.dataLabel,
                  dataValue: field?.dataValue
                })}
              />
            </Col>
          ))}

        <Accordion>
          <AccordionItem>
            <AccordionHeader>
              <span className="fs-5 fw-bold">Other Info</span>
            </AccordionHeader>
            <AccordionBody>
              <Row>
                {accordionFields?.map((field) => (
                  <Col key={field?.name} lg={6} xl={4} xxl={3}>
                    <CommonInputFields
                      control={control}
                      type={field?.type}
                      name={field?.name}
                      label={field?.label}
                      placeholder={field?.placeholder}
                      errors={errors}
                      {...(field?.type === 'searchableDropdown' && {
                        options: field?.options,
                        isClearable: true
                      })}
                    />
                  </Col>
                ))}
              </Row>
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </Row>

      {errors?.['']?.message && (
        <p className="text-danger text-center">{errors?.['']?.message}</p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3">
        <Button type="reset" variant="danger" onClick={handleReset}>
          {CLEAR}
        </Button>

        <Button type="submit" variant="success">
          {GEN_REP}
        </Button>
      </div>
    </form>
  );
};

export default TransactionReportFilter_Latest;

const isPostedOptions = [
  {
    id: 'true',
    name: 'Posted Voucher',
    value: true
  },
  {
    id: 'false',
    name: 'Unposted Voucher',
    value: false
  }
];

const ValidationSchema = yup
  .object({
    voucherCategoryIds: yup
      .array()
      .min(1, 'Select at least one option')
      .required('This field is required'),
    branchIds: yup
      .array()
      .min(1, 'At least a Branch is required')
      .required('At least a Branch is required'),
    currencyCode: yup.string().trim().required('Currency is required'),
    fromDate: yup.string().required('Form Date is Required'),
    toDate: yup.string().required('To Date is Required')
  })
  .required()
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => !(new Date(values.fromDate) > new Date(values.toDate))
  );

