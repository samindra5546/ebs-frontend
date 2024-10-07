import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../../utilities/helperUtils';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';
import SubmoduleTable from './SubmoduleTable';

const Submodule = () => {
  const [submoduleId, setSubmoduleId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting services data
  const {
    data: allSubmodules,
    isLoading: allSubmodulesLoading,
    refetch
  } = useQuery(
    [
      `/api/Submodule/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting modules
  const { data: { data: modules = [] } = {} } = useQuery([
    `/api/Module/DropdownForModules`
  ]);

  const submodule_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Submodule name is required')
        .max(200, 'Submodule name should be less than 200 characters'),
      moduleId: yup
        .number()
        .typeError('Please choose module')
        .required('Please choose module')
    })
    .required();

  // submodule create mutation
  const { mutate: submoduleAddMutate, isLoading: submoduleLoading } =
    useSecurityCreate({
      endpoint: '/api/Submodule/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  const { data: { data: singleubmoduledata = {} } = {} } = useQuery(
    [`/api/Submodule/Get/${submoduleId}`],
    {
      enabled: !!submoduleId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSubmoduleId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // submodule update mutation
  const { mutate: submoduleUpdateMutate, isLoading: submoduleUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/Submodule/Update',
      onSuccess: () => {
        refetch();
        reset();
        setSubmoduleId('');
      }
    });

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(submodule_schema)
  });

  const onSubmit = (data) => {
    submoduleId
      ? submoduleUpdateMutate({ id: submoduleId, ...data })
      : submoduleAddMutate(data);
  };
  // submodule update handler
  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Submodule Name',
      required: true,
      inputProps: {
        placeholder: 'Enter Submodule Name'
      }
    },
    {
      name: 'moduleId',
      label: 'Module Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: modules
      }
    }
  ];

  const handleFormReset = () => {
    setSubmoduleId('');
    reset();
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Submodule"
        motherMenu="Configuration"
        pageContent="Submodule"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}
          isUpdating={!!submoduleId}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {submoduleId ? 'Update' : 'Create'} Submodule
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      formInputs={formInputs}
                      control={control}
                      isSingleColumn
                    />
                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleubmoduledata)}
                      isLoading={submoduleLoading || submoduleUpdateLoading}
                      isUpdating={!!submoduleId}
                      isSingleColumn
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Submodule List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <SubmoduleTable
                  allSubmodules={allSubmodules}
                  allSubmodulesLoading={allSubmodulesLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  reset={reset}
                  submoduleId={submoduleId}
                  setSubmoduleId={setSubmoduleId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Submodule;
