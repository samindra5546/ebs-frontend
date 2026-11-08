// --- third-party packages ---
import { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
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

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { FORM_TEXTS } from '@accounting/utils/formText';
import formatDate from '@accounting/utils/formatDate';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import useBranches from '../useBranches';
import PaymentReceiptReportPreview from './PaymentReceiptReportPreview';

// Report/PaymentReceipt's optional AccountSubType filter (2026-11-05). Left
// empty it is not sent, and the report covers both.
const ACCOUNT_SUB_TYPE_OPTIONS = [
  { id: 1, name: 'Cash' },
  { id: 2, name: 'Bank' }
];

const PaymentReceiptReport = () => {
  const {
    PR_REPORT,
    REPORT_TITLE_TXT,
    PR_REPORT_FILTER_TXT,
    PR_REPORT_PREVIEW_TXT
  } = BREADCRUMB_TEXT.report;
  const { CLEAR, GEN_REP } = FORM_TEXTS;

  const [params, setParams] = useState({});

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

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

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(ValidationSchema),
    defaultValues: {
      toDate: '',
      fromDate: '',
      accountSubType: null,
      isWithUnposted: false,
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  const setInitialValue = () => {
    setValue(
      'currencyCode',
      isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      {
        shouldDirty: true
      }
    );
    setValue(
      'branchIds',
      isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }],
      {
        shouldDirty: true
      }
    );
  };

  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  useEffect(() => {
    if (Object.keys(params).length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  const formSubmit = (data) => {
    const formData = {
      ...data,
      toDate: formatDate(data?.toDate) ?? '',
      fromDate: formatDate(data?.fromDate) ?? '',
      // Branch base currency => null ("as booked"); see toReportPayloadCurrency.
      currencyCode: toPayloadCurrency(data?.currencyCode),
      branchIds: data?.branchIds?.map((b) => b?.value)?.join(','),
      // null is dropped from the query string, i.e. Cash and Bank both.
      accountSubType: data?.accountSubType || null,
      isWithUnposted: Boolean(data?.isWithUnposted)
    };
    // console.log(formData);

    setParams(formData);
  };

  const filterFields = [
    {
      id: 1,
      name: 'dateRange',
      title: 'Date Range',
      options: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true
        }
      ]
    },
    {
      id: 2,
      name: 'Others',
      title: 'General Selection',
      options: [
        {
          type: 'searchableMultiselectDropdown',
          name: 'branchIds',
          label: 'Branches',
          options: availableBranches ?? [],
          required: true
        },
        {
          type: 'radioGroup',
          name: 'currencyCode',
          label: 'Currency',
          dataLabel: 'label',
          dataValue: 'value',
          required: true
        },
        {
          type: 'checkbox',
          name: 'isWithUnposted',
          text: 'With Unposted Entries'
        },
        {
          type: 'searchableDropdown',
          name: 'accountSubType',
          label: 'Account Sub Type',
          options: ACCOUNT_SUB_TYPE_OPTIONS
        }
      ]
    }
  ];

  return (
    <>
      <AccPageTitle
        activeMenu={PR_REPORT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={PR_REPORT}
      />

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion0Open ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion0Toggle}>
              <span className="fs-5 fw-bold">{PR_REPORT_FILTER_TXT}</span>
            </AccordionHeader>
            <AccordionBody>
              <form onSubmit={handleSubmit(formSubmit)}>
                <Row>
                  {filterFields.map((item) => (
                    <Col key={item?.id} xl={item?.name === 'Others' ? 7 : 5}>
                      <fieldset
                        className="border border-2 rounded"
                        style={{
                          marginBottom: '1rem',
                          paddingLeft: '1rem',
                          paddingRight: '1rem'
                        }}>
                        <legend className="float-none w-auto fs-4 fw-bold">
                          {item?.title}
                        </legend>

                        <>
                          <Row
                            // Tight gutter between the fields in a row.
                            className={`gx-1 ${
                              item?.name === 'Others' ? 'flex-xl-nowrap' : ''
                            }`}>
                            {item?.options
                              ?.filter((field) =>
                                field?.name === 'branchIds'
                                  ? isActiveBranchConsolidated
                                  : true
                              )
                              ?.map((field, index) => (
                                <Col
                                  key={index}
                                  xl={item?.name === 'Others' ? true : 6}
                                  // General Selection: one row, one line
                                  // from xl up (wraps below that).
                                  style={
                                    item?.name === 'Others'
                                      ? { whiteSpace: 'nowrap' }
                                      : undefined
                                  }>
                                  <CommonInputFields
                                    name={field?.name}
                                    label={field?.label}
                                    type={field?.type}
                                    errors={errors}
                                    control={control}
                                    placeholder={field?.placeholder}
                                    required={field?.required}
                                    {...(field?.type === 'checkbox' && {
                                      text: field?.text
                                    })}
                                    {...(field?.type === 'datePicker' && {
                                      canEdit: true
                                    })}
                                    {...(field?.type === 'radioGroup' && {
                                      options: currencyOptions,
                                      dataLabel: field?.dataLabel,
                                      dataValue: field?.dataValue
                                    })}
                                    {...(field?.type ===
                                      'searchableMultiselectDropdown' && {
                                      options: field?.options,
                                      disabled: !isActiveBranchConsolidated
                                      // onChangeCustom: (data) =>
                                      //     console.log(data)
                                    })}
                                    {...(field?.type ===
                                      'searchableDropdown' && {
                                      labelCol: 6,
                                      options: field?.options,
                                      isClearable: true
                                    })}
                                  />
                                </Col>
                              ))}
                          </Row>
                        </>
                      </fieldset>
                    </Col>
                  ))}
                </Row>

                {errors?.['']?.message && (
                  <p className="text-danger m-0 pb-2 text-center">
                    {errors?.['']?.message}
                  </p>
                )}

                <div className="d-flex align-items-center justify-content-center gap-3">
                  <Button
                    type="reset"
                    variant="danger"
                    onClick={() => {
                      reset();
                      setInitialValue();
                    }}>
                    {CLEAR}
                  </Button>

                  <Button type="submit" variant="success">
                    {GEN_REP}
                  </Button>
                </div>
              </form>
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion1Open ? '1' : null}>
          <AccordionItem eventKey="1" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion1Toggle}>
              <span className="fs-5 fw-bold">{PR_REPORT_PREVIEW_TXT}</span>
            </AccordionHeader>
            <AccordionBody>
              <PaymentReceiptReportPreview params={params} />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

const ValidationSchema = yup
  .object({
    branchIds: yup
      .array()
      .min(1, 'At least a Branch is required')
      .required('At least a Branch is required'),
    currencyCode: yup.string().trim().required('Currency is required'),
    fromDate: yup.string().trim().required('Start Date is required'),
    toDate: yup.string().trim().required('End Date is required')
  })
  .required()
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => !(new Date(values.fromDate) > new Date(values.toDate))
  );

export default PaymentReceiptReport;
