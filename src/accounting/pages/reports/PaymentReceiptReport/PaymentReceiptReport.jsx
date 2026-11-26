// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { buildQueryString } from '@accounting/utils/commonFunc';
import { FORM_TEXTS } from '@accounting/utils/formText';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import FilterSection from '../FilterComponents/FilterSection';
import {
  FULL_SECTION,
  HALF_SECTION
} from '../FilterComponents/reportFilterLayout';
import useBranches from '../useBranches';
import PaymentReceiptReportPreview from './PaymentReceiptReportPreview';

// Report/PaymentReceipt's optional AccountSubType filter (2026-11-05). Left
// empty it is not sent, and the report covers every sub type. The list matches
// what GetDropdownForAccountSubTypes returns.
const ACCOUNT_SUB_TYPE_OPTIONS = [
  { id: 1, name: 'Cash' },
  { id: 2, name: 'Bank' },
  { id: 3, name: 'Mobile Banking' },
  { id: 4, name: 'Card' },
  { id: 5, name: 'Wallet' },
  // { id: 6, name: 'Current Asset' },
  // { id: 7, name: 'Non-Current Asset' },
  // { id: 8, name: 'Current Liability' },
  // { id: 9, name: 'Non-Current Liability' }
];

/** Ledger ids for the request, sorted so one selection is one URL/cache key. */
const toGlIds = (selected) =>
  (Array.isArray(selected) ? selected : [])
    .map((option) => option?.value)
    .filter(Boolean)
    .sort();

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

  const {
    operationalBranchesOnly: availableBranches,
    activeBranch,
    isActiveBranchConsolidated
  } = useBranches();

  const {
    handleSubmit,
    setValue,
    getValues,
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
      glIds: [],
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

  // ---------------------------------------------------------------------------
  // Ledgers (2026-11-19): picking an Account Sub Type loads that sub type's GLs
  // from GetByGLCode?branchIds=&accountSubType=, and the user may narrow the
  // report to some of them (sent as `glIds`). No sub type = no ledger list.
  //
  // `branchIds` scopes the lookup exactly as on Ledger Summary: the branches
  // picked in consolidated mode, the active branch otherwise - never the
  // consolidated roll-up branch itself, which books nothing.
  //
  // `isActive: true` is fixed for every sub type (user, 2026-11-26): only
  // active ledgers are offered.
  // ---------------------------------------------------------------------------
  const accountSubType = watch('accountSubType');
  const selectedBranches = watch('branchIds');

  const consolidatedBranchId = isActiveBranchConsolidated
    ? activeBranch?.branchId
    : null;

  const branchIdsQuery = useMemo(
    () =>
      (Array.isArray(selectedBranches) ? selectedBranches : [])
        ?.map((branch) => branch?.value)
        ?.filter(
          (branchId) =>
            Boolean(branchId) &&
            String(branchId) !== String(consolidatedBranchId)
        )
        ?.join(','),
    [selectedBranches, consolidatedBranchId]
  );

  const {
    data: subTypeGLs,
    isFetching: glLoading,
    isSuccess: glLoaded
  } = useGET(
    `${API.GlCode}?${buildQueryString({
      branchIds: branchIdsQuery,
      accountSubType,
      isActive: true
    })}`,
    null,
    !!branchIdsQuery && !!accountSubType
  );

  // "(number) - name", prefixed with the branch only when consolidated, where
  // the same account comes back once per branch (same label as Ledger Summary).
  const glOptions = useMemo(
    () =>
      subTypeGLs?.data?.map((gl) => ({
        label: [
          isActiveBranchConsolidated ? gl?.branchName : null,
          gl?.accountNo ? `(${gl?.accountNo})` : null,
          gl?.accName
        ]
          ?.filter(Boolean)
          ?.join(' - '),
        value: gl?.id
      })) ?? [],
    [subTypeGLs, isActiveBranchConsolidated]
  );

  // A Cash ledger means nothing once the sub type is Bank (or cleared), so a
  // sub-type change drops the picked ledgers. Compared against the previous
  // value so re-picking the same sub type keeps them.
  const previousSubType = useRef(accountSubType);
  useEffect(() => {
    if (previousSubType.current === accountSubType) return;
    previousSubType.current = accountSubType;
    if (getValues('glIds')?.length) setValue('glIds', []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountSubType]);

  // Narrowing the branches can drop ledgers that are picked: keep only the
  // ones still in the list. Gated on a settled, successful load so it never
  // prunes against an in-flight or stale list.
  useEffect(() => {
    if (!glLoaded || glLoading) return;
    const picked = getValues('glIds') ?? [];
    if (!picked.length) return;
    const available = new Set(glOptions.map((gl) => String(gl?.value)));
    const kept = picked.filter((gl) => available.has(String(gl?.value)));
    if (kept.length !== picked.length) setValue('glIds', kept);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glOptions, glLoaded, glLoading]);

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
      // Only alongside a sub type. None picked = every ledger of that sub type
      // (an empty array is dropped from the query string).
      glIds: data?.accountSubType ? toGlIds(data?.glIds) : [],
      isWithUnposted: Boolean(data?.isWithUnposted)
    };
    // console.log(formData);

    setParams(formData);
  };

  // Grouped by what each control DOES, like the other revamped report filters
  // (see reportFilterLayout.js) - 2026-11-19:
  //
  //   [ Date Range        | General Selection ]
  //   [ Account Selection                     ]
  //
  // Account Sub Type moved out of General Selection into Account Selection,
  // beside the ledger list it drives. A field's own `col` overrides its
  // section's `fieldCol`.
  const sections = [
    {
      name: 'dateRange',
      title: 'Date Range',
      ...HALF_SECTION,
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
      name: 'general',
      title: 'General Selection',
      ...HALF_SECTION,
      options: [
        // Rendered for a consolidated branch only (see isFieldShown).
        {
          type: 'searchableMultiselectDropdown',
          name: 'branchIds',
          label: 'Branches',
          options: availableBranches ?? [],
          required: true,
          col: { xs: 12 }
        },
        {
          type: 'radioGroup',
          name: 'currencyCode',
          label: 'Currency',
          required: true,
          col: { xs: 12, md: true }
        },
        {
          type: 'checkbox',
          name: 'isWithUnposted',
          text: 'With Unposted Entries',
          // Same row as the currency, pushed to its far right edge.
          col: { xs: 12, md: 'auto', className: 'ms-md-auto mt-4' }
        }
      ]
    },
    {
      name: 'account',
      title: 'Account Selection',
      ...FULL_SECTION,
      options: [
        {
          type: 'searchableDropdown',
          name: 'accountSubType',
          label: 'Account Sub Type',
          options: ACCOUNT_SUB_TYPE_OPTIONS,
          col: { xs: 12, md: 4, xl: 3 }
        },
        {
          type: 'searchableMultiselectDropdown',
          name: 'glIds',
          label: 'Ledgers',
          options: glOptions,
          col: { xs: 12, md: 8, xl: 9 }
        }
      ]
    }
  ];

  const isFieldShown = (field) =>
    field?.name === 'branchIds' ? isActiveBranchConsolidated : true;

  // Per-field props on top of the common ones in renderField.
  const fieldProps = (field) => {
    switch (field?.name) {
      case 'branchIds':
        return {
          options: field?.options,
          disabled: !isActiveBranchConsolidated
        };
      case 'glIds':
        return {
          options: field?.options,
          // Nothing to list until a sub type is picked.
          disabled: !accountSubType,
          isLoading: glLoading,
          ...(!accountSubType && {
            overrideStrings: {
              selectSomeItems: 'Select an Account Sub Type first'
            }
          })
        };
      default:
        break;
    }

    switch (field?.type) {
      case 'checkbox':
        return { text: field?.text };
      case 'datePicker':
        return { canEdit: true };
      case 'radioGroup':
        return {
          options: currencyOptions,
          dataLabel: 'label',
          dataValue: 'value'
        };
      case 'searchableDropdown':
        return {
          labelKey: 'name',
          valueKey: 'id',
          options: field?.options,
          isClearable: true
        };
      default:
        return {};
    }
  };

  const renderField = (field, section) => (
    <Col key={field?.name} {...(field?.col ?? section?.fieldCol)}>
      <CommonInputFields
        name={field?.name}
        label={field?.label}
        type={field?.type}
        errors={errors}
        control={control}
        placeholder={field?.placeholder}
        required={field?.required}
        floatingLabel={true}
        noBottomMargin={true}
        {...fieldProps(field)}
      />
    </Col>
  );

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
                  {sections.map((section) => (
                    <FilterSection
                      key={section?.name}
                      title={section?.title}
                      col={section?.col}>
                      {section?.options
                        ?.filter(isFieldShown)
                        ?.map((field) => renderField(field, section))}
                    </FilterSection>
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
