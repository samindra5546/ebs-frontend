import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import useGET from '@accounting/hooks/use-get.hook';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import { buildQueryString } from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';
import { FORM_TEXTS } from '@accounting/utils/formText';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useRef } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import useBranches from '../useBranches';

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

  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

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
  const { isActiveBranchConsolidated } = useBranches();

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
      options: voucherTypeDropDown,
      isRequired: true
    },
    {
      type: 'text',
      name: 'batchCode',
      label: 'Batch Number',
      placeholder: 'Enter Code'
    },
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
      label: 'Particular',
      placeholder: 'Enter Particular'
    }
  ];

  const staticAccordionFields = [
    {
      type: 'searchableDropdown',
      name: 'dataSource',
      label: 'Data Source',
      options: dataSourceDropdown
    }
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

  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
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
      // The branch's own base currency means "as booked" and goes out as null;
      // anything else is a real conversion target - see toReportPayloadCurrency.
      currencyCode: toPayloadCurrency(data?.currencyCode),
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
        dimensionItem: Object.keys(dimensionData ?? {}).length
          ? JSON.stringify({ ...dimensionData })
          : null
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
                errors={errors}
                {...(field?.type === 'searchableDropdown' && {
                  options: field?.options,
                  isClearable: true
                })}
                {...(field?.type === 'searchableMultiselectDropdown' && {
                  options: field?.options
                })}
                {...(field?.type === 'datePicker' && {
                  canEdit: true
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
                {staticAccordionFields?.map((field) => (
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

              {dimensionLoading ? (
                <InputLoaderSkeleton count={4} lg={6} xl={4} xxl={3} />
              ) : (
                <Row>
                  {dimensionFields?.map((field) => (
                    <Col key={field?.name} lg={6} xl={4} xxl={3}>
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
