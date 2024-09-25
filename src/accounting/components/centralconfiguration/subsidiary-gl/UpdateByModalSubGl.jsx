import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePut from '../../../hooks/use-put.hook';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonFormLayout from '../../common/CommonFormLayout';
import CommonInputFields from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import { SubParentGlValidationSchemaForUpdate } from '../validation/sub-parent-gl-validation-schema';

function UpdateByModalSubGl({ editData, onClose, refetch }) {
  const [showModal, setShowModal] = useState(false);
  const [showReconFor, setShowReconFor] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchemaForUpdate),
    values: {
      id: editData?.id,
      accParent: editData?.accParent ?? '',
      accName: editData?.accName ?? '',
      accountNo: editData?.accountNo ?? '',
      chartOfParentAccountId: editData?.chartOfParentAccountId ?? '',
      accStatus: editData?.accStatus ?? true,
      allowManualTransaction: editData?.allowManualTransaction ?? true,
      allowAutoTransaction: editData?.allowAutoTransaction ?? true,
      accLevel: editData?.accLevel ?? '',
      accParentName: editData?.accParentName ?? '',
      accCurrCode: editData?.accCurrCode ?? '',
      accTypeId: editData?.accTypeId ?? '',
      openingBalance: editData?.openingBalance ?? '',
      openingBalanceDate: editData?.openingBalanceDate ?? '',
      statementType: editData?.statementType ?? '',
      description: editData?.description ?? '',
      currencyInformationId: editData?.currencyInformationId ?? '',
      isOpenItem: editData?.isOpenItem ?? true,
      reconGLFor: editData?.reconGLFor ?? '',
      isReconGL: editData?.isReconGL ?? false
    }
  });

  const isReconAccount = watch('isReconGL');

  useEffect(() => {
    if (isReconAccount) {
      setValue('allowManualTransaction', false);
      setValue('reconGLFor', '');
      setShowReconFor(true);
    } else {
      setValue('reconGLFor', '');
      setShowReconFor(false);
    }
  }, [isReconAccount]);

  // Close Modal ...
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
    console.log(data);
    // mutate(data);
  };

  const getSelectedValueParentGlName = (obj) => {
    setValue('chartOfParentAccountId', obj?.id);
    setValue('accParentName', obj?.accName);
    obj?.accLevel && setValue('accLevel', parseInt(obj?.accLevel) + 1);
  };

  // const getSelectedValueAccountId = (obj) => {
  //   setValue('accountCategoryId', obj?.id);
  // };

  const getItemFromParentGlTable = (obj) => {
    // console.log(obj);
    setValue('accParent', obj?.accountNo);
  };

  return (
    <CommonFormLayout closebtn={onClose} title={'Update Subsidiary Ledger'}>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((field) => (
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
                        {...(field?.name === 'accParent' && {
                          asyncOptionsUrl:
                            API.ChartOfParentAccountGetByGLCodeAndTypeId +
                            `?isActive=true&currencyInformationId=${
                              editData?.currencyInformationId ?? ''
                            }&typeId=${editData?.accTypeId ?? ''}&glCode=`,
                          getSelectedValue: getSelectedValueParentGlName
                        })}
                        // {...(field?.name === 'accountCategoryId' && {
                        //   getSelectedValue: getSelectedValueAccountId
                        // })}
                      />
                      {field?.name === 'accParent' && (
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
                      )}
                    </div>
                  )}
                </Col>
              ))}
            </Row>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                {FORM_TEXTS.UPDATE}
              </Button>

              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={() => reset()}>
                {FORM_TEXTS.CLEAR}
              </button>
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
    </CommonFormLayout>
  );
}

export default UpdateByModalSubGl;

// const fields = [
//   {
//     label: 'Parent GL Code',
//     name: 'accParent',
//     type: 'autocomplete',
//     inputDisable: true,
//     dataLabel: 'accountNo',
//     dataValue: 'accountNo',
//     placeholder: 'Enter Parent GL code',
//     required: true
//   },
//   {
//     label: 'GL Code',
//     type: 'text',
//     name: 'accountNo',
//     placeholder: 'GL code',
//     disabled: true
//   },
//   {
//     label: 'Parent GL Name',
//     name: 'accParentName',
//     type: 'text',
//     placeholder: 'Parent GL Name',
//     required: false,
//     disabled: true
//   },
//   {
//     label: 'Subsidiary Ledger',
//     name: 'accName',
//     type: 'text',
//     placeholder: 'Subsidiary Ledger',
//     disabled: false,
//     required: true
//   },
//   // {
//   //   label: 'Account Category',
//   //   name: 'accountCategoryId',
//   //   type: 'dropdown',
//   //   placeholder: 'Account Category',
//   //   required: false,
//   //   asyncOptionsUrl: API.DropdownForAccount,
//   //   dataLabel: 'name',
//   //   dataValue: 'id'
//   // },
//   // {
//   //   label: 'Cash Flow Caption',
//   //   name: 'cfsparentId',
//   //   type: 'dropdown',
//   //   placeholder: 'Select Cash Flow',
//   //   required: true,
//   //   asyncOptionsUrl: API.GetDropdownForCFSParentDetails,
//   //   dataLabel: 'name',
//   //   dataValue: 'id'
//   // },
//   {
//     label: 'Currency',
//     name: 'accCurrCode',
//     type: 'text',
//     asyncOptionsUrl: API.currencydropdownyear,
//     dataLabel: 'code',
//     dataValue: 'code',
//     placeholder: 'Currency',
//     disabled: true
//   },
//   {
//     label: 'Account Type',
//     name: 'accTypeId',
//     type: 'dropdown',
//     placeholder: 'Select Account Type',
//     required: true,
//     asyncOptionsUrl: API.GetDropdownForAccTypes,
//     dataLabel: 'name',
//     dataValue: 'id',
//     disabled: true
//   },
//   {
//     label: 'GL Level',
//     name: 'accLevel',
//     type: 'text',
//     disabled: true,
//     placeholder: 'GL level',
//     required: false
//   },
//   {
//     label: 'Manual Transaction',
//     name: 'allowManualTransaction',
//     placeholder: 'Check Status',
//     type: 'booleanRadio'
//   },
//   {
//     label: 'Status',
//     name: 'accStatus',
//     placeholder: 'Check Status',
//     type: 'status'
//   },
//   {
//     label: 'Auto Transaction',
//     name: 'allowAutoTransaction',
//     placeholder: 'Check Status',
//     type: 'booleanRadio'
//   }
// ];

const fields = [
  {
    label: 'GL Name',
    name: 'accName',
    type: 'text',
    placeholder: 'Enter GL Name',
    // disabled: true,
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
    asyncOptionsUrl: API.currencydropdownyear,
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
  {
    label: 'Recon For',
    name: 'reconGLFor',
    type: 'dropdown',
    placeholder: 'Account Type',
    // required: true,
    // asyncOptionsUrl: API.DropdownForAccount,
    dataLabel: 'name',
    dataValue: 'value',
    options: [
      { name: 'Vendor', value: 'Vendor' },
      { name: 'Customer', value: 'Customer' },
      { name: 'Bank', value: 'Bank' }
    ]
  },
  {
    label: 'Status',
    name: 'accStatus',
    type: 'status',
    required: true
  },
  {
    label: 'Opening Balance',
    name: 'openingBalance',
    type: 'number',
    placeholder: 'Enter Opening Balance Amount'
    // disabled: true,
    // required: true
  },
  {
    label: 'Open Item',
    name: 'isOpenItem',
    // required: true,
    type: 'booleanRadio'
  },
  {
    label: 'Opening Balance Date',
    name: 'openingBalanceDate',
    type: 'datePicker',
    // placeholder: 'Enter TXN Date',
    // disabled: true,
    required: true
  },
  {
    label: 'Statement Type',
    name: 'statementType',
    type: 'dropdown',
    placeholder: 'Select One',
    // required: true,
    // asyncOptionsUrl: API.DropdownForAccount,
    dataLabel: 'name',
    dataValue: 'id',
    options: [
      { name: 'Income Statement', id: 0 },
      { name: 'Balance Sheet', id: 1 }
    ]
  },
  {
    label: 'Description',
    name: 'description',
    type: 'textarea',
    // disabled: true,
    placeholder: 'Enter Description'
    // required: false
  }
];

