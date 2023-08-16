import React, { Fragment } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Input, Select, Switch } from "../../Common/FormComponents";

const CheapestFlight = () => {
  const cheapestFlightCreateSchema = yup.object({
    // TODO - add appropriate validations
    tripType: yup.mixed().required("Trip type is required"),
    originAirport: yup.mixed().required("Origin airport is required"),
    destinationAirport: yup.mixed().required("Destination airport is required"),
    startFareAmount: yup.number().required("Start fare amount is required"),
    status: yup.boolean().required("Status is required"),
  });

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(cheapestFlightCreateSchema),
    defaultValues: {
      tripType: null,
      originAirport: null,
      destinationAirport: null,
      startFareAmount: null,
      status: null,
    },
  });

  // form submit handler
  const onSubmit = (data) => {
    console.log(data);
  };

  const tripTypeItems = [
    {
      id: 1,
      name: "Casual",
    },
    {
      id: 2,
      name: "Formal",
    },
    {
      id: 3,
      name: "Business",
    },
  ];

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
                      <Select
                        label="Trip Type"
                        items={tripTypeItems}
                        isRequired={true}
                        name="tripType"
                        register={register}
                        errors={errors}
                      />

                      <Select
                        label="Origin Airport"
                        items={tripTypeItems}
                        isRequired={true}
                        name="originAirport"
                        register={register}
                        errors={errors}
                      />

                      <Select
                        label="Destination Airport"
                        items={tripTypeItems}
                        isRequired={true}
                        name="destinationAirport"
                        register={register}
                        errors={errors}
                      />
                    </div>

                    <div className="col-xl-6">
                      <Input 
                        placeholder="Enter start fare amount"
                        label="Start Fare Amount"
                        isRequired={true}
                        name="startFareAmount"
                        register={register}
                        errors={errors}
                      />
                      <Switch 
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
                              reset();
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
          {/* TODO - display table */}
        </div>
      </div>
    </Fragment>
  );
};

export default CheapestFlight;
