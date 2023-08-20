import { Fragment, useEffect } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import { AppInput, AppSelect, AppSwitch } from "../../Common/FormComponents";
import {
  useAddCheapestFlightData,
  useGetAllCheapestFlightsData,
} from "./useCheapestFlightData";
import { getAirportDropdownData, getTripTypeDropdownData } from "../../../../utils/getDropdownData";
import { CheapestFlightTable } from "./CheapestFlightTable";
import { getCheapestFlightsForm } from "./cheapestFlightForm";

const CheapestFlight = () => {
  
  // Hook Form Section
  const {
    register,
    reset: resetAddCheapestFlightsForm,
    handleSubmit,
    formState: { errors },
  } = getCheapestFlightsForm();

  // Get All Query
  
  const {
    isLoading: getAllCheapestFlightsLoading,
    data: allCheapestFlightsData,
    refetch: refetchCheapestFlightsData,
  } = useGetAllCheapestFlightsData();
  
  // Dropdowns
  
  const tripTypes = getTripTypeDropdownData();
  const airports = getAirportDropdownData();

  // Add Mutation
  
  const {
    mutate: addCheapestFlightMutation,
    isSuccess: addCheapestFlightSuccess,
    isLoading: addCheapestFlightLoading,
  } = useAddCheapestFlightData();

  // Submit Form - React Hook Form
  
  const onSubmit = (data) => {
    
    const payload = {
      tripTypeId: data.tripType,
      originAirportId: data.originAirport,
      destinationAirportId: data.destinationAirport,
      startFromAmount: data.startFareAmount,
      isActive: data.status,
    };

    addCheapestFlightMutation(payload);
  };

  // Reload Table on Successful Save
  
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
        <div className="col-lg-12">
          <CheapestFlightTable
            allCheapestFlights={allCheapestFlightsData?.data}
            cheapestFlightsLoading={getAllCheapestFlightsLoading}
            refetch={refetchCheapestFlightsData}
          />
        </div>
      </div>
    </Fragment>
  );
};

export default CheapestFlight;