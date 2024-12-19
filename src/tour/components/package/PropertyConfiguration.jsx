import React from 'react';
import {
  CustomCheck,
  CustomDatePicker,
  CustomInput
} from '../../../shared/hook-form-components';

const PropertyConfiguration = ({
  id,
  index,
  control,
  getValues,
  dataConfig
}) => {
  return (
    <div>
      {/* Basics */}
      <div className="row mb-4 gy-3 gx-4">
        <div className="col-lg-6">
          <CustomDatePicker
            name={`configurationDetails.${index}.validFrom`}
            label="Valid From"
            control={control}
            dateOnly
            disabled
          />
        </div>

        <div className="col-lg-6">
          <CustomDatePicker
            name={`configurationDetails.${index}.validTo`}
            label="Valid To"
            control={control}
            dateOnly
            disabled
          />
        </div>

        <div className="col-lg-6">
          <CustomInput
            name={`configurationDetails.${index}.propertyCategory`}
            label="Property Category"
            control={control}
            conditions={{ disabled: true }}
          />
        </div>

        <div className="col-lg-6">
          <CustomInput
            name={`configurationDetails.${index}.departureDay`}
            label="Departure Day"
            control={control}
            conditions={{ disabled: true }}
          />
        </div>

        <div className="col-lg-6">
          <CustomCheck
            name={`configurationDetails.${index}.vatTaxInclude`}
            label="Vat Tax Include"
            type="switch"
            control={control}
            isSwitchSingleItem
            inlineLabel
            disabled
            options={[
              { label: '', value: true },
              { label: '', value: false }
            ]}
          />
        </div>

        <div className="col-lg-6">
          <CustomCheck
            name={`configurationDetails.${index}.withFlight`}
            label="With Flight"
            type="switch"
            control={control}
            isSwitchSingleItem
            inlineLabel
            disabled
            options={[
              { label: '', value: true },
              { label: '', value: false }
            ]}
          />
        </div>
      </div>

      {/* Airline Configuration */}
      {getValues(`configurationDetails.${index}.withFlight`) && (
        <div className="mt-3 mb-5">
          <h4>Airlines Configuration</h4>

          <div className="row mt-3 gy-3 gx-4">
            <div className="col-lg-6">
              <CustomInput
                name={`configurationDetails.${index}.departAirName`}
                label="Departure Airline Name"
                control={control}
                conditions={{ disabled: true }}
              />
            </div>

            <div className="col-lg-6">
              <CustomInput
                name={`configurationDetails.${index}.arrivalAirName`}
                label="Arrival Airline Name"
                control={control}
                conditions={{ disabled: true }}
              />
            </div>

            <div className="col-lg-6">
              <CustomInput
                name={`configurationDetails.${index}.departFlightNumber`}
                label="Departure Flight Number"
                control={control}
                conditions={{ disabled: true }}
              />
            </div>

            <div className="col-lg-6">
              <CustomInput
                name={`configurationDetails.${index}.arrivalFlightNumber`}
                label="Arrival Flight Number"
                control={control}
                conditions={{ disabled: true }}
              />
            </div>

            <div className="col-lg-6">
              <CustomInput
                type="time"
                name={`configurationDetails.${index}.departFlightTime`}
                label="Departure Flight Time"
                control={control}
                conditions={{ disabled: true }}
              />
            </div>

            <div className="col-lg-6">
              <CustomInput
                type="time"
                name={`configurationDetails.${index}.arrivalFlightTime`}
                label="Arrival Flight Time"
                control={control}
                conditions={{ disabled: true }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Rate Configuration */}
      <div className="row">
        <div className="col-lg-4">
          <h4>Properties</h4>

          <div className="row text-secondary fs-5">
            {dataConfig?.configurationDetails?.[index]?.propertyNames?.map(
              (eachName) => (
                <div
                  key={eachName}
                  className="d-flex gap-2 mt-2 ms-4"
                  style={{ fontWeight: '600' }}>
                  {eachName}
                </div>
              )
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <h4>Deatils Rate Configuration</h4>

          <div className="row text-secondary fs-5">
            {dataConfig?.configurationDetails?.[
              index
            ]?.configurationDetailsRates?.map((eachRate) => (
              <div key={eachRate?.id} className="d-flex gap-2 mt-2 ms-4">
                <span style={{ fontWeight: '600' }}>
                  {eachRate?.rateTypeName}
                </span>
                <span>{eachRate?.rate}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <h4>Child-wise Rate Configuration</h4>

          <div className="row fs-5 text-secondary">
            <div className="d-flex gap-2 mt-2 ms-4">
              <span style={{ fontWeight: '600' }}>Infant</span>
              <span>
                {
                  dataConfig?.configurationDetails?.[index]
                    ?.configurationChildWiseRates?.infant
                }
              </span>
            </div>

            <div className="d-flex gap-2 mt-2 ms-4">
              <span style={{ fontWeight: '600' }}>Three to Six</span>
              <span>
                {
                  dataConfig?.configurationDetails?.[index]
                    ?.configurationChildWiseRates?.threeToSix
                }
              </span>
            </div>

            <div className="d-flex gap-2 mt-2 ms-4">
              <span style={{ fontWeight: '600' }}>Seven to Twelve</span>
              <span>
                {
                  dataConfig?.configurationDetails?.[index]
                    ?.configurationChildWiseRates?.sevenToTwelve
                }
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyConfiguration;
