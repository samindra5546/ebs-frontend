import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { useNavigate } from 'react-router-dom';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonTable from '../../components/common/CommonTable';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { useForm, Controller } from 'react-hook-form';
import Select from 'react-select';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';

import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import useDelete from '../../hooks/use-delete';
import usePut from '../../hooks/use-put.hook';

import styles from '../chequeManagement/common.module.css';

const ParticularWiseGLmap = () => {
  const navigate = useNavigate();
  const { COMP_COM_GL, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  // const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const MockSupplier = [
    { name: 'Samindra', id: 1 },
    { name: 'Nabil', id: 2 }
  ];

  const {
    // register,
    reset,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({ defaultValues: { supplierId: 0 } });

  const handleAddBtn = () => {
    navigate(`Add`);
    // navigate(`create`);
  };

  const getSelectedValueGlName = (obj) => {
    // console.log(obj);
    if (!obj) return;

    // setValue(`chartOfAccountId`, obj?.id);
    setValue(`accName`, obj?.accName);
    setValue(`chartOfParentAccountId`, obj?.id);

    // {
    //   "id": 0,
    //   "voucherParticularId": 1,
    //   "chartOfAccountId": 0,
    //   "supplierId": 0,
    //   "chartOfParentAccountId": 0
    // }
  };

  const handleEdit = (data) => {
    console.log(data);

    setValue(`id`, data?.id);
    setValue(`voucherParticularId`, data?.voucherParticularId);
    // setValue(`accName`, data?.accName);
    setValue(`particularName`, data?.particularName);
    // setValue(`accountNo`, data?.accountNo);
    setValue(`accName`, data?.parentAccName);
    setValue(`accountNo`, data?.parentAccountNo);

    // setEditableItem(data);
    setIsUpdating(true);
  };

  const modalClose = () => {
    setIsUpdating(false);
    // setEditableItem({});
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
  };

  //Update Operation
  const UpdateEndpoint = API.UPDATE_VOUCHER_PARTICULAR_GL_MAP_API;
  const { mutate: UpdateMapping, isLoading: updateInProgress } = usePut(
    UpdateEndpoint,
    onSuccess
  );

  //Delete Operation
  const deleteEndpoint = API.DEL_VOUCHER_PARTICULAR_GL_MAP_API;
  const { mutate } = useDelete(deleteEndpoint, onSuccess);

  const onSubmit = (data) => {
    console.log(data);
    // if (isUpdating) {
    //   UpdateMapping(data);
    // }
  };

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const headings = [
    { label: 'Particular Name', className: '', key: 'particularName' },
    { label: 'Parent Account', className: '', key: 'parentAccountNo' },
    { label: 'Parent Account Name', className: '', key: 'parentAccName' },
    {
      label: 'Account Type',
      className: '',
      key: 'parentAccType'
    },
    { label: 'Sub GL Number', className: '', key: 'accountNo' },
    { label: 'Sub GL Name', className: '', key: 'accName' },
    { label: 'Sub GL Type', className: '', key: 'accType' },
    { label: 'Supplier', className: '', key: 'supplierName' }
  ];

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

  // Get all voucher particular GL map list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GET_ALL_MAPPING_API + `PageNumber=${page}&PageSize=${size}`,
    searchValues
  );

  return (
    <>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={COMP_COM_GL} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Supplierwise Voucher Particular With GL Map'}
              disabledFilter
              handleAdd={handleAddBtn}
              enableExport={false}
              // setSearchLayout={setSearchLayout}
              // searchlayout={searchLayout}
              refetch={refetch}
            />

            <div className="card-body">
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
                isActionSticky
              />
            </div>

            {isUpdating && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Update Mapping</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-2 row">
                        <div className="form-group mt-3">
                          <CommonInputFields
                            errors={errors}
                            type={'text'}
                            name={`particularName`}
                            control={control}
                            label={'Particular Name'}
                            disabled
                          />
                        </div>

                        <div className="col-lg-12 mt-4">
                          <CommonInputFields
                            errors={errors}
                            type={'autocomplete'}
                            name={`accountNo`}
                            asyncOptionsUrl={
                              API.ChartOfParentAccountGetByGLCodeAndTypeId +
                              '?isActive=true&glCode='
                            }
                            dataLabel="accountNo"
                            dataValue="accountNo"
                            control={control}
                            // inputDisable={true}
                            getSelectedValue={(obj) =>
                              getSelectedValueGlName(obj)
                            }
                            label={'Parent Account Number'}
                          />
                        </div>

                        <div className="col-lg-12 mt-2">
                          <CommonInputFields
                            errors={errors}
                            type={'text'}
                            name={`accName`}
                            control={control}
                            label={'Parent Account Name'}
                            disabled
                          />
                        </div>

                        <div className="col-lg-12 mt-2">
                          <CommonInputFields
                            errors={errors}
                            type={'autocomplete'}
                            name={`accountNo`}
                            asyncOptionsUrl={
                              API.GlCode + '?isActive=true&glCode='
                            }
                            dataLabel="accountNo"
                            dataValue="accountNo"
                            control={control}
                            // inputDisable={true}
                            getSelectedValue={(obj) =>
                              getSelectedValueGlName(obj)
                            }
                            label={'Sub GL Number'}
                          />
                        </div>

                        <div className="col-lg-12 mt-4">
                          <CommonInputFields
                            errors={errors}
                            type={'text'}
                            name={`accName`}
                            control={control}
                            label={'Sub GL Number Name'}
                            disabled
                          />
                        </div>

                        <div className="col-lg-12 mt-3">
                          <Controller
                            control={control}
                            name="supplierId"
                            defaultValue={null}
                            render={({ field: { onChange, value, ref } }) => {
                              const selectedOpn = MockSupplier?.find(
                                (e) => value === e?.id
                              );

                              return (
                                <Select
                                  inputRef={ref}
                                  inputId="val-supplierId"
                                  options={MockSupplier}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  onChange={(e) => {
                                    onChange(e.id);
                                    // setSupplier(e.id);
                                  }}
                                  value={selectedOpn ?? null}
                                  classNamePrefix="select"
                                  placeholder="Select Supplier"
                                  style={{
                                    lineHeight: '35px',
                                    color: '#7e7e7e',
                                    paddingLeft: ' 15px'
                                  }}
                                />
                              );
                            }}
                          />
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={reset}
                          disabled={updateInProgress}>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={updateInProgress}>
                          Save
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </div>
              </CommonModal>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ParticularWiseGLmap;

