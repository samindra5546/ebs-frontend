import React, { useEffect, useState } from 'react';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useForm } from 'react-hook-form';
import { API } from '../../api/endpoints';
import CommonTable from '../../components/common/CommonTable';
import SearchModal from '../../components/common/SearchModal';
import { Button, Col, Row } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import CommonInputFields from '../../components/common/CommonInputFields';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import CommonModal from '../../components/common/CommonModal';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useGET from '../../hooks/use-get.hook';
import styles from '../chequeManagement/common.module.css';
import { FORM_TEXTS } from '../../utils/formText';
import AgentValidationSchema from '../../components/centralconfiguration/validation/AgentValidationSchema';
import { yupResolver } from '@hookform/resolvers/yup';
import useExcelDownload from '../../hooks/use-download-excel';
import useIsSearching from '../../hooks/useIsSearching';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useDelete from '../../hooks/use-delete';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonFilterFields from '../../components/common/CommonFilterFields';

const Agent = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { AGENT_TITLE_TEXT, TITLE_TEXT, AGENT_LIST } =
    BREADCRUMB_TEXT.accReceivable;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    { label: 'Agent Number', className: '', key: 'agentNumber' },
    { label: 'Agent Name', className: '', key: 'agentName' },
    { label: 'Mobile', className: '', key: 'mobileNumber' },
    { label: 'Zone', className: '', key: 'zoneName' },
    { label: 'Chart of Account', className: '', key: 'chartOfAccount' }
  ];

  //export agent list
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const agentExport = API.DOWNLOAD_AGENT;
  const handleExport = () => {
    const fileName = 'Agents';
    downloadExcel(agentExport, searchValues, fileName);
  };

  // Get all operation list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GET_LIST_AGENT +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
  };

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          AgentDelete(id);
        }
      });
    }
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const resetFormHandler = () => {
    reset();
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(AgentValidationSchema),
    values: {
      address: editableItem?.address ?? '',
      agentNumber: editableItem?.agentNumber ?? '',
      zoneCode: editableItem?.zoneCode ?? '',
      zoneName: editableItem?.zoneName ?? '',
      emailAddress: editableItem?.emailAddress ?? '',
      mobileNumber: editableItem?.mobileNumber ?? '',
      agentName: editableItem?.agentName ?? '',
      agentGroupId: editableItem?.agentGroupId
      // chartOfParentAccountId: parseInt(editableItem?.chartOfParentAccountId),
      // currencyInformationId: parseInt(editableItem?.currencyInformationId)
    }
  });

  const onSuccess = (message) => {
    modalClose();
    resetFormHandler();
    notifySuccess(message);
    refetch();
  };

  //add agent
  const agentAdd = API.ADD_AGENT;
  const { mutate, isLoading: addInProgress } = usePost(agentAdd, onSuccess);

  //update agent
  const updateAgent = API.UPDATE_AGENT;
  const { mutate: AgentUpdate, isLoading: isAgentUpdating } = usePut(
    updateAgent,
    onSuccess
  );

  //delete agent
  const deleteAgent = API.DELETE_AGENT;
  const { mutate: AgentDelete } = useDelete(deleteAgent, onSuccess);

  const onSubmit = (data) => {
    const formData = {
      address: data?.address ?? '',
      zoneCode: data?.zoneCode ?? '',
      zoneName: data?.zoneName ?? '',
      emailAddress: data?.emailAddress ?? '',
      mobileNumber: data?.mobileNumber ?? '',
      agentName: data?.agentName ?? '',
      agentGroupId: parseInt(data?.agentGroupId),
      chartOfParentAccountId: parseInt(data?.chartOfParentAccountId),
      currencyInformationId: parseInt(data?.currencyInformationId)
    };
    // console.log(formData);

    if (isUpdating) {
      AgentUpdate({ id: editableItem?.id, ...formData });
    } else mutate(formData);
  };

  const getSelectedValue = (data) => {
    setValue('accName', data?.accName);
    setValue('chartOfParentAccountId', data?.id);
  };

  //all drop downs
  const { data: BankDropDown } = useGET(
    API.DROPDOWN_BANK,
    null,
    isAdd ? true : false
  );
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`,
    null,
    watch('bankId') ? true : false
  );
  const { data: AccountDropDown } = useGET(
    `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('branchId') ?? ''}`,
    null,
    watch('branchId') ? true : false
  );

  const BranchWiseAccountList =
    AccountDropDown?.data?.length > 0
      ? AccountDropDown?.data?.map((acc) => ({
          name: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name
        }))
      : [];

  const { data: BranchDetails } = useGET(
    `${API.BANK_BRANCH_ID}/${watch('branchId') ?? ''}`,
    null,
    watch('branchId') ? true : false
  );

  //   const { data: AccountDetails } = useGET(
  //     `${API.BANK_ACCOUNT_ID}/${watch('bankAccountId') ?? ''}`,
  //     null,
  //     watch('bankAccountId') ? true : false
  //   );

  const { data: CurrencyList } = useGET(
    `${API.currencydropdownyear}`,
    null,
    isAdd ? true : false
  );

  const CurrencyDropDown =
    CurrencyList?.data?.length > 0
      ? CurrencyList?.data?.map((cur) => ({
          name: `${cur.name} (${cur.code})`,
          id: cur.id
        }))
      : [];

  const getSelectedValueFromDropDown = (data, field) => {
    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName);
  };

  useEffect(() => {
    setValue('routingNumber', BranchDetails?.data?.routingNumber);
  }, [BranchDetails]);

  useEffect(() => {
    setValue('bankAccountName', '');
  }, [watch('branchId')]);

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
      // componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
      // componentCode: AccountingComponentCode.Delete
    }
  ];

  const sections = [
    {
      id: 1,
      name: 'agentInfo',
      title: 'Agent Information',
      fields: [
        {
          label: 'Group',
          name: 'agentGroupId',
          type: 'dropdown',
          placeholder: 'Select Group',
          options: groups,
          dataLabel: 'label',
          dataValue: 'value',
          required: true
        },
        {
          label: 'Code',
          name: 'agentNumber',
          type: 'text',
          placeholder: 'Auto generated',
          required: false,
          disabled: true
        },
        {
          label: 'Name',
          name: 'agentName',
          type: 'text',
          placeholder: 'Enter Name',
          required: true
        }
      ]
    },
    {
      id: 2,
      name: 'glInfo',
      title: 'GL Information',
      fields: [
        {
          label: 'Parent GL Code',
          type: 'autocomplete',
          name: 'accountNo',
          required: true,
          isParentGl: true
        },
        {
          label: 'GL Name',
          name: 'accName',
          type: 'text',
          placeholder: 'GL Name',
          disabled: true
        }
      ]
    },
    {
      id: 3,
      name: 'contactInfo',
      title: 'Contact Information',
      fields: [
        {
          label: 'Address',
          name: 'address',
          type: 'textarea',
          placeholder: 'Enter Address'
        },
        {
          label: 'Mobile Number',
          name: 'mobileNumber',
          type: 'number',
          placeholder: 'Enter Mobile Number',
          required: true
        },
        {
          label: 'Zone Code',
          name: 'zoneCode',
          type: 'text',
          placeholder: 'Enter Zone Code'
        },
        {
          label: 'E-mail',
          name: 'emailAddress',
          type: 'text',
          placeholder: 'Enter E-mail',
          required: true
        },
        {
          label: 'Zone Name',
          name: 'zoneName',
          type: 'text',
          placeholder: 'Enter Zone Name'
        }
      ]
    },

    {
      id: 4,
      name: 'paymentInfo',
      title: 'Payment Information',
      fields: [
        {
          label: 'Payment Terms',
          name: 'paymentTerms',
          type: 'dropdown',
          placeholder: 'Select One',
          options: [],
          dataLabel: 'label',
          dataValue: 'value'
          // required: true
        },
        {
          label: 'Currency',
          name: 'currencyInformationId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: CurrencyDropDown,
          dataLabel: 'name',
          dataValue: 'id',
          required: true
        }
      ]
    }
  ];

  return (
    <>
      <PageTitle motherMenu={TITLE_TEXT} activeMenu={AGENT_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={AGENT_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
              handleExport={handleExport}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <>
                <CommonModal show={true} size={'xl'}>
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      action="#"
                      method="post"
                      onSubmit={handleSubmit(onSubmit)}>
                      <div className="d-flex justify-content-between">
                        <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Agent`}</h3>
                        <div
                          onClick={modalClose}
                          className={styles.hoverEffectPointer}>
                          <MdClose size={20} />
                        </div>
                      </div>
                      <div
                      // style={{ border: '1px solid red' }}
                      >
                        {sections?.map((item, index) => (
                          <fieldset
                            key={item?.id}
                            className="border rounded"
                            style={{
                              marginBottom: '2%',
                              paddingLeft: '2%',
                              paddingRight: '2%'
                            }}>
                            <legend className="float-none w-auto fs-4 fw-bold">
                              {item?.title}
                            </legend>

                            <Row>
                              {item?.fields?.map((field, filedIndex) => (
                                <Col
                                  xs={12}
                                  sm={12}
                                  md={12}
                                  lg={6}
                                  key={field?.name}>
                                  <div
                                    //   style={{ border: '1px solid red' }}
                                    className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                    <CommonInputFields
                                      type={field?.type}
                                      name={field?.name}
                                      label={field?.label}
                                      placeholder={field?.placeholder}
                                      disabled={field?.disabled}
                                      required={field?.required}
                                      errors={errors}
                                      control={control}
                                      {...(field?.type === 'dropdown' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        options: field?.options,
                                        getSelectedValue: (data) =>
                                          getSelectedValueFromDropDown(
                                            data,
                                            field?.name
                                          )
                                      })}
                                      {...(field?.type === 'autocomplete' && {
                                        placeholder: field?.isParentGl
                                          ? 'Enter GL Code'
                                          : 'Enter Sub Ledger Code',
                                        asyncOptionsUrl:
                                          (field?.isParentGl
                                            ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                            : API.GlCode) +
                                          `?isActive=true&glCode=`,
                                        getSelectedValue: getSelectedValue,
                                        inputDisable: true,
                                        dataLabel: 'accountNo',
                                        dataValue: 'accountNo'
                                      })}
                                      //   {...field}
                                    />
                                    {field?.type === 'autocomplete' && (
                                      <Button
                                        className="position-absolute top-0 p-2"
                                        variant="outline-primary"
                                        style={{ right: 0 }}
                                        onClick={() => {
                                          setShowModal(true);
                                        }}>
                                        <BiSearch size={25} />
                                      </Button>
                                    )}
                                  </div>
                                </Col>
                              ))}
                            </Row>
                          </fieldset>
                        ))}
                      </div>
                      <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                        <Button
                          type="submit"
                          variant="primary"
                          className="mt-2"
                          disabled={
                            isLoading || addInProgress || isAgentUpdating
                          }>
                          {isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
                        </Button>
                        <button
                          type="button"
                          className="btn btn-danger mt-2"
                          onClick={resetFormHandler}
                          disabled={
                            isLoading || addInProgress || isAgentUpdating
                          }>
                          {FORM_TEXTS.CLEAR}
                        </button>
                      </div>
                    </form>
                  </div>
                </CommonModal>

                <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'p'}
                  getItemFromParentGlTable={(data) => {
                    setValue('accName', data?.accName);
                    setValue('chartOfParentAccountId', data?.id);
                    setValue('accountNo', data?.accountNo);
                    clearErrors('accountNo');
                  }}
                  status={true}
                />
              </>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Agent;

const searchFields = [
  {
    label: 'Agent Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Name'
  },
  {
    label: 'Email Address',
    name: 'emailAddress',
    type: 'text',
    placeholder: 'Enter Email'
  },
  {
    label: 'Agent Mobile',
    name: 'mobileNumber',
    type: 'text',
    placeholder: 'Enter Mobile Number'
  }
];

const groups = [
  { label: 'B2B', value: 1 },
  { label: 'B2C', value: 2 },
  { label: 'B2E', value: 3 },
  { label: 'Vendor-Customer', value: 4 },
  { label: 'Vendor-Employee', value: 5 }
];

