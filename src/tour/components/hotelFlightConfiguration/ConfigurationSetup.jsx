import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray, useWatch } from 'react-hook-form';
import { FaTrashAlt } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomCheck,
  CustomDatePicker,
  CustomInput,
  CustomSelect,
  CustomSubmit
} from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import PropertyName from './PropertyName';

const ConfigurationSetup = () => {
  const { state } = useLocation();

  const navigate = useNavigate();
  const [hfConfigureId, setHfConfigureId] = useState(state?.id || null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const defaultValue = {
    configurationDetails: [
      {
        validFrom: '',
        validTo: '',
        propertyCategory: '',
        departureDay: '',
        vatTaxInclude: true,
        withFlight: true,
        propertyNames: [
          {
            propertyName: ''
          }
        ],
        configurationDetailsRates: [
          {
            rateTypeId: null,
            rate: null
          }
        ],
        configurationChildWiseRates: {
          infant: null,
          threeToSix: null,
          sevenToTwelve: null
        },
        configurationAirlines: {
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

  const [currentValue, setCurrentValue] = useState(state || defaultValue);

  const { data: propertyRateData } = useGetQuery(
    ['propertyRateType_list'],
    `/propertyRateType`
  );

  const configurationSchema = yup.object().shape({
    configurationDetails: yup.array().of(
      yup.object().shape({
        propertyNames: yup
          .array()
          .of(
            yup.object().shape({
              propertyName: yup
                .string()
                .required('Property name is required')
                .max(50, 'Property name must be at most 50 characters')
            })
          )
          .min(1, 'At least one property name is required'),
        validFrom: yup
          .date()
          .required('Valid from date is required')
          .typeError('Valid from date must be a valid date'),
        validTo: yup
          .date()
          .required('Valid to date is required')
          .typeError('Valid to date must be a valid date')
          .min(yup.ref('validFrom'), 'Valid to must be after Valid From')
          .test(
            'is-after-or-equal',
            'Valid to date must be after or equal to valid from date',
            function (value) {
              const { validFrom } = this.parent;

              // Ensure validFrom and validTo are valid dates
              const validFromDate = validFrom ? new Date(validFrom) : null;
              const validToDate = value ? new Date(value) : null;

              // Check if both dates are valid and validFrom is less than or equal to validTo
              if (validFromDate && validToDate) {
                return validFromDate <= validToDate;
              }

              // If validFrom or validTo is not provided, skip validation
              return true;
            }
          ),

        propertyCategory: yup
          .string()
          .required('Property category is required'),
        departureDay: yup.string().required('Departure day is required'),
        vatTaxInclude: yup.boolean().required(),
        withFlight: yup.boolean().required(),
        configurationChildWiseRates: yup.object().shape({
          infant: yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' ? null : value
            )
            .required('Infant rate is required')
            .positive(),
          threeToSix: yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' ? null : value
            )
            .required('Rate for 3-6 years is required')
            .positive(),
          sevenToTwelve: yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' ? null : value
            )
            .required('Rate for 7-12 years is required')
            .positive()
        }),
        configurationAirlines: yup
          .object()
          .shape({})
          .when('withFlight', {
            is: true,
            then: () =>
              yup.object().shape({
                departAirName: yup
                  .string()
                  .required('Departure airline is required'),
                departFlightNumber: yup
                  .string()
                  .required('Departure flight number is required'),
                departFlightTime: yup
                  .string()
                  .required('Departure flight time is required'),
                arrivalAirName: yup
                  .string()
                  .required('Arrival airline name is required'),
                arrivalFlightNumber: yup
                  .string()
                  .required('Arrival flight number is required'),
                arrivalFlightTime: yup
                  .string()
                  .required('Arrival flight time is required')
              }),
            otherwise: () => yup.object().shape({})
          })
          .nullable()
      })
    )
  });

  const { handleSubmit, reset, control, getValues, trigger, register, watch } =
    useHookForm({
      resolver: yupResolver(configurationSchema),
      defaultValues: currentValue
    });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'configurationDetails'
  });

  // create mutation
  const { mutate: createMutate, isLoading: hfSaveLoading } = usePostMutation(
    `/propertyConfiguration`,
    {
      onSuccess: (response) => {
        setHfConfigureId(response?.data?.id);
        setCurrentValue(getValues());
      }
    }
  );

  // update mutation
  const { mutate: updateMutate, isLoading: hfUpdateLoading } = usePutMutation(
    `/propertyConfiguration`,
    {
      onSuccess: (response) => {
        setHfConfigureId(response?.data?.id);
        setCurrentValue(getValues());
      }
    }
  );

  const validFromDateArr = useWatch({
    control,
    name: 'configurationDetails'
  });

  const handleFormSubmit = (data) => {
    setIsSubmitted(true);
    const { configurationDetails, ...rest } = data;

    const newConfigurationDetails = configurationDetails?.map(
      (details, index) => {
        const updatedDetailsRateRequest = propertyRateData
          ?.map((property, i) => ({
            rateTypeId: property.id,
            rate: details.configurationDetailsRates[i]?.rate || null
          }))
          .filter((rateRequest) => rateRequest.rate !== null);
        const transformedPropertyNames = details.propertyNames?.map((name) => ({
          propertyName: name.propertyName
        }));
        return {
          ...details,
          configurationDetailsRates: updatedDetailsRateRequest,
          propertyName: transformedPropertyNames
        };
      }
    );

    const newData = {
      ...rest,
      configurationDetails: newConfigurationDetails
    };

    if (hfConfigureId) {
      updateMutate({ id: hfConfigureId, ...newData });
    } else {
      createMutate(newData);
    }
  };

  const days = [
    {
      name: 'Everyday',
      value: 0
    },
    {
      name: 'Specific Day',
      value: 1
    }
  ];

  const handleDayChange = (v, handler) => {
    handler(v);
  };

  useEffect(() => {
    reset(state || defaultValue);
  }, [state, reset]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Hotel & Flight Configuration Setup'}
        motherMenu="Hotel & Flight Configuration"
      />
      <CreateOrBackToList path="/hf-configuration" type={'list'} />

      <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
        {/* <DevTool control={control} placement="bottom-right" /> */}
        <div className="">
          <div className="card">
            <div className="card-body">
              <h4 className="card-title">Hotel & Flight Configuration Setup</h4>
            </div>
          </div>
          {!!hfConfigureId && (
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
          )}

          {fields?.map((field, index) => {
            const validFromDate = validFromDateArr[index]?.validFrom;
            return (
              <div key={field.id} className="card">
                <div className="card-body">
                  <h5 className="card-title">Configuration {index + 1}</h5>
                </div>
                <div className="card-body">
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

                    <div className="">
                      <h4 className="card-title mb-4">
                        Hotel Configuration Setup
                      </h4>
                    </div>
                    <PropertyName control={control} index={index} />

                    <div className="row mt-3">
                      <div className="col-lg-6 mb-3">
                        <CustomDatePicker
                          isRequired
                          name={`configurationDetails.${index}.validFrom`}
                          control={control}
                          min={hfConfigureId || isSubmitted ? null : new Date()}
                          label="Valid From"
                        />
                      </div>
                      <div className="col-lg-6 mb-3">
                        <CustomDatePicker
                          isRequired
                          name={`configurationDetails.${index}.validTo`}
                          min={
                            validFromDate
                              ? moment(validFromDate).toDate()
                              : new Date()
                          }
                          control={control}
                          label="Valid To"
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          name={`configurationDetails.${index}.propertyCategory`}
                          placeholder="Enter Category"
                          isRequired
                          control={control}
                          label="Property Category"
                        />
                      </div>
                      <div className="col-lg-6 mb-3">
                        <CustomSelect
                          control={control}
                          // defaultValue={stepOneData?.selectionOfDays}
                          name={`configurationDetails.${index}.departureDay`}
                          label="Departure Days"
                          options={days?.map((day) => ({
                            value: day.value,
                            label: day.name
                          }))}
                          isRequired
                          // isOptionDisabled={handleOptionDisabled}
                          handleChange={handleDayChange}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          name={`configurationDetails.${index}.configurationChildWiseRates.infant`}
                          placeholder="Enter Amount"
                          control={control}
                          type="number"
                          isNumberLeftAlign
                          isRequired
                          label="Infant Rete"
                        />
                      </div>
                      <div className="col-lg-6 mb-3">
                        <CustomInput
                          name={`configurationDetails.${index}.configurationChildWiseRates.threeToSix`}
                          placeholder="Enter Amount"
                          control={control}
                          type="number"
                          isRequired
                          isNumberLeftAlign
                          label="Child 3-6 Rate"
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <CustomInput
                          name={`configurationDetails.${index}.configurationChildWiseRates.sevenToTwelve`}
                          placeholder="Enter Amount"
                          control={control}
                          type="number"
                          label="Child 7-12 Rate"
                          isRequired
                          isNumberLeftAlign
                        />
                      </div>
                      <div className="col-md-6">
                        <CustomCheck
                          type="switch"
                          label="Price Include VAT & Tax"
                          name={`configurationDetails.${index}.vatTaxInclude`}
                          control={control}
                          options={[
                            { label: 'True', value: true },
                            { label: 'False', value: false }
                          ]}
                          isSwitchSingleItem
                          inlineLabel
                          isRequired
                        />
                      </div>
                      {/* <div className="col-lg-6 mb-3">
                          <div className="d-flex align-items-center gap-5">
                            <FormLabel title="Price Include VAT & Tax" />
                            <div className="form-check form-switch">
                              <Controller
                                control={control}
                                name={`configurationDetails.${index}.vatTaxInclude`}
                                render={({ field, fieldState: { error } }) => (
                                  <input
                                    {...field}
                                    className="form-check-input"
                                    type="checkbox"
                                    role="switch"
                                    id={`configurationDetails.${index}.vatTaxInclude`}
                                    defaultChecked={field?.value}
                                  />
                                )}
                              />
                            </div>
                          </div>
                        </div> */}
                    </div>

                    <div className="mt-3" style={{ overflowX: 'auto' }}>
                      <Table
                        responsive
                        className="primary-table-bordered table-bordered">
                        <thead className="thead-primary">
                          <tr>
                            <th
                              scope="col"
                              className="text-center"
                              style={{ minWidth: '200px' }}>
                              Valid From{' '}
                              <span className="text-danger ps-1">*</span>
                            </th>
                            <th
                              scope="col"
                              className="text-center"
                              style={{ minWidth: '200px' }}>
                              Valid To{' '}
                              <span className="text-danger ps-1">*</span>
                            </th>
                            <th
                              scope="col"
                              className="text-center"
                              style={{ minWidth: '200px' }}>
                              Category{' '}
                              <span className="text-danger ps-1">*</span>
                            </th>
                            <th
                              scope="col"
                              className="text-center"
                              style={{ minWidth: '200px' }}>
                              Departure Day{' '}
                              <span className="text-danger ps-1">*</span>
                            </th>
                            <th
                              scope="col"
                              className="text-center"
                              style={{ minWidth: '200px' }}>
                              Infant <span className="text-danger ps-1">*</span>
                            </th>
                            <th
                              scope="col"
                              className="text-center"
                              style={{ minWidth: '200px' }}>
                              Child 3-6{' '}
                              <span className="text-danger ps-1">*</span>
                            </th>
                            <th
                              scope="col"
                              className="text-center"
                              style={{ minWidth: '200px' }}>
                              Child 7-12{' '}
                              <span className="text-danger ps-1">*</span>
                            </th>
                            {propertyRateData?.map((d) => (
                              <th
                                scope="col"
                                className="text-center"
                                style={{ minWidth: '200px' }}
                                key={d.id}>
                                {d.code}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>
                              <CustomDatePicker
                                isRequired
                                name={`configurationDetails.${index}.validFrom`}
                                control={control}
                                min={
                                  hfConfigureId || isSubmitted
                                    ? null
                                    : new Date()
                                }
                                hideLabel
                              />
                            </td>
                            <td>
                              <CustomDatePicker
                                isRequired
                                name={`configurationDetails.${index}.validTo`}
                                min={
                                  validFromDate
                                    ? moment(validFromDate).toDate()
                                    : new Date()
                                }
                                control={control}
                                hideLabel
                              />
                            </td>
                            <td>
                              <CustomInput
                                name={`configurationDetails.${index}.propertyCategory`}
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
                                name={`configurationDetails.${index}.departureDay`}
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
                            <td>
                              <CustomInput
                                name={`configurationDetails.${index}.configurationChildWiseRates.infant`}
                                placeholder="Enter Amount"
                                control={control}
                                type="number"
                                hideLabel
                              />
                            </td>
                            <td>
                              <CustomInput
                                name={`configurationDetails.${index}.configurationChildWiseRates.threeToSix`}
                                placeholder="Enter Amount"
                                control={control}
                                type="number"
                                hideLabel
                              />
                            </td>
                            <td>
                              <CustomInput
                                name={`configurationDetails.${index}.configurationChildWiseRates.sevenToTwelve`}
                                placeholder="Enter Amount"
                                control={control}
                                type="number"
                                hideLabel
                              />
                            </td>
                            {propertyRateData?.map((d, i) => (
                              <td
                                scope="col"
                                className="text-center"
                                key={d.id}>
                                <CustomInput
                                  name={`configurationDetails.${index}.configurationDetailsRates[${i}].rate`}
                                  // defaultValue={d.title}
                                  placeholder="Enter Amount"
                                  control={control}
                                  hideLabel
                                />
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </Table>
                    </div>

                    <div className="row mt-5">
                      <div className="col-lg-6 mb-3 d-flex gap-2">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="withFlight">
                          With Flight
                        </label>
                        <input
                          role="switch"
                          className="form-check-input"
                          type="checkbox"
                          {...register(
                            `configurationDetails.${index}.withFlight`
                          )}
                        />
                      </div>
                    </div>

                    {watch(`configurationDetails.${index}.withFlight`) && (
                      <div>
                        <div className="row">
                          <div className="col-lg-6 mb-3">
                            <CustomInput
                              isRequired
                              name={`configurationDetails.${index}.configurationAirlines.departAirName`}
                              label="Departure Airline Name"
                              placeholder="Enter Airline Name"
                              control={control}
                            />
                          </div>
                          <div className="col-lg-6 mb-3">
                            <CustomInput
                              isRequired
                              name={`configurationDetails.${index}.configurationAirlines.departFlightNumber`}
                              label="Departure Flight Number"
                              placeholder="Enter Flight Number"
                              control={control}
                            />
                          </div>
                        </div>

                        <div className="row">
                          <div className="col-lg-6 mb-3">
                            <CustomInput
                              isRequired
                              control={control}
                              name={`configurationDetails.${index}.configurationAirlines.departFlightTime`}
                              label="Depart Flight Time"
                              type="time"
                              isClearable
                            />
                          </div>
                          <div className="col-lg-6 mb-3">
                            <CustomInput
                              isRequired
                              control={control}
                              name={`configurationDetails.${index}.configurationAirlines.arrivalFlightTime`}
                              label="Arrival Flight Time"
                              type="time"
                              isClearable
                            />
                          </div>
                        </div>

                        <div className="row">
                          <div className="col-lg-6 mb-3">
                            <CustomInput
                              isRequired
                              name={`configurationDetails.${index}.configurationAirlines.arrivalAirName`}
                              label="Arrival Airline Name"
                              placeholder="Enter Airline Name"
                              control={control}
                            />
                          </div>
                          <div className="col-lg-6 mb-3">
                            <CustomInput
                              isRequired
                              name={`configurationDetails.${index}.configurationAirlines.arrivalFlightNumber`}
                              label="Arrival Flight Number"
                              placeholder="Enter Flight Number"
                              control={control}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="d-flex justify-content-end">
          <button
            type="button"
            style={{
              backgroundColor: '#362465',
              color: 'white',
              marginRight: '2rem'
            }}
            className="btn mb-3"
            onClick={() => append(defaultValue.configurationDetails[0])}>
            + Add More
          </button>
        </div>
        <div className="d-flex justify-content-end px-4 py-2">
          <CustomSubmit
            onUpdate={() => navigate(`/hf-configuration`)}
            path="/hf-configuration"
            isUpdateMood={!!hfConfigureId}
            isLoading={hfUpdateLoading || hfSaveLoading}
            onReset={() => {
              reset(currentValue);
            }}
          />
        </div>
      </form>
    </Fragment>
  );
};

export default ConfigurationSetup;
