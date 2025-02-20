import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import CodeShareBlockTable from '../components/AdminPanel/CodeShareBlockTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

function CodeShareBlock() {
  const [codeShareBlockId, setCodeShareBlockId] = useState(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  // validation schema

  // form default values
  const formDefaultValues = {};

  const {
    handleSubmit,
    setFocus,
    control,
    reset,
    watch,
    refetch,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    const payload = { ...data };

    if (codeShareBlockId) {
      // (payload);
    } else {
      payload['id'] = codeShareBlockId;
      // updateEmiConfigMutation(payload);
    }
  };

  // Add Mutation
  const {
    mutate: codeShareBlockCreateMutate,
    isLoading: codeShareBlockCreateIsLoading
  } = useAdminPanelCreate({
    endpoint: '/api/.../Add',
    onSuccess: () => {
      refetch();
      reset(formDefaultValues);
    }
  });

  // Update Mutation
  const { mutate: codeShareBlockUpdateMutation, isLoading: codeShareBlockUpdateIsLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/.../Update',
      onSuccess: () => {
        refetch();
        reset(formDefaultValues);
        setCodeShareBlockId(null);
      }
    });

  // airline dropdown
  const { data: { data: airportList = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetDropdownForAirportsWithCode'
  ]);

  // getting all code-share-block data
  const {
    refetch: allCodeShareBlockDataRefetch,
    isLoading: allCodeShareBlockDataIsLoading,
    data: { data: allCodeShareBlockData = {} } = {}
  } = useQuery(
    [
      `/api/EMIConfiguration/GetAll?BankInfoName=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

    //.........getting single code-share-block data.........//
    const { data: { data: singleCodeShareBlokData = {} } = {} } = useQuery(
      [`/api/.../Get/${codeShareBlockId}`],
      {
        enabled: !!codeShareBlockId,
        cacheTime: 0,
        onSuccess: ({ data }) => {
          setFormValues(data);
        },
        onError: (response) => {
          setCodeShareBlockId(null);
          handleOnErrorValidationMessage(response);
        }
      }
    );

  // form input components
  const formInputs = [
    {
      name: 'airlineCode1',
      label: 'Airline Code 1',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList
      }
    },
    {
      name: 'airportCode2',
      label: 'Airline Code 2',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList
      }
    },
    {
      name: 'isActive',
      controller: SwitchInputController,
      inputProps: {
        // label: 'Status',
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  // setting value for update
  const setFormValues = (data) => {
    reset(formDefaultValues);

    const payload = {
      isActive: data?.isActive
    };

    reset(payload);

    setFocus('code');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Code Share Block" motherMenu="General Setup" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode?.Add}
          updateComponentCode={AdminComponentCode?.Update}
          isUpdating={!!codeShareBlockId}>
 <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {codeShareBlockId ? 'Update' : 'Create'} EMI Configuration
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valid"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <div className="row">
                      <div>
                        <hr />
                      </div>

                      <div className="col-xl-12">
                        <div className="form-group ps-2  gap-2">
                          <div className="ms-auto d-flex gap-1">
                            {!codeShareBlockId ? (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={codeShareBlockCreateIsLoading}>
                                {codeShareBlockCreateIsLoading ? `Saving...` : 'Save'}
                              </button>
                            ) : (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={codeShareBlockUpdateIsLoading}>
                                {codeShareBlockUpdateIsLoading
                                  ? 'Updating...'
                                  : 'Update'}
                              </button>
                            )}

                            {codeShareBlockId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFormValues(singleCodeShareBlokData);
                                }}
                                className="btn btn-info">
                                Reset
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                reset(formDefaultValues);
                                setCodeShareBlockId(null);
                              }}
                              className="btn btn-danger">
                              {codeShareBlockId ? 'Cancel' : 'Reset'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>

          </FormPermissionWrapper>

        <PermissionWrapper componentCode={AdminComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Code Share Block List</h4>
                <TableSearchBar placeholderText="Enter Airline" />
              </div>
              <div className="card-body">
                <CodeShareBlockTable
                  data={allCodeShareBlockData}
                  dataLoading={allCodeShareBlockDataIsLoading}
                  page={page}
                  size={size}
                  refetch={refetch}
                  configId={codeShareBlockId}
                  setConfigId={setCodeShareBlockId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
}

export default CodeShareBlock;
