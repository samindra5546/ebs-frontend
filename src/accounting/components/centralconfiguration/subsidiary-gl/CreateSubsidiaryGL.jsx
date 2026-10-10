// --- third-party packages ---
import { useEffect, useState } from 'react';
// useMemo was only used by the contra account dropdown filters (commented out below).
// import { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Form, InputGroup, Row } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
// import { BiSearch } from 'react-icons/bi';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import SubParentGlValidationSchema from '@accounting/components/centralconfiguration/validation/sub-parent-gl-validation-schema';
import CommonFormLayout from '@accounting/components/common/CommonFormLayout';
import CommonInputFields, {
  CustomFieldLayout
} from '@accounting/components/common/CommonInputFields';
// import SearchModal from '@accounting/components/common/SearchModal';
// Only consumer was the Contra For dropdown options, now commented out.
// import useFilteredGlOptions from '@accounting/hooks/useFilteredGlOptions';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
// import usePut from '@accounting/hooks/use-put.hook';
// Only consumer was the GetActualSubGLCode lookup below, now commented out.
// import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import {
  allowOnlyIntegerNumber,
  allowOnlyIntegerNumberWithPasting
} from '@accounting/utils/commonFunc';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import { isContraEligibleType } from './contraGl';

const CreateSubsidiaryGL = ({
  closeBtn,
  refetch,
  isPrivate = false,
  title = 'Create General Ledger'
}) => {
  // "Account For" is only a real choice for a multi-branch company. With a
  // single branch there is nothing to consolidate or make virtual, so the
  // field is locked to 'all'.
  const { companyInfo } = useUserContext();
  const isMultiBranchAllowed = !!companyInfo?.isMultiBranch;
  const [showModal, setShowModal] = useState(false);
  const [showReconFor, setShowReconFor] = useState(false);
  const [fetchedId, setFetchedId] = useState('');

  const accountTypeId = {
    asset: 1,
    liability: 2,
    equity: 3,
    income: 4,
    expense: 5
  };

  const setAccountType = (checkVal) => {
    const incomeStatementId = 1;
    const balanceSheetId = 2;

    if (
      checkVal === accountTypeId?.asset ||
      checkVal === accountTypeId?.liability ||
      checkVal === accountTypeId?.equity
    ) {
      return balanceSheetId;
    } else if (
      checkVal === accountTypeId?.income ||
      checkVal === accountTypeId?.expense
    ) {
      return incomeStatementId;
    } else return null;
  };

  const {
    data
    // refetch: digitSumFetch
  } = useGET(
    API.SUBSIDIARY_DIGIT_SUM + `?ChartOfParentAccountId=` + fetchedId,
    null,
    Boolean(fetchedId)
  );

  /**
   * GetSubsidiryDigitSuggation returns the next free code for this parent (e.g.
   * "001"), and its LENGTH is the GL-code width this parent accepts. The user
   * may keep the suggested digits or clear them and type their own, but not
   * extend past that width - so the cap is derived from the suggestion rather
   * than the old hardcoded 6.
   *
   * There are no fixed bounds any more - the schema's old .min(3)/.max(6) are
   * commented out and replaced by an exact-length rule fed from this same
   * number, so the input cap and validation are one decision rather than two
   * that can disagree.
   *
   * String()-coerced because `.length` on a numeric response would be
   * undefined. `undefined` (not 0) when there is no suggestion yet: a 0 cap
   * would make the field impossible to type in, whereas undefined leaves both
   * `maxLength` and `slice` uncapped until a parent GL is chosen.
   */
  const suggestedAccNo = String(data?.data ?? '');
  const accNoMaxLength = suggestedAccNo.length || undefined;

  // All Function
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchema),
    // Read by the schema's accNo exact-length test. RHF re-assigns
    // `control._options` on every render, so this refreshes as soon as the
    // digit suggestion resolves rather than being frozen at mount.
    context: { accNoLength: suggestedAccNo.length },
    defaultValues: {
      accNo: '',
      accName: '',
      accountNo: '',
      accLevel: '',
      accParent: '',
      accParentName: '',
      accTypeId: '',
      accCurrCode: '',
      accStatus: true,
      // Dropped from the payload - see the commented 'Actual GL Code' field
      // below. Left out of defaultValues so the key never reaches `formData`,
      // which is a plain `{...data}` spread.
      // actualAccountNo: '',
      allowManualTransaction: true,
      allowAutoTransaction: true,
      branchConsolidation: 'all',
      currencyInformationId: '',
      chartOfParentAccountId: '',
      description: '',
      isReconGL: false,
      isContraGL: false,
      // contraGLFor: '',
      isOpenItem: true,
      reconGLFor: '',
      statementType: null,
      cfsparentId: null,
      accountCategoryId: null,
      ...(isPrivate ? { isPrivateGL: true } : {})
    }
  });

  // `companyInfo` arrives asynchronously, so the field can be editable for the
  // first render or two. Force the value rather than trusting the 'all'
  // default: a selection made in that window would otherwise stick, invisibly,
  // inside a field that has since become disabled. Deliberately NOT
  // `shouldDirty` - this is a system-imposed value, and dirtiness is what
  // enables the Reset/Save buttons.
  useEffect(() => {
    if (!isMultiBranchAllowed) {
      setValue('branchConsolidation', 'all');
    }
  }, [isMultiBranchAllowed, setValue]);

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closeBtn();
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  useEffect(() => {
    setValue('accNo', data?.data, { shouldDirty: true });
  }, [data]);

  const parentGlCode = watch('accParent');

  useEffect(() => {
    if (parentGlCode == '') {
      setValue('accNo', '', { shouldDirty: true });
    }
  }, [parentGlCode]);

  //change this
  const getItemFromParentGlTable = (obj) => {
    setValue('statementType', setAccountType(obj?.accTypeId), {
      shouldDirty: true
    });
    if (obj?.accountNo) {
      setValue('accParent', obj?.accountNo, { shouldDirty: true });
      setValue('accParent_', obj?.accountNo, { shouldDirty: true });
    }

    setValue('accTypeId', obj?.accTypeId, { shouldDirty: true });
    setValue('accCurrCode', obj?.currencyCode, { shouldDirty: true });
    setValue('currencyInformationId', obj?.currencyInformationId, {
      shouldDirty: true
    });
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    resetContra();
    setFetchedId(obj?.id);

    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const { mutate, isLoading: isSubmitting } = usePost(
    API.AddChartOfAccount,
    onSuccess
  );

  // update sub gl
  // const updateParentGlEndPoint = API.UpdateChartOfParentAccount;
  // const { mutate: parentGlUpdatedData, isLoading: isloadingUpdate } = usePut(
  //   updateParentGlEndPoint,
  //   onSuccess
  // );

  const isReconAccount = watch('isReconGL');

  // Contra account: only offered for an Asset / Liability / Equity parent. Changing the
  // parent puts both fields back to their defaults (see resetContra callers).
  const accTypeIdWatch = watch('accTypeId');
  const isContra = !!watch('isContraGL');
  const showContra = isContraEligibleType(accTypeIdWatch);

  function resetContra() {
    setValue('isContraGL', false, { shouldDirty: true });
    // setValue('contraGLFor', '', { shouldDirty: true });
  }

  // useEffect(() => {
  //   if (!isContra) setValue('contraGLFor', '');
  // }, [isContra]);

  /**
   * The leading '000' is the branch segment of a sub-GL code, so it belongs to
   * a MULTI-BRANCH company only. A single-branch company's code is just
   * parent + GL, with no branch segment to pad.
   *
   * Defined once and reused by both the submitted `accountNo` and the prefix
   * chip shown in front of the GL Code input, so what the user reads can never
   * disagree with what is saved. (It also fed the GetActualSubGLCode lookup
   * before that was commented out.)
   */
  const glCodePrefix = isMultiBranchAllowed ? '000' : '';

  // // Same account type as the parent, recon and non-recon GLs together.
  // // Memoised on the type: the hook re-derives its options whenever the filter
  // // object's identity changes.
  // const contraFilters = useMemo(
  //   () => ({ contra: { accTypeIds: [Number(accTypeIdWatch)] } }),
  //   [accTypeIdWatch]
  // );
  // // Contra accounts are limited to the same branch segment as the code being
  // // built; a single-branch company has no segment, so nothing is filtered.
  // const { getOptions: getGlOptions } = useFilteredGlOptions(
  //   contraFilters,
  //   glCodePrefix,
  //   `${API.GetByGLCodeForGLMapping}?isActive=true&isContraGL=false&glCode=${accTypeIdWatch ?? ''}`,
  //   // Only after a Parent GL is selected (that is what sets accTypeId).
  //   Boolean(accTypeIdWatch)
  // );
  // // Contra GLs are already excluded by the API (isContraGL=false).
  // const contraOptions = getGlOptions('contra');

  const { data: ReconGLForDD } = useGET(API.RECON_GL_FOR_DD);
  const { data: { data: subTypes = [] } = {} } = useGET(
    API.GetDropdownForAccountSubTypes
  );

  useEffect(() => {
    if (isReconAccount) {
      setValue('allowManualTransaction', false, { shouldDirty: true });
      setValue('reconGLFor', '', { shouldDirty: true });
      setShowReconFor(true);
    } else {
      setValue('reconGLFor', '', { shouldDirty: true });
      setShowReconFor(false);
    }
  }, [isReconAccount]);

  const _handleSubmit = (data) => {
    if (isSubmitting) return;

    // editItem?.id ? parentGlUpdatedData(data) :
    const formData = {
      ...data,
      reconGLFor: parseInt(data?.reconGLFor) ?? 0,
      statementType: parseInt(data?.statementType) ?? 0,
      accountSubType: parseInt(data?.accountSubType) ?? null,
      accTypeId: parseInt(data?.accTypeId) ?? null,
      isContraGL: showContra && !!data?.isContraGL
      // contraGLFor is no longer sent - only the isContraGL flag is.
    };
    // console.log(formData);
    mutate(formData);
  };

  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });
  };

  const getSelectedValueAccountId = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });
  };

  const getSelectedValueParentGlName = (obj) => {
    setValue('accParent', obj?.accountNo, { shouldDirty: true });
    setValue('statementType', setAccountType(obj?.accTypeId), {
      shouldDirty: true
    });
    setValue('accTypeId', obj?.accTypeId, { shouldDirty: true });
    setValue('accCurrCode', obj?.currencyCode, { shouldDirty: true });
    setValue('currencyInformationId', obj?.currencyInformationId, {
      shouldDirty: true
    });
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    resetContra();
    setFetchedId(obj?.id);

    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const getSelectedValueCurrency = (obj) => {
    setValue('currencyInformationId', obj?.id, { shouldDirty: true });
  };

  const accParentWatch = watch('accParent');
  const accNoWatch = watch('accNo');

  // What the GL Code input shows as its leading, non-editable segment.
  const glCodeDisplayPrefix = `${glCodePrefix}${accParentWatch ?? ''}`;

  const getActualGlCode = async () => {
    // String()-coerced: the suggestion effect writes `data?.data` straight into
    // accNo, and if the API returns it as a number `.length` is undefined -
    // which would read as a length mismatch and wipe accountNo.
    const accParentText = String(accParentWatch ?? '');
    const accNoText = String(accNoWatch ?? '');

    if (
      // Parent width is variable too (schema's exact-5 rule is commented
      // out), so only require that a parent code is present.
      !accParentText ||
      !accNoText ||
      // accParentWatch.length !== 5 ||
      // Same exact-width rule as the schema's accNo test (the width is the
      // suggestion's length, not a fixed 3..6). With no suggestion yet there
      // is nothing to measure against, so - like the schema - don't block.
      (accNoMaxLength && accNoText.length !== accNoMaxLength)
      // accNoWatch.length < 3 ||
      // accNoWatch.length > 6
    ) {
      setValue('accountNo', '', { shouldDirty: true });
      // setValue('actualAccountNo', '', { shouldDirty: true });
      return;
    }

    const composedAccountNo = glCodePrefix + accParentText + accNoText;
    setValue('accountNo', composedAccountNo, { shouldDirty: true });

    // const res = await accountingAxiosInstance.get(
    //   API.GetActualSubGLCode + composedAccountNo
    // );

    // The lookup above is commented out because its only product was
    // actualAccountNo, which is no longer sent. `accountNo` is composed purely
    // from the prefix + parent + GL code, so it no longer waits on (or is
    // gated by) a round trip. Restoring the lookup means restoring the
    // `if (res?.data)` guard around the setValue as well.
    // if (res?.data) {
    //   setValue('accountNo', composedAccountNo, { shouldDirty: true });
    //   setValue('actualAccountNo', res?.data, { shouldDirty: true });
    // }
  };

  // `isMultiBranchAllowed` is a real dependency, not decoration: `companyInfo`
  // arrives asynchronously (same caveat as the branchConsolidation effect
  // above), so a code typed before it lands would otherwise keep whichever
  // prefix was in force at that moment and never be recomputed.
  useEffect(() => {
    getActualGlCode();
  }, [accParentWatch, accNoWatch, accNoMaxLength, isMultiBranchAllowed]);

  // form text
  const { CLEAR, SUBMIT } = FORM_TEXTS;

  // Field defs that get re-ordered around the contra fields below.
  const reconAccountField = {
    label: 'Recon Account',
    name: 'isReconGL',
    type: 'booleanRadio',
    required: true
  };
  const manualTransactionField = {
    label: 'Manual Transaction',
    name: 'allowManualTransaction',
    type: 'booleanRadio',
    required: true
  };
  const reconForField = {
    label: 'Recon For',
    name: 'reconGLFor',
    type: 'dropdown',
    placeholder: 'Recon For',
    dataLabel: 'name',
    dataValue: 'id',
    options: ReconGLForDD?.data
  };
  const autoTransactionField = {
    label: 'Auto Transaction',
    name: 'allowAutoTransaction',
    required: true,
    type: 'booleanRadio'
  };
  const openItemField = {
    label: 'Open Item',
    name: 'isOpenItem',
    // required: true,
    type: 'booleanRadio'
  };
  const isContraField = {
    label: 'Is Contra',
    name: 'isContraGL',
    type: 'booleanRadio'
  };
  // const contraGlField = {
  //   label: 'Contra For',
  //   name: 'contraGLFor',
  //   type: 'dropdown',
  //   placeholder: 'Select Contra account',
  //   required: true,
  //   options: contraOptions,
  //   dataLabel: 'displayLabel',
  //   dataValue: 'id'
  // };

  /**
   * Two-column grid, row by row (left | right). Manual and Auto Transaction
   * stay in the LEFT column in every state; the right column reads
   * Is Contra, Contra account (under it), Recon Account, Recon For.
   *
   *   not Asset/Liab/Equity   Is Contra = No         Is Contra = Yes
   *   Recon Account | -        Is Contra             Is Contra
   *   Manual | Recon For       Manual | Recon Acc    Manual | Contra account
   *   Auto | Open Item         Auto | Recon For      Auto | Recon Account
   *                            Open Item | Status    Open Item | Recon For
   */
  const reconAndContraFields = !showContra
    ? [
        reconAccountField,
        manualTransactionField,
        reconForField,
        autoTransactionField,
        openItemField
      ]
    : [
        isContraField,
        manualTransactionField,
        reconAccountField,
        autoTransactionField,
        reconForField,
        openItemField
      ];
  // The "Contra For" dropdown (contraGlField) used to sit in an isContra = Yes layout:
  // isContraField, manualTransactionField, contraGlField, autoTransactionField,
  // reconAccountField, openItemField, reconForField

  const fields = [
    {
      label: 'Parent GL Code',
      name: 'accParent_',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      placeholder: 'Enter Parent GL code',
      required: true,
      showSearchSpinner: true
    },
    {
      label: 'GL Code',
      name: 'accNo',
      placeholder: 'GL code',
      required: true
    },
    {
      label: 'Parent GL Name',
      name: 'accParentName',
      type: 'text',
      placeholder: 'Parent GL Name',
      required: false,
      disabled: true
    },
    // `actualAccountNo` is no longer required by the backend, so the read-only
    // display of it is hidden. Commented, not deleted - the value is still
    // returned by API.GetActualSubGLCode if it is ever wanted back.
    // {
    //   label: 'Actual GL Code',
    //   name: 'actualAccountNo',
    //   type: 'text',
    //   placeholder: 'GL code',
    //   disabled: true,
    //   required: true
    // },
    {
      label: 'GL Name',
      name: 'accName',
      type: 'text',
      placeholder: 'Enter GL Name',
      // disabled: true,
      required: true
    },
    {
      label: 'Account Type',
      name: 'accTypeId',
      type: 'dropdown',
      placeholder: 'Account Type',
      required: true,
      asyncOptionsUrl: API.GetDropdownForAccTypes,
      dataLabel: 'name',
      dataValue: 'id',
      disabled: true
    },
    {
      label: 'Currency',
      name: 'accCurrCode',
      type: 'dropdown',
      asyncOptionsUrl: API.DropdownForCurrency,
      dataLabel: 'code',
      dataValue: 'code',
      placeholder: 'Currency',
      required: true,
      disabled: true
    },
    {
      label: 'GL Level',
      name: 'accLevel',
      type: 'text',
      disabled: true,
      placeholder: 'GL level',
      required: false
    },
    ...reconAndContraFields,
    {
      label: 'Status',
      name: 'accStatus',
      type: 'status',
      required: true
    },
    {
      label: 'Statement Type',
      name: 'statementType',
      type: 'dropdown',
      placeholder: 'Select One',
      required: true,
      // asyncOptionsUrl: API.DropdownForAccount,
      dataLabel: 'name',
      dataValue: 'id',
      disabled: true,
      options: [
        { name: 'Income Statement', id: 1 },
        { name: 'Balance Sheet', id: 2 }
      ]
    },
    {
      label: 'Account For',
      name: 'branchConsolidation',
      type: 'dropdown',
      // Editable only for a multi-branch company; otherwise locked to the
      // 'all' default that the effect above also enforces on the value.
      disabled: !isMultiBranchAllowed,
      placeholder: 'Select Consolidation',
      required: true,
      options: [
        { label: 'All Branch', value: 'all' },
        { label: 'Consolidate Branch', value: 'consolidate' },
        { label: 'virtual Branch', value: 'virtual' }
      ],
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Description',
      name: 'description',
      type: 'textarea',
      // disabled: true,
      placeholder: 'Enter Description'
      // required: false
    },
    {
      label: 'Account Sub Type',
      name: 'accountSubType',
      type: 'dropdown',
      disabled: false,
      placeholder: 'Select one',
      required: false,
      options: subTypes,
      dataLabel: 'name',
      dataValue: 'id'
    },
    ...(isPrivate
      ? [
          {
            label: 'Is Private GL',
            name: 'isPrivateGL',
            type: 'booleanRadio',
            disabled: true
          }
        ]
      : [])
  ];

  return (
    <CommonFormLayout closeBtn={closeBtn} title={title}>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((field) =>
                field?.name === 'accNo' ? (
                  <Col xs={12} sm={6} key={field?.name}>
                    <CustomFieldLayout
                      label={field?.label}
                      errors={errors}
                      type={field?.type}
                      name={field?.name}
                      required={field?.required}>
                      <Controller
                        name={field?.name}
                        control={control}
                        render={({ field: { value, onChange, ...rest } }) => (
                          <InputGroup className="mb-3">
                            {/* Same prefix the submitted accountNo is built
                              from, so what the user sees in front of the input
                              is exactly what gets saved - a single-branch
                              company has no '000' branch segment. Hidden
                              entirely when there is nothing to show yet,
                              rather than rendering an empty chip. */}
                            {glCodeDisplayPrefix && (
                              <InputGroup.Text>
                                {glCodeDisplayPrefix}
                              </InputGroup.Text>
                            )}
                            <Form.Control
                              value={value}
                              type="text"
                              inputMode="numeric"
                              onKeyDown={allowOnlyIntegerNumber}
                              onPaste={allowOnlyIntegerNumberWithPasting}
                              maxLength={accNoMaxLength}
                              onChange={(e) => {
                                const input = e.target.value
                                  .replace(/\D/g, '')
                                  .slice(0, accNoMaxLength);
                                e.target.value = input;
                                onChange(e);
                                control.setError(field?.name, null);
                              }}
                            />
                          </InputGroup>
                        )}
                      />
                    </CustomFieldLayout>
                  </Col>
                ) : (
                  <Col xs={12} sm={6} key={field?.name}>
                    {field?.name === 'reconGLFor' ? (
                      <CommonInputFields
                        label={field?.label}
                        errors={errors}
                        type={field?.type}
                        name={field?.name}
                        placeholder={field?.placeholder}
                        control={control}
                        dataLabel={field?.dataLabel}
                        dataValue={field?.dataValue}
                        options={field?.options}
                        {...(showReconFor
                          ? { required: true, disabled: false }
                          : { required: false, disabled: true })}
                      />
                    ) : field?.name === 'allowManualTransaction' ? (
                      <CommonInputFields
                        label={field?.label}
                        errors={errors}
                        type={field?.type}
                        name={field?.name}
                        control={control}
                        required={field?.required}
                        {...(showReconFor
                          ? { disabled: true }
                          : { disabled: false })}
                      />
                    ) : (
                      <div className="position-relative">
                        <CommonInputFields
                          label={field?.label}
                          errors={errors}
                          type={field?.type}
                          name={field?.name}
                          control={control}
                          {...field}
                          {...(field?.name === 'accountNo'
                            ? { getSelectedValue: getSelectedValueAutoCom }
                            : field?.name === 'accCurrCode'
                              ? { getSelectedValue: getSelectedValueCurrency }
                              : field?.name === 'accountCategoryId'
                                ? {
                                    getSelectedValue: getSelectedValueAccountId
                                  }
                                : field?.name === 'accParent_'
                                  ? {
                                      asyncOptionsUrl:
                                        API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                        // No isContraGL - the user, 2026-10-10:
                                        // the lookup does not need it.
                                        `?isActive=true&glCode=`,
                                      getSelectedValue:
                                        getSelectedValueParentGlName
                                    }
                                  : null)}
                        />

                        {/* {field?.name === 'accParent_' && (
                        <Button
                          className="position-absolute top-0 p-2"
                          variant="outline-success"
                          style={{ right: 0 }}>
                          <BiSearch
                            size={25}
                            onClick={() => {
                              setShowModal(true);
                            }}
                          />
                        </Button>
                      )} */}
                      </div>
                    )}
                  </Col>
                )
              )}
            </Row>

            <div className="d-flex align-items-center justify-content-center gap-3">
              <Button
                type="reset"
                disabled={!isDirty || isSubmitting}
                variant="danger"
                onClick={() => reset()}>
                {CLEAR}
              </Button>

              <Button
                type="submit"
                variant="success"
                disabled={!isDirty || isSubmitting}>
                {SUBMIT}
              </Button>
            </div>
          </form>

          {/* <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={'p'}
          getItemFromParentGlTable={getItemFromParentGlTable}
          status={true}
        /> */}
        </div>
      </div>
    </CommonFormLayout>
  );
};

export default CreateSubsidiaryGL;
