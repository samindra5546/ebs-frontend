//hook
import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import usePost from '../../../hooks/use-post.hook';
import SearchModal from '../../common/SearchModal';

//components
import { Button, Col, Form, InputGroup, Row } from 'react-bootstrap';
import CommonInputFields, {
  CustomFieldLayout
} from '../../common/CommonInputFields';

// APIs
import { API } from '../../../api/endpoints';

//icons
import { BiSearch } from 'react-icons/bi';

//notification toast
import { format } from 'date-fns';
import { useEffect } from 'react';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import useGET from '../../../hooks/use-get.hook';
// import usePut from '../../../hooks/use-put.hook';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import {
  allowOnlyIntegerNumber,
  allowOnlyIntegerNumberWithPasting
} from '../../../utils/commonFunc';
import { FORM_TEXTS } from '../../../utils/formText';
import SubParentGlValidationSchema from '../validation/sub-parent-gl-validation-schema';

const CreateSubsidiaryGL = ({ closeBtn, refetch, isPrivate = false }) => {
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
    data,
    isLoading: lastLoading,
    isError: fetchError,
    refetch: digitSumFetch
  } = useGET(
    API.SUBSIDIARY_DIGIT_SUM + `?ChartOfParentAccountId=` + fetchedId,
    null,
    fetchedId ? true : false
  );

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
      actualAccountNo: '',
      allowManualTransaction: true,
      allowAutoTransaction: true,
      branchConsolidation: 'all',
      currencyInformationId: '',
      chartOfParentAccountId: '',
      description: '',
      isReconGL: false,
      isOpenItem: true,
      reconGLFor: '',
      statementType: null,
      cfsparentId: null,
      accountCategoryId: null,
      ...(isPrivate ? { isPrivateGL: true } : {})
    }
  });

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
    setFetchedId(obj?.id);

    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const { mutate, isLoading } = usePost(API.AddChartOfAccount, onSuccess);

  // update sub gl
  // const updateParentGlEndPoint = API.UpdateChartOfParentAccount;
  // const { mutate: parentGlUpdatedData, isLoading: isloadingUpdate } = usePut(
  //   updateParentGlEndPoint,
  //   onSuccess
  // );

  const isReconAccount = watch('isReconGL');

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
    // editItem?.id ? parentGlUpdatedData(data) :
    const formData = {
      ...data,
      reconGLFor: parseInt(data?.reconGLFor) ?? 0,
      statementType: parseInt(data?.statementType) ?? 0,
      accountSubType: parseInt(data?.accountSubType) ?? null,
      accTypeId: parseInt(data?.accTypeId) ?? null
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
    setFetchedId(obj?.id);

    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const getSelectedValueCurrency = (obj) => {
    setValue('currencyInformationId', obj?.id, { shouldDirty: true });
  };

  const accParentWatch = watch('accParent');
  const accNoWatch = watch('accNo');

  const getActualGlCode = async () => {
    if (
      !accParentWatch ||
      !accNoWatch ||
      accParentWatch.length !== 5 ||
      accNoWatch.length < 3 ||
      accNoWatch.length > 6
    ) {
      setValue('accountNo', '', { shouldDirty: true });
      setValue('actualAccountNo', '', { shouldDirty: true });
      return;
    }

    const res = await accountingAxiosInstance.get(
      API.GetActualSubGLCode + '000' + accParentWatch + accNoWatch
    );

    if (res?.data) {
      setValue('accountNo', '000' + accParentWatch + accNoWatch, {
        shouldDirty: true
      });
      setValue('actualAccountNo', res?.data, { shouldDirty: true });
    }
  };

  useEffect(() => {
    getActualGlCode();
  }, [accParentWatch, accNoWatch]);

  // Function to check if a date is weekend
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, 'EEE');
    return !weekend.includes(abbreviatedDayName);
  };

  // form text
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  const fields = [
    {
      label: 'Parent GL Code',
      name: 'accParent_',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      placeholder: 'Enter Parent GL code',
      required: true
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
    {
      label: 'Actual GL Code',
      name: 'actualAccountNo',
      type: 'text',
      placeholder: 'GL code',
      disabled: true,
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
      label: 'GL Name',
      name: 'accName',
      type: 'text',
      placeholder: 'Enter GL Name',
      // disabled: true,
      required: true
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
    {
      label: 'Recon Account',
      name: 'isReconGL',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Manual Transaction',
      name: 'allowManualTransaction',
      type: 'booleanRadio',
      required: true
    },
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
      label: 'Auto Transaction',
      name: 'allowAutoTransaction',
      required: true,
      type: 'booleanRadio'
    },
    {
      label: 'Open Item',
      name: 'isOpenItem',
      // required: true,
      type: 'booleanRadio'
    },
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
      disabled: false,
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
                          <InputGroup.Text>
                            000
                            {watch('accParent') ? watch('accParent') : ''}
                          </InputGroup.Text>
                          <Form.Control
                            value={value}
                            type="text"
                            inputMode="numeric"
                            onKeyDown={allowOnlyIntegerNumber}
                            onPaste={allowOnlyIntegerNumberWithPasting}
                            onChange={(e) => {
                              const input = e.target.value
                                .replace(/[^0-9]/g, '')
                                .slice(0, 6);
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
                                      `?isActive=true&glCode=`,
                                    getSelectedValue:
                                      getSelectedValueParentGlName
                                  }
                                : null)}
                      />

                      {field?.name === 'accParent_' && (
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
                      )}
                    </div>
                  )}
                </Col>
              )
            )}
          </Row>

          <div className="d-flex align-items-center justify-content-center gap-3">
            <Button
              type="reset"
              disabled={!isDirty}
              variant="danger"
              onClick={() => reset()}>
              {CLEAR}
            </Button>

            <Button type="submit" variant="success" disabled={!isDirty}>
              {SUBMIT}
            </Button>
          </div>
        </form>
        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={'p'}
          getItemFromParentGlTable={getItemFromParentGlTable}
          status={true}
        />
      </div>
    </div>
  );
};

export default CreateSubsidiaryGL;

