import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useFieldArray } from 'react-hook-form';
import { FaTrashAlt } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomConfirmationCheck,
  CustomDatePicker,
  CustomInput,
  CustomSelect,
  CustomSubmit
} from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';

const ConfigurationSetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [couponId, setCouponId] = useState(state?.id || null);

  const defaultValue = {
    detailsRequest: [
      {
        validFrom: '',
        validTo: '',
        propertyCategory: '',
        departureDay: '',
        vatTaxInclude: true,
        withFlight: true,
        propertyName: [''],
        detailsRateRequest: [
          {
            rateTypeId: null,
            rate: null
          }
        ],
        propertyConfigurationChildWiseRateRequest: {
          infant: null,
          threeToSix: null,
          sevenToTwelve: null
        },
        airlineRequest: {
          departAirName: '',
          departFlightNumber: '',
          departFlightTime: '',
          arrivalAirName: '',
          arrivalFlightNumber: '',
          arrivalFlightTime: ''
        }
      }
    ]
  };

  const [currentValue, setCurrentValue] = useState(
    state ? state : defaultValue
  );

  const { data, isLoading, refetch } = useGetQuery(
    ['propertyRateType_list'],
    `/propertyRateType`
  );

  console.log('propertyRateType list', data);

  const configurationSchema = yup.object().shape({
    // propertyFields: yup.array().of(
    //   yup.object().shape({
    //     propertyName: yup
    //       .string()
    //       .trim()
    //       .required('Property Name is required')
    //       .max(50, "Property Name shouldn't be larger than 50 characters")
    //   })
    // ),
    validFrom: yup
      .date()
      .required('Check In from date is required')
      .typeError('Check In from date is required'),
    validTo: yup
      .date()
      .required('Check In to date is required')
      .typeError('Check In to date is required')
      .test(
        'is-before-or-equal',
        'Check in From date can not be greater than check in to date',
        function (validFrom) {
          const { validTo } = this.parent;
          const validFromDate = new Date(validFrom);
          const validToDate = new Date(validTo);

          if (validTo && !isNaN(validToDate.getTime())) {
            return validFromDate <= validToDate;
          }
          return true;
        }
      ),
    propertyCategory: yup.string().trim().required('Category is required'),
    // withFlight: yup.boolean().required(),
    // code: yup.string().trim(), // Assuming code is optional as it's auto-generated and disabled

    // Assuming these fields are dynamic based on the data fetched
    ...data?.reduce((acc, d) => {
      acc[d.code] = yup
        .string()
        .trim()
        .required(`Title for ${d.code} is required`);
      return acc;
    }, {}),

    // Price related fields
    infant: yup.number().required('Infant is required'),
    threeToSix: yup.number().required('Infant number is required'),
    sevenToTwelve: yup.number().required('Required')
  });

  const { handleSubmit, reset, control, getValues, trigger, register, watch } =
    useHookForm({
      schema: configurationSchema,
      defaultValues: currentValue
    });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'detailsRequest'
  });

  // coupon create mutation
  const { mutate: createMutate, isLoading: couponSaveLoading } =
    usePostMutation(`/propertyConfiguration`, {
      onSuccess: (response) => {
        setCouponId(response?.data?.data);
        setCurrentValue(getValues());
      }
    });

  // coupon update mutation
  const { mutate: updateMutate, isLoading: couponUpdateLoading } =
    usePutMutation(`/propertyConfiguration`, {
      onSuccess: (response) => {
        setCouponId(response?.data?.data);
        setCurrentValue(getValues());
      }
    });

  const handleFormSubmit = (data) => {
    // setIsSubmitted(true);
    const { ...rest } = data;
    const newData = {
      ...rest,
      activationStart: data?.activationStart ? data?.activationStart : null,
      activationEnd: data?.activationEnd ? data?.activationEnd : null
    };

    if (couponId) {
      updateMutate({ id: couponId, ...newData });
    } else {
      createMutate(newData);
    }
  };

  const days = [
    {
      name: 'Everyday',
      value: 'everyday'
    },
    {
      name: 'Specific Day',
      value: 'specificDay'
    }
  ];

  // if (fields.length === 0) {
  //   append({ propertyForms: '' });
  // }

  const handleDayChange = (v, handler) => {
    handler(v);
  };

  useEffect(() => {
    reset(state || defaultValue);
  }, [state, reset]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Special Coupon Setup'}
        motherMenu="Special Coupon"
      />
      <CreateOrBackToList path="/hf-configuration" type={'list'} />

      <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Hotel & Flight Configuration Setup</h4>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-lg-6 mb-3">
                <CustomInput
                  label="System Code"
                  // defaultValue={stepOneData.packageCode}
                  placeholder="Auto generated code"
                  name="code"
                  control={control}
                  conditions={{
                    disabled: true
                  }}
                />
              </div>
            </div>
          </div>
          <hr />
          {fields.map((field, index) => (
            <div key={field.id} className="card-body">
              <div className="form-validation">
                {fields.length > 1 && ( // Hide Remove button if only one field remains
                  <div className="d-flex justify-content-end">
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="btn btn-danger m-2">
                      <FaTrashAlt />
                    </button>
                  </div>
                )}

                <div className="row">
                  <div className="col-lg-6 mb-3">
                    {/* {fields?.map((field, index) => ( */}
                    <div key={field.id}>
                      {console.log('propertyName', field)}
                      <Controller
                        control={control}
                        name={`detailsRequest.${index}.propertyName`}
                        render={({ field, fieldState: { error } }) => (
                          <div>
                            <div className={``}>
                              {field.value.map((name, subIndex) => (
                                <div
                                  key={subIndex}
                                  className="row justify-content-between">
                                  <div className="col-lg-4 mb-2">
                                    <FormLabel
                                      title="PropertyName"
                                      id={name}
                                      required={true}
                                    />
                                  </div>

                                  <div className="col-lg-8">
                                    <div className="position-relative w-100">
                                      <input
                                        id={name}
                                        type="text"
                                        value={name}
                                        onChange={(e) => {
                                          const newValue = [...field.value];
                                          newValue[subIndex] = e.target.value;
                                          field.onChange(newValue);
                                        }}
                                        placeholder={`Property Name ${subIndex + 1}`}
                                        className={`form-control ${
                                          error?.message && 'border-danger'
                                        } text-start`}
                                      />
                                      {error && (
                                        <p className="text-danger m-0">
                                          {error?.message}
                                        </p>
                                      )}
                                    </div>
                                    <div className="d-flex justify-content-end">
                                      {field.value.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const newValue = [...field.value];
                                            newValue.splice(subIndex, 1);
                                            field.onChange(newValue);
                                          }}
                                          className="btn btn-danger m-2">
                                          Remove
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          field.onChange([...field.value, ''])
                                        }
                                        className="btn btn-primary m-2">
                                        Add Property Name
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      />
                    </div>
                    {/* ))} */}
                  </div>
                  <div className="col-lg-6 mb-3">
                    <CustomConfirmationCheck
                      label="Price Include VAT & Tax"
                      isRequired
                      name={`detailsRequest.${index}.vatTaxInclude`}
                      type="switch"
                      control={control}
                      inlineLabel={true}
                      // hideLabel={true}
                      isSwitchSingleItem={true}
                      defaultValue={true}
                      options={[
                        { label: 'Active', value: true },
                        { label: 'Inactive', value: false }
                      ]}
                      fieldName="vatTaxInclude"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary">
                      <tr>
                        <th scope="col">Valid From</th>
                        <th scope="col">Valid To</th>
                        <th scope="col">Category</th>
                        <th scope="col" className="text-center">
                          Departure Day
                        </th>
                        {data?.map((d) => (
                          <th scope="col" className="text-center" key={d.id}>
                            {d.code}
                          </th>
                        ))}
                        <th scope="col" className="text-center">
                          Infant
                        </th>
                        <th scope="col" className="text-center">
                          Child 3-6
                        </th>
                        <th scope="col" className="text-center">
                          Child 7-12
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      <tr>
                        <td>
                          <CustomDatePicker
                            isRequired
                            name={`detailsRequest.${index}.validFrom`}
                            control={control}
                            hideLabel
                          />
                        </td>
                        <td>
                          {' '}
                          <CustomDatePicker
                            isRequired
                            name={`detailsRequest.${index}.validTo`}
                            control={control}
                            hideLabel
                          />
                        </td>
                        <td>
                          <CustomInput
                            name={`detailsRequest.${index}.propertyCategory`}
                            placeholder="Enter Category"
                            isRequired
                            control={control}
                            hideLabel
                          />
                        </td>
                        <td>
                          <CustomSelect
                            control={control}
                            // defaultValue={stepOneData?.selectionOfDays}
                            name={`detailsRequest.${index}.departureDay`}
                            label="Departure Days"
                            options={days?.map((day) => ({
                              value: day.value,
                              label: day.name
                            }))}
                            isRequired
                            hideLabel
                            // isOptionDisabled={handleOptionDisabled}
                            handleChange={handleDayChange}
                          />
                        </td>
                        {data?.map((d) => (
                          <td scope="col" className="text-center" key={d.id}>
                            <CustomInput
                              name={d.code}
                              defaultValue={d.title}
                              placeholder="Enter Title"
                              control={control}
                              hideLabel
                            />
                          </td>
                        ))}
                        <td>
                          <CustomInput
                            name={`detailsRequest.${index}.infant`}
                            placeholder="Enter Amount"
                            control={control}
                            hideLabel
                          />
                        </td>
                        <td>
                          <CustomInput
                            name={`detailsRequest.${index}.threeToSix`}
                            placeholder="Enter Amount"
                            control={control}
                            hideLabel
                          />
                        </td>
                        <td>
                          <CustomInput
                            name={`detailsRequest.${index}.sevenToTwelve`}
                            placeholder="Enter Amount"
                            control={control}
                            hideLabel
                          />
                        </td>
                      </tr>
                    </tbody>
                    {/* )} */}
                  </Table>
                </div>

                {/* <div className="row">   
                  <div className="col-lg-6 mb-3">
                    <label className="form-label">With Flight</label>
                    <input
                      type="checkbox"
                      {...register(`detailsRequest.${index}.withFlight`)}
                      className="form-check-input"
                    />
                  </div>
                </div> */}
                <div className="row mt-5">
                  <div className="col-lg-6 mb-3">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="withFlight">
                      With Flight
                    </label>
                    <input
                      role="switch"
                      className="form-check-input"
                      type="checkbox"
                      {...register(`detailsRequest.${index}.withFlight`)}
                    />
                  </div>
                </div>
                {watch(`detailsRequest.${index}.withFlight`) && (
                  <div>
                    <div className="row">
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          name={`detailsRequest.${index}.airlineRequest.departAirName`}
                          label="Departure Airline Name"
                          placeholder="Enter Airline Name"
                          control={control}
                        />
                      </div>
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          name={`detailsRequest.${index}.airlineRequest.departFlightNumber`}
                          label="Departure Flight Number"
                          placeholder="Enter Flight Number"
                          control={control}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          control={control}
                          name={`detailsRequest.${index}.airlineRequest.departFlightTime`}
                          label="Depart Flight Time"
                          type="time"
                          isClearable
                        />
                      </div>
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          control={control}
                          name={`detailsRequest.${index}.airlineRequest.arrivalFlightTime`}
                          label="Arrival Flight Time"
                          type="time"
                          isClearable
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          name={`detailsRequest.${index}.airlineRequest.arrivalFlightName`}
                          label="Arrival Arrival Name"
                          placeholder="Enter Airline Name"
                          control={control}
                        />
                      </div>
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          name={`detailsRequest.${index}.airlineRequest.arrivalFlightNumber`}
                          label="Arrival Flight Number"
                          placeholder="Enter Flight Number"
                          control={control}
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div className="">
                  <CustomSubmit
                    onUpdate={() => navigate(`/hotel-special-coupon`)}
                    path="/hf-configuration"
                    isUpdateMood={!!couponId}
                    isLoading={couponUpdateLoading || couponSaveLoading}
                    onReset={() => {
                      reset(currentValue);
                    }}
                  />
                </div>
              </div>
              <hr />
            </div>
          ))}
          <div className="d-flex justify-content-end">
            <button
              type="button"
              style={{
                backgroundColor: '#362465',
                color: 'white',
                marginRight: '2rem'
              }}
              className="btn mb-3"
              onClick={() =>
                append({
                  validFrom: '',
                  validTo: '',
                  propertyCategory: '',
                  departureDay: '',
                  vatTaxInclude: true,
                  withFlight: true,
                  propertyName: [],
                  detailsRateRequest: [{ rateTypeId: null, rate: null }],
                  propertyConfigurationChildWiseRateRequest: {
                    infant: null,
                    threeToSix: null,
                    sevenToTwelve: null
                  },
                  airlineRequest: {
                    departAirName: '',
                    departFlightNumber: '',
                    departFlightTime: '',
                    arrivalAirName: '',
                    arrivalFlightNumber: '',
                    arrivalFlightTime: ''
                  }
                })
              }>
              + Add More
            </button>
          </div>
        </div>
      </form>
    </Fragment>
  );
};

export default ConfigurationSetup;
