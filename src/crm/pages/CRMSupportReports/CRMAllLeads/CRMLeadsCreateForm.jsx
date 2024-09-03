import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import PhoneNumberInputController from '../../../../common/components/FormComponents/PhoneNumberInputController';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import { getCurrentDate } from '../../../../utilities/dateFormatter';
import { scrollToForm } from '../../../../utilities/helperUtils';
import {
  validateDate,
  validateEmail
} from '../../../../utilities/validationUtils';
import useCrmCreate from '../../../hooks/useCrmCreate';
import useCrmUpdate from '../../../hooks/useCrmUpdate';

const CRMLeadsCreateForm = () => {
  const [queryParams] = useSearchParams();
  const leadId = queryParams.get('leadsId') || '';
  const navigate = useNavigate();

  //getting Single Data
  const { refetch: singleDataRefetch, isLoading: singleDataLoading } = useQuery(
    [`/api/Lead/GetLeadDetails?LeadId=${leadId}`],
    {
      enabled: !!leadId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );

  // ADD mutation
  const { mutate: addMutate, isLoading: addMutateLoading } = useCrmCreate({
    endpoint: '/api/Lead/Add',
    onSuccess: () => {
      navigate('/crm-all-leads');
    }
  });

  //Update Mutation
  const { mutate: updateMutate, isLoading: updateLoading } = useCrmUpdate({
    endpoint: `/api/Lead/Update`,
    onSuccess: () => {
      navigate('/crm-all-leads');
    }
  });

  //.........getting gender data.........//
  const { data: { data: genderData = [] } = {} } = useQuery([
    '/api/Lead/DropdownForGender'
  ]);

  const leadsSchema = yup.object().shape({
    firstName: yup.string().trim().required('First name is required'),
    lastName: yup.string().trim().required('Last name is required'),
    dateOfBirth: validateDate().required('Birth date is required'),
    genderId: yup
      .number('Gender is required')
      .typeError('Gender is required')
      .required('Gender is required'),
    phone: yup.string().trim().required('Phone is required'),
    email: validateEmail().required('Email is required'),
    serviceInterest: yup.string().trim().required('This is required field'),
    details: yup.string()
  });

  // Hook Form Initalize
  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    setFocus,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(leadsSchema)
  });

  const onSubmit = (data) => {
    const mutateFunction = leadId ? updateMutate : addMutate;
    mutateFunction(data);
  };

  // set form Value
  const setFormValues = (data) => {
    setValue('id', data?.id);
    setValue('firstName', `${data?.firstName}`);
    setValue('lastName', data?.lastName);
    setValue('dateOfBirth', `${data?.dateOfBirth}`);
    setValue('genderId', `${data?.genderId}`);
    setValue('phoneCountryCode', `${data?.phoneCountryCode}`);
    setValue('phone', `${data?.phone}`);
    setValue('email', `${data?.email}`);
    setValue('serviceInterest', `${data?.serviceInterest}`);
    setValue('details', `${data?.details}`);
    setFocus('firstName');

    scrollToForm();
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">{leadId ? 'Update' : 'Create'} Leads</h4>
      </div>
      <FormPermissionWrapper
        addComponentCode={CrmComponentCode?.Add}
        updateComponentCode={CrmComponentCode?.Update}
        isUpdating={!!leadId}>
        <div className="card-body pt-3">
          <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
            <div className="row">
              <div className="col-xl-4">
                {/* first Name  */}
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-firstName">
                      First Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <input
                        type="text"
                        className="form-control"
                        id="val-firstName"
                        name="val-firstName"
                        placeholder="First Name"
                        {...register('firstName')}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.firstName?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {/* Date of Birth  */}
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-dateOfBirth">
                      Date of Birth
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <DatePickerController
                        control={control}
                        name="dateOfBirth"
                        dateOnly
                        max={getCurrentDate()}
                      />
                    </div>
                  </div>
                </div>
                {/* Phone Number  */}
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-phone">
                      Phone Number
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <PhoneNumberInputController
                        control={control}
                        name={`phone`}
                        countryCodeKey={'phoneCountryCode'}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-xl-4">
                {/* Last Name  */}
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-lastName">
                      Last Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <input
                        type="text"
                        className="form-control"
                        id="val-lastName"
                        name="val-lastName"
                        placeholder="Last Name"
                        {...register('lastName')}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.lastName?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {/* Gender  */}
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-gender">
                      Gender
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <select
                        className="form-select"
                        id="val-gender"
                        name="gender"
                        {...register('genderId')}>
                        <option value={''} hidden>
                          Select One
                        </option>
                        {genderData?.map((item = {}, index) => {
                          return (
                            <option value={item.id} key={index}>
                              {item.name}
                            </option>
                          );
                        })}
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.genderId?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {/* Email  */}
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-email">
                      Email
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <input
                        type="email"
                        className="form-control"
                        id="val-email"
                        name="val-email"
                        placeholder="Email"
                        {...register('email')}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.email?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {/* Services  */}
              {/* <div className="col-xl-8">
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-12 col-form-label"
                  htmlFor="val-services">
                  Services
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-12">
                  <Controller
                    control={control}
                    name={'services'}
                    defaultValue={[]}
                    render={({ field, fieldState: { error } }) => (
                      <Fragment>
                        <Select
                          isMulti
                          menuShouldScrollIntoView
                          inputId={field?.name}
                          options={servicesData}
                          getOptionLabel={(option) => option?.name}
                          getOptionValue={(option) => option?.id}
                          classNamePrefix="select"
                          placeholder="Select one or more"
                          style={{
                            lineHeight: '40px',
                            color: '#7e7e7e',
                            paddingLeft: '15px'
                          }}
                          {...field}
                        />
                        {!!error && (
                          // <p className="text-danger m-0">Must select at least one option</p>
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </Fragment>
                    )}
                  />
                </div>
              </div>
            </div> */}
              {/* Services Text  */}
              <div className="col-xl-8">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-ServiceInterest">
                    Service Interest
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="text"
                      className="form-control"
                      id="val-ServiceInterest"
                      name="val-ServiceInterest"
                      placeholder="ServiceInterest"
                      {...register('serviceInterest')}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.serviceInterest?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              {/* details  */}
              <div className="col-xl-8">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-details">
                    Details
                  </label>
                  <div className="col-lg-12">
                    <textarea
                      className="form-txtarea form-control"
                      id="val-details"
                      name="val-details"
                      rows="5"
                      placeholder="Type details here…​"
                      {...register('details')}
                    />
                  </div>
                </div>
              </div>

              <div className="col-xl-6">
                {/* action button  */}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-8 d-flex gap-1">
                    {!leadId ? (
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={!!addMutateLoading}>
                        {addMutateLoading ? `Saving...` : 'Save'}
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={!!singleDataLoading}>
                        {updateLoading ? 'Updating...' : 'Update'}
                      </button>
                    )}
                    {leadId && (
                      <button
                        type="button"
                        onClick={() => {
                          singleDataRefetch();
                        }}
                        className="btn btn-info"
                        disabled={!!singleDataLoading}>
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                        if (leadId) {
                          navigate('/crm-all-leads');
                        }
                      }}
                      className="btn btn-danger">
                      {leadId ? 'Cancel' : 'Reset'}
                    </button>
                    {!leadId && (
                      <button
                        type="button"
                        onClick={() => {
                          navigate('/crm-all-leads');
                        }}
                        className="btn btn-info">
                        Back
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </FormPermissionWrapper>
    </div>
  );
};

export default CRMLeadsCreateForm;
