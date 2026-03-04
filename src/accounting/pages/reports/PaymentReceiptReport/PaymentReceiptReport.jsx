import React, { useEffect, useMemo, useState } from 'react';
import AccPageTitle from '../../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import PaymentReceiptReportPreview from './PaymentReceiptReportPreview';
import { useForm } from 'react-hook-form';
import { getActiveBranch } from '../../../../utilities/localStorage';
import { useUserContext } from '../../../../context/UserProvider';
import CommonInputFields from '../../../components/common/CommonInputFields';
import { FORM_TEXTS } from '../../../utils/formText';
import formatDate from '../../../utils/formatDate';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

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
  const isActiveBranchConsolidated =
    activeBranch?.branchTypeName === 'ConsolidateBranch';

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
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      commaSeparatedBranchIds: isActiveBranchConsolidated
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
      'commaSeparatedBranchIds',
      isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }],
      {
        shouldDirty: true
      }
    );
  };

  const watchedBranches = watch('commaSeparatedBranchIds');

  const bdtOption = { value: 'bdt', label: 'BDT' };
  const usdOption = { value: 'usd', label: 'USD' };

  const consolidatedRadioOptions = useMemo(() => {
    if (!isActiveBranchConsolidated) return null;

    const uniqueCurrencies = [
      ...new Set(
        (watchedBranches || [])
          .map((b) => b.branchCurrency?.toLowerCase())
          .filter(Boolean)
      )
    ];

    if (uniqueCurrencies.length === 1) {
      const branchCurrency = uniqueCurrencies[0];
      if (branchCurrency !== 'bdt' && branchCurrency !== 'usd') {
        return [
          {
            value: branchCurrency,
            label: `${branchCurrency.toUpperCase()}`
          },
          bdtOption,
          usdOption
        ];
      }
    }

    return [bdtOption, usdOption];
  }, [watchedBranches, isActiveBranchConsolidated]);

  const nonConsolidatedOptions = useMemo(() => {
    const branchCurrency = activeBranch?.currencyCode?.toLowerCase();
    if (
      !branchCurrency ||
      branchCurrency === 'bdt' ||
      branchCurrency === 'usd'
    ) {
      return [bdtOption, usdOption];
    }

    return [
      { value: branchCurrency, label: branchCurrency.toUpperCase() },
      bdtOption,
      usdOption
    ];
  }, [activeBranch?.currencyCode]);

  useEffect(() => {
    if (!isActiveBranchConsolidated || !consolidatedRadioOptions) return;

    const validValues = new Set(consolidatedRadioOptions.map((o) => o?.value));
    const currentCurrency = watch('currencyCode');

    if (currentCurrency && !validValues.has(currentCurrency)) {
      setValue('currencyCode', consolidatedRadioOptions[0]?.value || 'bdt');
    }
  }, [consolidatedRadioOptions]);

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
      commaSeparatedBranchIds: data?.commaSeparatedBranchIds
        ?.map((b) => b?.value)
        ?.join(',')
    };
    console.log(formData);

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
          type: 'datePicker'
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker'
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
          name: 'commaSeparatedBranchIds',
          label: 'Branches',
          options: availableBranches ?? []
        },
        {
          type: 'radioGroup',
          name: 'currencyCode',
          label: 'Currency',
          dataLabel: 'label',
          dataValue: 'value',
          options: [
            {
              value: activeBranch?.currencyCode,
              label: `${activeBranch?.currencyCode}`
            },
            {
              value: 'bdt',
              label: 'BDT'
            },
            {
              value: 'usd',
              label: 'USD'
            }
          ]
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

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{PR_REPORT_FILTER_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <form onSubmit={handleSubmit(formSubmit)}>
                    <Row>
                      {filterFields.map((item) => (
                        <Col key={item?.id} sm={12}>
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
                              <Row>
                                {item?.options?.map((field, index) => (
                                  <Col key={index} lg={6}>
                                    <CommonInputFields
                                      name={field?.name}
                                      label={field?.label}
                                      type={field?.type}
                                      errors={errors}
                                      control={control}
                                      placeholder={field?.placeholder}
                                      required
                                      {...(field?.type === 'datePicker' && {
                                        canEdit: true
                                      })}
                                      {...(field?.type === 'radioGroup' && {
                                        options: isActiveBranchConsolidated
                                          ? consolidatedRadioOptions
                                          : nonConsolidatedOptions,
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
        </div>

        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '1' : null}>
              <AccordionItem eventKey="1">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">{PR_REPORT_PREVIEW_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <PaymentReceiptReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

const ValidationSchema = yup
  .object({
    commaSeparatedBranchIds: yup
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

