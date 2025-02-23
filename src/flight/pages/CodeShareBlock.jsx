import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CodeShareBlockTable from '../components/Flight/CodeShareTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

function CodeShareBlock() {
  const [codeShareBlockId, setCodeShareBlockId] = useState(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  // form default values
  const formDefaultValues = {
    airlineOneId: '',
    airlineTwoId: '',
    isActive: true
  };

  const { handleSubmit, setFocus, control, reset, refetch } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        airlineOneId: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Airline One Is Required'),
        airlineTwoId: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Airline Two Is Required')
          .test(
            'not-same-airline',
            'Airline Two must be different from Airline One',
            function (value) {
              return value !== this.parent.airlineOneId;
            }
          )
      })
    ),
    defaultValues: formDefaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    const payload = { ...data };

    if (!codeShareBlockId) {
      codeShareBlockCreateMutate(payload);
    } else {
      payload['id'] = codeShareBlockId;
      codeShareBlockUpdateMutation(payload);
    }
  };

  // Add Mutation
  const {
    mutate: codeShareBlockCreateMutate,
    isLoading: codeShareBlockCreateIsLoading
  } = useFlightCreate({
    endpoint: '/api/CodeShareBlock/Add',
    onSuccess: () => {
      allCodeShareBlockDataRefetch();
      reset(formDefaultValues);
    }
  });

  // Update Mutation
  const {
    mutate: codeShareBlockUpdateMutation,
    isLoading: codeShareBlockUpdateIsLoading
  } = useFlightUpdate({
    endpoint: '/api/CodeShareBlock/Update',
    onSuccess: () => {
      allCodeShareBlockDataRefetch();
      reset(formDefaultValues);
      setCodeShareBlockId(null);
    }
  });

  // airline dropdown
  const { data: { data: airportList = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  // getting all code-share-block data
  const {
    refetch: allCodeShareBlockDataRefetch,
    isLoading: allCodeShareBlockDataIsLoading,
    data: { data: allCodeShareBlockData = {} } = {}
  } = useQuery(
    [
      `/api/CodeShareBlock/GetAll?AirlineCode=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //.........getting single code-share-block data.........//
  const { data: { data: singleCodeShareBlokData = {} } = {} } = useQuery(
    [`/api/CodeShareBlock/Get/${codeShareBlockId}`],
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
      name: 'airlineOneId',
      label: 'Airline Code 1',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList
      }
    },
    {
      name: 'airlineTwoId',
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
      airlineOneId: data?.airlineOneId,
      airlineTwoId: data?.airlineTwoId,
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
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!codeShareBlockId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {codeShareBlockId ? 'Update' : 'Create'} Code Share Block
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
                                {codeShareBlockCreateIsLoading
                                  ? `Saving...`
                                  : 'Save'}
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

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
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
                  codeShareBlockId={codeShareBlockId}
                  setCodeShareBlockId={setCodeShareBlockId}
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
