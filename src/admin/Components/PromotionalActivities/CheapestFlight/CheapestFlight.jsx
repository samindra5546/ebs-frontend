import { Fragment, useEffect } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { AppInput, AppSelect, AppSwitch } from "../../Common/FormComponents";
import {
  useAddCheapestFlightData,
  useAllCheapestFlightsData,
} from "./useCheapestFlightData";
import { getAirportDropdownData, getTripTypeDropdownData } from "../../../../utils/getDropdownData";

const CheapestFlight = () => {
  const cheapestFlightCreateSchema = yup.object({
    // TODO - add appropriate validations
    tripType: yup
      .number()
      .notOneOf([0], "Trip type is required")
      .required("Trip type is required"),
    originAirport: yup
      .number()
      .notOneOf([0], "Origin airport is required")
      .required("Origin airport is required"),
    destinationAirport: yup
      .number()
      .notOneOf([0], "Destination airport is required")
      .required("Destination airport is required"),
    startFareAmount: yup.number().required("Start fare amount is required"),
    status: yup.boolean().required("Status is required"),
  });

  const {
    register,
    reset: resetAddCheapestFlightsForm,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(cheapestFlightCreateSchema),
    defaultValues: {
      tripType: 0,
      originAirport: 0,
      destinationAirport: 0,
      startFareAmount: null,
      status: true,
    },
  });

  // Get All
  const {
    isLoading,
    data: CheapestFlightsData,
    refetch: refetchCheapestFlightsData,
  } = useAllCheapestFlightsData();
  
  const tripTypes = getTripTypeDropdownData();
  const airports = getAirportDropdownData();

  // Add Mutation
  const {
    mutate: addCheapestFlightMutate,
    isSuccess: addCheapestFlightSuccess,
    isLoading: addCheapestFlightLoading,
  } = useAddCheapestFlightData("/api/CheapestFlight/Add");

  // form submit handler
  const onSubmit = (data) => {
    const {
      tripType,
      originAirport,
      destinationAirport,
      startFareAmount,
      status,
    } = data;

    const payload = {
      tripTypeId: tripType,
      originAirportId: originAirport,
      destinationAirportId: destinationAirport,
      startFromAmount: startFareAmount,
      isActive: status,
    };

    addCheapestFlightMutate(payload);
  };

  useEffect(() => {
    if (addCheapestFlightSuccess) {
      refetchCheapestFlightsData();
      resetAddCheapestFlightsForm();
    }
  }, [addCheapestFlightSuccess]);

  return (
    <Fragment>
      <PageTitle
        activeMenu="Cheapest Flight"
        motherMenu="Promotional Activities"
      />
      <div className="row">
        <div className="col-lg-12">
          {/* TODO put scroll functionality */}
          {/* <div ref={inputFormRef} /> */}

          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                Create Cheapest Flight
                {/* TODO add functionality to change button text */}
                {/* {couponForUpdate?.id ? "Update" : "Create"} Coupon */}
              </h4>
            </div>

            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <AppSelect
                        label="Trip Type"
                        items={tripTypes}
                        isRequired={true}
                        name="tripType"
                        register={register}
                        errors={errors}
                      />

                      <AppSelect
                        label="Origin Airport"
                        items={airports}
                        isRequired={true}
                        name="originAirport"
                        register={register}
                        errors={errors}
                      />

                      <AppSelect
                        label="Destination Airport"
                        items={airports}
                        isRequired={true}
                        name="destinationAirport"
                        register={register}
                        errors={errors}
                      />
                    </div>

                    <div className="col-xl-6">
                      <AppInput
                        placeholder="Enter start fare amount"
                        label="Start Fare Amount"
                        isRequired={true}
                        name="startFareAmount"
                        register={register}
                        errors={errors}
                      />
                      <AppSwitch
                        isChecked={true}
                        label="Status"
                        name="status"
                        register={register}
                      />
                    </div>

                    <div className="col-xl-12">
                      <div className="form-group mb-3  gap-2">
                        <div className="ms-auto d-flex gap-1">
                          {/* TODO - handle save logic */}
                          <button
                            type="submit"
                            className="btn btn-primary"
                            // TODO - turn disabled on/off
                            // disabled={couponCreateLoading}
                          >
                            Save
                          </button>

                          {/* TODO - handle reset logic */}
                          <button
                            type="button"
                            onClick={() => {
                              resetAddCheapestFlightsForm();
                              // setCouponForUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            Reset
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
        <div className="col-lg-12">{/* TODO - display table */}</div>
      </div>
    </Fragment>
  );
};

export default CheapestFlight;
