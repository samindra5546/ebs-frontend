import { useQuery } from "@tanstack/react-query";
import { Fragment, useEffect, useRef, useState } from "react";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import { AppInput, AppSelect, AppSwitch } from "../../Common/FormComponents";
import PageTitle from "../../SharedLayouts/PageTitle";
import { CheapestFlightTable } from "./CheapestFlightTable";
import {
  getCheapestFlightsForm,
  setCheapestFlightsForm,
} from "./cheapestFlightFormState";
import {
  useAddCheapestFlightData,
  useGetAllCheapestFlightsData,
  useUpdateCheapestFlightData,
} from "./useCheapestFlightData";

const CheapestFlight = () => {
  const inputFormRef = useRef(null);

  const [updateMode, setUpdateMode] = useState(false);
  const [dataForUpdate, setDataForUpdate] = useState({});
  const { page, size, setPage } = useUrlPagination();

  // Hook Form Section
  const {
    register,
    reset: resetForm,
    handleSubmit,
    formState: { errors },
    setValue,
    setFocus,
  } = getCheapestFlightsForm();

  // Get All Query

  const {
    isLoading: getAllCheapestFlightsLoading,
    data: allCheapestFlightsData,
    refetch: refetchData,
    isSuccess: allCheapestFlightsSuccess,
  } = useGetAllCheapestFlightsData(page, size, setPage);

  // Dropdowns
  const { data: { data: tripTypes = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForTripTypes",
  ]);

  const { data: { data: airports = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForAirports",
  ]);

  // Add Mutation

  const {
    mutate: addCheapestFlightMutation,
    isSuccess: addCheapestFlightSuccess,
    isLoading: addCheapestFlightLoading,
  } = useAddCheapestFlightData();

  // Update

  const {
    mutate: updateCheapestFlightMutation,
    isSuccess: updateCheapestFlightSuccess,
    isLoading: updateCheapestFlightLoading,
  } = useUpdateCheapestFlightData();

  const cheapestFlightUpdateHandler = (data) => {
    setUpdateMode(true);
    setDataForUpdate(data);
    setCheapestFlightsForm(data, setValue, setFocus);
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  // Submit Form - React Hook Form

  const onSubmit = (data) => {
    if (!updateMode) {
      addCheapestFlightMutation(data);
    } else {
      data.id = dataForUpdate.id;
      updateCheapestFlightMutation(data);
    }
  };

  useEffect(() => {
    if (addCheapestFlightSuccess) {
      refetchData();
      resetForm();
    }
    if (updateCheapestFlightSuccess) {
      refetchData();
      resetForm();
      setUpdateMode(false);
      setDataForUpdate({});
    }
    if (allCheapestFlightsSuccess) {
      if (
        page > 1 &&
        page * size - size >= allCheapestFlightsData?.data?.totalRecords
      ) {
        setPage((page) => page - 1);
      }
    }
  }, [
    addCheapestFlightSuccess,
    updateCheapestFlightSuccess,
    allCheapestFlightsData,
  ]);

  // Reset Handlers

  const resetHandlerForAddMode = () => {
    resetForm();
  };

  const resetHandlerForUpdateMode = () => {
    setCheapestFlightsForm(dataForUpdate, setValue, setFocus);
  };

  const cancelHandlerForUpdateMode = () => {
    resetForm();
    setUpdateMode(false);
    setDataForUpdate({});
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Cheapest Flight" motherMenu="Promotion" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />

          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {updateMode ? "Update" : "Create"} Cheapest Flight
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
                        name="tripTypeId"
                        register={register}
                        errors={errors}
                      />

                      <AppSelect
                        label="Origin Airport"
                        items={airports}
                        isRequired={true}
                        name="originAirportId"
                        register={register}
                        errors={errors}
                      />

                      <AppSelect
                        label="Destination Airport"
                        items={airports}
                        isRequired={true}
                        name="destinationAirportId"
                        register={register}
                        errors={errors}
                      />

                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={
                              addCheapestFlightLoading ||
                              updateCheapestFlightLoading
                            }
                          >
                            {updateMode
                              ? updateCheapestFlightLoading
                                ? "Updating..."
                                : "Update"
                              : addCheapestFlightLoading
                              ? "Saving..."
                              : "Save"}
                          </button>

                          {updateMode ? (
                            <>
                              <button
                                type="button"
                                onClick={resetHandlerForUpdateMode}
                                className="btn btn-info"
                              >
                                Reset
                              </button>
                              <button
                                type="button"
                                onClick={cancelHandlerForUpdateMode}
                                className="btn btn-danger"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={resetHandlerForAddMode}
                              className="btn btn-danger"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-6">
                      <AppInput
                        placeholder="Enter start fare amount"
                        label="Start Fare Amount"
                        isRequired={true}
                        name="startFromAmount"
                        register={register}
                        errors={errors}
                      />
                      <AppSwitch
                        isChecked={true}
                        label="Active"
                        name="isActive"
                        register={register}
                      />
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Cheapest Flights List</h4>
            </div>
            <div className="card-body">
              <CheapestFlightTable
                allCheapestFlights={allCheapestFlightsData?.data}
                cheapestFlightsLoading={getAllCheapestFlightsLoading}
                refetch={refetchData}
                cheapestFlightsUpdateHandler={cheapestFlightUpdateHandler}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CheapestFlight;
