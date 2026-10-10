// --- third-party packages ---
import { useEffect, useState } from 'react';
// useMemo was only used by the contra account dropdown filters (commented out below).
// import { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
// import { BiSearch } from 'react-icons/bi';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { SubParentGlValidationSchemaForUpdate } from '@accounting/components/centralconfiguration/validation/sub-parent-gl-validation-schema';
import CommonFormLayout from '@accounting/components/common/CommonFormLayout';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
// import SearchModal from '@accounting/components/common/SearchModal';
// Only consumer was the Contra For dropdown options, now commented out.
// import useFilteredGlOptions from '@accounting/hooks/useFilteredGlOptions';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- other modules ---
// Only used by the Contra For dropdown options, now commented out.
// import { useUserContext } from '@/context/UserProvider';
// import { glNameCode } from '@assetManagement/Utils/glAccountFilters';

// --- local ---
import { isContraEligibleType } from './contraGl';

function UpdateByModalSubGl({ editData, onClose, refetch, isPrivate = false }) {
  const [showModal, setShowModal] = useState(false);
  const [showReconFor, setShowReconFor] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchemaForUpdate),
    values: {
      id: editData?.id,
      accParent: editData?.accParent ?? '',
      accName: editData?.accName ?? '',
      accountNo: editData?.accountNo ?? '',
      chartOfParentAccountId: editData?.chartOfParentAccountId ?? '',
      accStatus: editData?.accStatus ?? true,
      accLevel: editData?.accLevel ?? '',
      accParentName: editData?.accParentName ?? '',
      accCurrCode: editData?.accCurrCode ?? '',
      accTypeId: editData?.accTypeId ?? '',
      allowAutoTransaction: editData?.allowAutoTransaction ?? true,
      allowManualTransaction: editData?.allowManualTransaction ?? true,
      statementType: editData?.statementType ?? '',
      currencyInformationId: editData?.currencyInformationId ?? '',
      description: editData?.description ?? '',
      isOpenItem: editData?.isOpenItem ?? true,
      isReconGL: editData?.isReconGL ?? false,
      isContraGL: editData?.isContraGL ?? false,
      // contraGLFor: editData?.contraGLFor ?? '',
      openingBalance: editData?.openingBalance ?? '',
      openingBalanceDate: editData?.openingBalanceDate ?? '',
      reconGLFor: editData?.reconGLFor || '',
      cfsparentId: editData?.cfsparentId || null,
      accountCategoryId: editData?.accountCategoryId || null,
      accountSubType: editData?.accountSubType || null,
      ...(isPrivate ? { isPrivateGL: true } : {})
    }
  });

  const isReconAccount = watch('isReconGL');

  useEffect(() => {
    if (isReconAccount) {
      setValue('allowManualTransaction', false, { shouldDirty: true });
      setValue('reconGLFor', editData?.reconGLFor ?? '', { shouldDirty: true });
      setShowReconFor(true);
    } else {
      setValue(
        'allowManualTransaction',
        editData?.allowManualTransaction ?? true,
        { shouldDirty: true }
      );
      setValue('reconGLFor', '', { shouldDirty: true });
      setShowReconFor(false);
    }
  }, [isReconAccount]);

  // Contra account: only offered for an Asset / Liability / Equity GL. Changing the
  // parent puts both fields back to their defaults (getSelectedValueParentGlName).
  const accTypeIdWatch = watch('accTypeId');
  const isContra = !!watch('isContraGL');
  const showContra = isContraEligibleType(accTypeIdWatch);

  // useEffect(() => {
  //   if (!isContra) setValue('contraGLFor', '');
  // }, [isContra]);

  // // Same account type as this GL, recon and non-recon GLs together. Memoised
  // // on the type: the hook re-derives its options whenever the filter object's
  // // identity changes.
  // const contraFilters = useMemo(
  //   () => ({ contra: { accTypeIds: [Number(accTypeIdWatch)] } }),
  //   [accTypeIdWatch]
  // );
  // // Same rule as CreateSubsidiaryGL: the '000' branch segment exists for a
  // // MULTI-BRANCH company only, so a single-branch company gets no branch filter.
  // const { companyInfo } = useUserContext();
  // const glCodePrefix = companyInfo?.isMultiBranch ? '000' : '';
  // const { getOptions: getGlOptions } = useFilteredGlOptions(
  //   contraFilters,
  //   glCodePrefix,
  //   `${API.GetByGLCodeForGLMapping}?isActive=true&isContraGL=false&glCode=${accTypeIdWatch ?? ''}`,
  //   Boolean(accTypeIdWatch)
  // );
  // // The saved contra GL stays selectable even if the filter would drop it;
  // // editData.id is excluded: a GL can't be its own contra account.
  // const filteredContraOptions = getGlOptions(
  //   'contra',
  //   editData?.contraGLFor
  // ).filter((gl) => gl?.id !== editData?.id);
  // // getGlOptions can only re-add the saved GL if it is in the fetched list, and
  // // the GetByGLCodeForGLMapping list (branch / code filtered) may not contain
  // // it. Look the saved GL up by id so the select can still show "Name (code)"
  // // instead of staying blank (or showing the raw id).
  // const savedContraMissing =
  //   !!editData?.contraGLFor &&
  //   !filteredContraOptions.some((gl) => gl?.id === editData.contraGLFor);
  // const { data: savedContraData } = useGET(
  //   `${API.GetChartOfAccountById}/${editData?.contraGLFor}`,
  //   null,
  //   savedContraMissing
  // );
  // const savedContra = savedContraData?.data;
  // const contraOptions =
  //   savedContraMissing && savedContra
  //     ? [
  //         {
  //           id: editData.contraGLFor,
  //           displayLabel: glNameCode(
  //             savedContra?.accName,
  //             savedContra?.accountNo
  //           )
  //         },
  //         ...filteredContraOptions
  //       ]
  //     : filteredContraOptions;

  const { data: ReconGLForDD } = useGET(API.RECON_GL_FOR_DD);
  const { data: { data: subTypes = [] } = {} } = useGET(
    API.GetDropdownForAccountSubTypes
  );

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    onClose();
  };

  const { mutate, isLoading } = usePut(API.UpdateChartOfAccount, onSuccess);

  const _handleSubmit = (data) => {
    if (isLoading) return;

    const formData = {
      ...data,
      reconGLFor: parseInt(data?.reconGLFor) ?? 0,
      statementType: parseInt(data?.statementType) ?? 0,
      accountSubType: parseInt(data?.accountSubType) ?? null,
      accTypeId: parseInt(data?.accTypeId) ?? null,
      isContraGL: showContra && !!data?.isContraGL
      // contraGLFor is no longer sent - only the isContraGL flag is.
    };
    mutate(formData);
  };

  const getSelectedValueParentGlName = (obj) => {
    // AutoComplete also calls this on its own when the saved parent loads (the
    // lookup returns exactly one row), not only on a user pick. Reset contra
    // only when the parent really CHANGED, otherwise opening a contra GL
    // flashes Is Contra = Yes and then wipes it. The id is compared before it
    // is overwritten below, so it still holds the previous parent here.
    const parentChanged =
      String(getValues('chartOfParentAccountId') ?? '') !==
      String(obj?.id ?? '');
    if (parentChanged) {
      setValue('isContraGL', false, { shouldDirty: true });
      // setValue('contraGLFor', '', { shouldDirty: true });
    }
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const getItemFromParentGlTable = (obj) => {
    setValue('accParent', obj?.accountNo, { shouldDirty: true });
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const fields = [
    {
      label: 'Parent GL Code',
      name: 'accParent',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      placeholder: 'Enter Parent GL code',
      required: true,
      showSearchSpinner: true
    },
    {
      label: 'GL Name',
      name: 'accName',
      type: 'text',
      placeholder: 'Enter GL Name',
      // disabled: true,
      required: true
    },
    {
      label: 'Parent Name',
      name: 'accParentName',
      type: 'text',
      placeholder: 'Enter GL Name',
      disabled: true,
      required: true
    },
    {
      label: 'GL Code',
      name: 'accountNo',
      type: 'text',
      placeholder: 'GL code',
      required: true,
      disabled: true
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
      label: 'GL Level',
      name: 'accLevel',
      type: 'text',
      disabled: true,
      placeholder: 'GL level',
      required: false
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
      label: 'Manual Transaction',
      name: 'allowManualTransaction',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Recon Account',
      name: 'isReconGL',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Auto Transaction',
      name: 'allowAutoTransaction',
      type: 'booleanRadio',
      required: true
    },
    // The "Contra For" dropdown (and the line breaks that gave it its own row)
    // is commented out - only the Is Contra flag is shown.
    ...(showContra
      ? [{ label: 'Is Contra', name: 'isContraGL', type: 'booleanRadio' }]
      : []),
    // ...(showContra
    //   ? [
    //       { label: 'Is Contra', name: 'isContraGL', type: 'booleanRadio' },
    //       { name: 'contraBreakTop', lineBreak: true },
    //       ...(isContra
    //         ? [
    //             {
    //               label: 'Contra For',
    //               name: 'contraGLFor',
    //               type: 'dropdown',
    //               placeholder: 'Select Contra account',
    //               required: true,
    //               options: contraOptions,
    //               dataLabel: 'displayLabel',
    //               dataValue: 'id'
    //             }
    //           ]
    //         : []),
    //       { name: 'contraBreakBottom', lineBreak: true }
    //     ]
    //   : []),
    {
      label: 'Recon For',
      name: 'reconGLFor',
      type: 'dropdown',
      placeholder: 'Recon For',
      dataLabel: 'name',
      dataValue: 'id',
      options: ReconGLForDD?.data
    },
    {
      label: 'Status',
      name: 'accStatus',
      type: 'status',
      required: true
    },
    {
      label: 'Open Item',
      name: 'isOpenItem',
      type: 'booleanRadio'
    },
    {
      label: 'Statement Type',
      name: 'statementType',
      type: 'dropdown',
      placeholder: 'Select One',
      required: true,
      disabled: true,
      dataLabel: 'name',
      dataValue: 'id',
      options: [
        { name: 'Income Statement', id: 1 },
        { name: 'Balance Sheet', id: 2 }
      ]
    },
    {
      label: 'Description',
      name: 'description',
      type: 'textarea',
      placeholder: 'Enter Description'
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
    <CommonFormLayout closeBtn={onClose} title={'Update General Ledger'}>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((field) => (
                <Col lg={field?.lineBreak ? 12 : 6} key={field?.name}>
                  {field?.lineBreak ? null : field?.name === 'reconGLFor' ? (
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
                        {...(field?.name === 'accParent' && {
                          asyncOptionsUrl:
                            API.ChartOfParentAccountGetByGLCodeAndTypeId +
                            // No isContraGL - the user, 2026-10-10: the lookup
                            // does not need it.
                            `?isActive=true&currencyInformationId=${
                              editData?.currencyInformationId ?? ''
                            }&typeId=${editData?.accTypeId ?? ''}&glCode=`,
                          getSelectedValue: getSelectedValueParentGlName
                        })}
                      />
                      {/* {field?.name === 'accParent' && (
                        <Button
                          className="position-absolute top-0 p-1"
                          variant="primary"
                          style={{ padding: 0, left: '94%' }}>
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
              ))}
            </Row>

            <div className="d-flex justify-content-center pt-5 gap-3">
              <Button
                type="button"
                variant="danger"
                onClick={() => reset()}
                disabled={!isDirty || isLoading}>
                {FORM_TEXTS.CLEAR}
              </Button>

              <Button
                type="submit"
                variant="primary"
                disabled={!isDirty || isLoading}>
                {FORM_TEXTS.UPDATE}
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
}

export default UpdateByModalSubGl;
