import React, { useEffect, useMemo, useState } from 'react';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { Button, Col, Row } from 'react-bootstrap';
import CommonInputFields from '../../components/common/CommonInputFields';
// import CommonTable from '../../components/common/CommonTable';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import { API } from '../../api/endpoints';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import SortingCommonTable from '../../components/common/SortingCommonTable';
import {
  MdClose,
  MdDelete,
  MdModeEditOutline,
  MdContentCopy
} from 'react-icons/md';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useDelete from '../../hooks/use-delete';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import Swal from 'sweetalert2';
import CommonModal from '../../components/common/CommonModal';
import styles from '../../pages/chequeManagement/common.module.css';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import CommonTable from '../../components/common/CommonTable';
import { FaEye } from 'react-icons/fa';

import { Highlight, themes } from 'prism-react-renderer';
import copyToClipboard from '../../../flight/helpers/copyToClipboard';

const GenericEntry = () => {
  const { hasViewPermission } = useAccessPermission();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [editableItem, setEditableItem] = useState({});
  const [tableName, setTableName] = useState(null);

  const [enableCreateForm, setEnableCreateForm] = useState(false);
  const [enableUpdateForm, setEnableUpdateForm] = useState(false);
  const [selectedFunction, setSelectedFunction] = useState({});

  const { GEN_MENU, CONFIG_TITLE_TXT, GEN_MENU_LIST } = BREADCRUMB_TEXT.config;

  const { data: TableDropDown } = useGET(API.TAB_DD);

  const sections = [
    {
      id: 1,
      name: 'tabInfo',
      title: 'Table Information',
      fields: [
        {
          label: 'Select Table',
          name: 'entityName',
          type: 'searchableDropdown',
          placeholder: 'Select / Search Table',
          options: TableDropDown || [],
          required: true
        }
      ]
    }
  ];

  const handleEdit = (item) => {
    setEnableUpdateForm(true);
    setEditableItem(item);
  };

  const handleAdd = () => {
    handleResetForm();
    setEnableCreateForm(true);
  };

  const modalClose = () => {
    setEditableItem({});
    setEnableCreateForm(false);
    setEnableUpdateForm(false);
  };

  const {
    handleSubmit,
    // reset,
    // watch,
    control,
    // setValue,
    // clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          entityName: yup.string().trim().required('This field is mandatory')
        })
        .required()
    )
  });

  const { data, refetch, isLoading } = useGET(
    `${API.GET_TAB}?PageNumber=${page}&PageSize=${size}`,
    {
      EntityName: tableName
    },
    !!tableName
  );

  const columns = useMemo(() => {
    const dynamicColumns =
      data?.data?.data?.length > 0
        ? Object.keys(data?.data?.data[0])?.map((key) => ({
            header: key,
            // header: key.replace(/([A-Z])/g, ' $1').trim(), // Convert camelCase to readable text
            accessorKey: key,
            enableSorting: true,
            enableFilter: true
          }))
        : [];

    const serialColumn = {
      header: dynamicColumns?.length > 0 ? 'SL' : null,
      accessorKey: 'slNo',
      cell: ({ row }) => row.index + 1 + size * (page - 1),
      enableSorting: false,
      enableFilter: false
    };

    return [serialColumn, ...dynamicColumns];
  }, [size, page, data]);

  const tableData = useMemo(() => data?.data?.data, [data]);

  const onSubmit = (data) => {
    console.log(data);
  };

  const onSuccess = (message) => {
    refetch();
    notifySuccess(message);
    modalClose();
  };

  const onError = (error) => {
    Swal.fire({
      text:
        error.response?.data?.message || 'An error occurred. Please try again.',
      icon: 'error'
    });
  };

  const addEndPoint = `${API.INSERT_INTO_TAB}/${tableName}`;
  const { mutate: createMutate } = usePost(addEndPoint, onSuccess, onError);

  const updateEndPoint = `${API.UPDATE_TAB}/${tableName}/${editableItem?.id}`;
  const { mutate: updateMutate } = usePut(updateEndPoint, onSuccess);

  const formSubmit = (data) => {
    const nonEmptyData = Object.fromEntries(
      Object.entries(data || {})?.filter(
        ([_, value]) => value !== '' && value !== null && value !== undefined
      )
    );
    if (enableCreateForm) createMutate(nonEmptyData);
    if (enableUpdateForm && editableItem?.id) updateMutate(nonEmptyData);
  };

  const { mutate: deleteMutate } = useDelete(
    API.DELETE_TAB,
    onSuccess,
    onError
  );

  const handleDelete = (item) => {
    let itemId = item?.id;
    if (itemId) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate({
            id: itemId,
            params: {
              entityName: tableName
            }
          });
        }
      });
    }
  };

  const tableActionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

  const {
    handleSubmit: handleDataMutation,
    reset: resetDataMutation,
    control: mutationControl
  } = useForm({ values: editableItem });

  const handleResetForm = () => {
    enableUpdateForm ? resetDataMutation(editableItem) : resetDataMutation();
  };

  //function definition

  const {
    data: functionList,
    refetch: refetchFunctionList,
    isLoading: isFunctionLoading
  } = useGET(`${API.GET_FUNC}`);

  const headings = [
    { label: 'Schema', className: '', key: 'schemaName' },
    { label: 'Function', className: '', key: 'functionName' }
    // { label: 'Definition', className: '', key: 'functionDefinition' }
    // {
    //   label: 'Status',
    //   key: 'status',
    //   render: (val) => <BooleanStatusFieldRender value={val} />
    // }
  ];

  const handleView = (data) => {
    setSelectedFunction(data);
  };

  const handleCopy = (data) => {
    copyToClipboard(data?.functionDefinition);
  };

  const actionIcons2 = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View'
      // componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdContentCopy color="white" size={16} />,
      handler: handleCopy,
      bgColor: 'btn-primary',
      tooltip: 'Copy'
      // componentCode: AccountingComponentCode.View
    }
  ];

  return (
    <>
      <PageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={GEN_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={GEN_MENU_LIST}
              refetch={refetch}
              disabledAdd={!tableName}
              handleAdd={handleAdd}
              disabledFilter={true}
            />

            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valid"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div>
                    {sections?.map((item, index) => (
                      <fieldset
                        key={item?.id + index}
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
                          {item?.fields?.map((field, fieldIndex) => (
                            <Col key={field?.name + fieldIndex}>
                              <CommonInputFields
                                type={field?.type}
                                name={field?.name}
                                label={field?.label}
                                placeholder={field?.placeholder}
                                disabled={field?.disabled}
                                required={field?.required}
                                control={control}
                                errors={errors}
                                {...(field?.type === 'searchableDropdown' && {
                                  options: field?.options,
                                  optionMaxWidth: '500px',
                                  onChangeHandler: (data) => {
                                    setTableName(data?.name);
                                    setPage(1);
                                    return;
                                  }
                                })}
                              />
                            </Col>
                          ))}
                        </Row>
                      </fieldset>
                    ))}
                  </div>

                  {/* <div className="d-flex align-items-center justify-content-center my-3 gap-3">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => reset()}>
                      {`Clear`}
                    </Button>

                    <Button type="submit" variant="primary">
                      Get Data
                    </Button>
                  </div> */}
                </form>
              </div>

              {hasViewPermission ? (
                <SortingCommonTable
                  columns={columns}
                  actionIcons={tableActionIcons}
                  isActionSticky={true}
                  data={tableData}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  totalPages={data?.data?.totalPages}
                  isLoading={isLoading && tableName}
                  headerWrap={false}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={functionList}
                isLoading={isFunctionLoading}
                actionIcons={actionIcons2}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
              />
            </div>

            <CommonModal
              show={enableCreateForm || enableUpdateForm}
              size={'xl'}>
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleDataMutation(formSubmit)}>
                  <div className="d-flex justify-content-between">
                    <h3 className="mb-3">{`${enableUpdateForm ? 'UPDATE' : 'INSERT INTO'} ${tableName}`}</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={20} />
                    </div>
                  </div>
                  <div
                    className="mt-3"
                    // style={{ border: '1px solid red' }}
                  >
                    <Row>
                      {columns
                        ?.filter(
                          (item) =>
                            item?.accessorKey !== 'slNo' &&
                            item?.accessorKey !== 'id'
                        )
                        ?.map((field, fieldIndex) => (
                          <Col
                            xs={12}
                            sm={12}
                            md={12}
                            lg={columns.length > 10 ? 6 : 12}
                            xl={columns.length > 10 ? 6 : 12}
                            key={fieldIndex}>
                            <CommonInputFields
                              type={'text'}
                              name={field?.accessorKey}
                              label={field?.accessorKey}
                              placeholder={`Enter value of ${field?.accessorKey}`}
                              control={mutationControl}
                              // errors={errors}
                            />
                          </Col>
                        ))}
                    </Row>
                  </div>
                  <div className="d-flex align-items-center justify-content-end mt-3 gap-3">
                    <Button
                      type="button"
                      variant="danger"
                      className="mt-2"
                      onClick={handleResetForm}>
                      {enableUpdateForm ? `Reset` : `Clear`}
                    </Button>

                    <Button type="submit" variant="primary" className="mt-2">
                      {enableUpdateForm ? `Update` : `Add`}
                    </Button>
                  </div>
                </form>
              </div>
            </CommonModal>

            <CommonModal
              show={Object?.keys(selectedFunction)?.length > 0}
              size={'xl'}>
              <div className="form-validation">
                <div className="d-flex justify-content-between">
                  <h3 className="mb-3">{`${selectedFunction?.schemaName}.${selectedFunction?.functionName}`}</h3>
                  <div className="d-flex justify-content-end gap-3">
                    <div
                      className={styles.hoverEffectPointer}
                      onClick={() => handleCopy(selectedFunction)}>
                      <MdContentCopy size={20} />
                    </div>

                    <div
                      onClick={() => setSelectedFunction({})}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={20} />
                    </div>
                  </div>
                </div>

                <Highlight
                  theme={themes.nightOwl}
                  code={selectedFunction?.functionDefinition || ''}
                  language="sql">
                  {({
                    className,
                    style,
                    tokens,
                    getLineProps,
                    getTokenProps
                  }) => (
                    <pre
                      className="text-white rounded px-3"
                      style={{
                        ...style,
                        fontSize: '0.875rem',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        overflowX: 'auto',
                        paddingTop: '1rem',
                        paddingBottom: '1rem'
                      }}>
                      {tokens.map((line, i) => (
                        <div
                          key={i}
                          className="d-flex"
                          {...getLineProps({ line })}
                          style={{ alignItems: 'flex-start' }}>
                          {/* Line number with fixed width and alignment */}
                          <span
                            className="pe-3 text-secondary"
                            style={{
                              minWidth: '2rem',
                              textAlign: 'right',
                              display: 'inline-block',
                              userSelect: 'none'
                            }}>
                            {i + 1}
                          </span>

                          {/* Code line wrapped inside a block for proper indentation */}
                          <span style={{ flex: 1 }}>
                            {line.map((token, key) => (
                              <span key={key} {...getTokenProps({ token })} />
                            ))}
                          </span>
                        </div>
                      ))}
                    </pre>
                  )}
                </Highlight>
              </div>
            </CommonModal>
          </div>
        </div>
      </div>
    </>
  );
};

export default GenericEntry;

