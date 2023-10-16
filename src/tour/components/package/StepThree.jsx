import React, { useMemo } from "react";
import { useState } from "react";
import { Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import JoditEditor from "jodit-react";
import PackageImageTable from "./PackageImageTable";
import ItineraryItem from "./ItineraryItem";

const StepThree = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
  getFormStateValue
}) => {
  const [isItineraryShown, setIsItineraryShown] = useState(false);

  const totalDays =  useMemo(() => getFormStateValue({step: "stepOne", key: "noOfDays"}), [])
  console.log("🚀 ~ file: StepThree.jsx:19 ~ totalDays:", totalDays)

  const checkboxHandler = () => {
    setIsItineraryShown(!isItineraryShown);
  };

  const org_schema = yup
    .object({
      // inclusion: yup
      //   .string()
      //   .trim()
      //   .required("Inclusion required")
      //   .max(200, "Inclusion should be less than 200 characters"),
      // exclusion: yup
      //   .string()
      //   .trim()
      //   .required("Exclusion required")
      //   .max(200, "Exclusion should be less than 200 characters"),
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    watch,
    formState: { errors },
    control,
    getValues
  } = useForm({
    mode: "all",
    resolver: yupResolver(org_schema),
    defaultValues: formData,
  });

  console.log("test in step 3: ", getValues());

  const onSubmit = (data) => {
    // setFormData({ ...formData, ...data });
    console.log(" *************************** step 3 data: ",  data );

    // console.log("data", data);
    // console.log("formData", formData);

    setFormData((prev) => ({ ...prev, stepTwo: data }));

    nextStep();
  };

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h3>Itinerary</h3>
              </div>
              <div>
                <div className=" form-check form-switch">
                  <input
                    style={{ marginLeft: "-20px" }}
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={isItineraryShown}
                    onChange={checkboxHandler}
                  />
                </div>
              </div>
            </div>

            {isItineraryShown && (
              <div>
                <hr />
                <ItineraryItem control={control} register={register} setValue={setValue} totalDays={totalDays} watch={watch} />
              </div>
            )}
          </div>
        </div>

        <div className="d-flex gap-3 float-end">
          <Button variant="primary" onClick={prevStep} className="px-5">
            Previous
          </Button>

          <Button variant="secondary" type="submit" className="px-5">
            Continue
          </Button>
        </div>
      </form>
    </>
  );
};

export default StepThree;
