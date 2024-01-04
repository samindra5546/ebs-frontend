import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import flightAPI from '../../helpers/flightAPI';
import mutationToaster from '../../helpers/mutationToaster';
import TableSearchBar from '../Common/TableComponents/TableSearchBar';
import PageTitle from '../SharedLayouts/PageTitle';
import SubmoduleTable from './SubmoduleTable';

const Submodule = () => {
  const [submoduleId, setSubmoduleId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleSubmodule, setSingleSubmodule] = useState({});
  const [allModules, setAllModules] = useState([]);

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
  const { data: { data: modules = [] } = {} } = useQuery(
    [`/api/Module/DropdownForModules`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {
        setAllModules(res);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      }
    }
  );

  //submodule create validation schema
  let moduleData = modules?.map((item = {}) => `${item?.id}`);

  const submodule_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Submodule name is required')
        .max(200, 'Submodule name should be less than 200 characters'),
      moduleId: yup
        .mixed()
        .oneOf(moduleData ?? [], 'Choose a module')
        .required()
    })
    .required();

  // submodule create mutation
  const { mutate: submoduleAddMutate, isLoading: submoduleLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.post('/api/Submodule/Add', payload)),
      {
        onSuccess: () => {
          reset();
          refetch();
        }
      }
    );
  // submodule update mutation
  const { mutate: submoduleUpdateMutate, isLoading: submoduleUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put('/api/Submodule/Update', payload)),
      {
        onSuccess: () => {
          refetch();
          reset();
          setSubmoduleId('');
          setSingleSubmodule(null);
        }
      }
    );

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(submodule_schema)
  });

  const onSubmit = (data) => {
    if (singleSubmodule?.id) {
      submoduleUpdateMutate({
        ...singleSubmodule,
        ...data
      });
    } else {
      submoduleAddMutate({
        moduleId: parseInt(data.moduleId),
        name: data.name
      });
    }
  };
  // submodule update handler
  const submoduleUpdateHandler = (data) => {
    setSubmoduleId(data?.id);
    setSingleSubmodule(data);
    clearErrors();
    setValue('name', data.name);
    setValue('moduleId', `${data.moduleId}`);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const singleUpdate = (data) => {
    clearErrors();
    setValue('name', data.name);
    setValue('moduleId', `${data.moduleId}`);
    setFocus('name');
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
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-servicename">
                          Submodule Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-servicename"
                            name="val-servicename"
                            placeholder="Enter submodule name"
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-moduleId">
                          Module Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-moduleId"
                            name="val-moduleId"
                            defaultValue={singleSubmodule?.moduleId}
                            {...register('moduleId')}>
                            <option value={''} hidden>
                              Please select module
                            </option>
                            {allModules?.data?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.moduleId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!submoduleId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={submoduleLoading}>
                              {submoduleLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={submoduleUpdateLoading}>
                              {submoduleUpdateLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {submoduleId && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                singleUpdate(singleSubmodule);
                              }}>
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSubmoduleId('');
                            }}
                            className="btn btn-danger">
                            {submoduleId ? 'Cancel' : 'Reset'}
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
                submoduleUpdateHandler={submoduleUpdateHandler}
                refetch={refetch}
                reset={reset}
                submoduleId={submoduleId}
                setSubmoduleId={setSubmoduleId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Submodule;
