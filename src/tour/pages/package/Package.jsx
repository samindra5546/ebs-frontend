import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import OrganizationTable from "../../../admin/Components/Configuration/Organization/OrganizationTable";
import StepTwo from "../../components/package/StepTwo";
import Final from "../../components/package/Final";
import StepOne from "../../components/package/StepOne";
import { Container, Row, Col } from "react-bootstrap";
import StepThree from "../../components/package/StepThree";
import StepFour from "../../components/package/StepFour";

const Package = () => {
  const [organizationId, setOrganizationId] = useState("");
  const inputFormRef = useRef(null);

  // getting organization data
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleOrganization, setSingleOrganization] = useState("");

  const {
    data: allOrganizations,
    isLoading: allOrganizationsLoading,
    refetch,
  } = useQuery(
    [
      `/api/Organization/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //organization create schema
  const org_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Organization name required")
        .max(200, "Organization name should be less than 200 characters"),
    })
    .required();

  // organization create mutation
  const { mutate: orgAddMutate, isLoading: orgLoading } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.post("/api/Organization/Add", payload),
      ),
    {
      onSuccess: () => {
        reset();
        refetch();
      },
    },
  );

  // organization update mutation
  const { mutate: orgUpdateMutate } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.put("/api/Organization/Update", payload),
      ),
    {
      onSuccess: () => {
        reset();
        refetch();
        setSingleOrganization(null);
        setOrganizationId(null);
      },
    },
  );

  // organization submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(org_schema),
  });

  const onSubmit = (data) => {
    if (singleOrganization?.id) {
      orgUpdateMutate({
        ...singleOrganization,
        ...data,
      });
      setOrganizationId(null);
    } else {
      orgAddMutate(data);
    }
  };

  // organization update handler
  const organizationUpdateHandler = (data) => {
    clearErrors();
    setSingleOrganization(data);
    setOrganizationId(data?.id);
    setValue("name", data?.name);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    clearErrors();
    setValue("name", data?.name);
    setFocus("name");
  };

  const [step, setstep] = useState(1);

  const [formData, setFormData] = useState({
    // packageName: "",
    // tourCode: "",
    // hajjOrUmrah: false,
    // locationTourFor: "",
    // tourDirection: "",
    // overview: "",
    // list: [
    //   { firstName: "", lastName: "q" },
    //   { firstName: "w", lastName: "" },
    // ],

    // step 1
    packageCode: "",
    packageName: "",
    locationId: "",
    tourDirection: "",
    countryId: "",
    cityId: "",
    packageCategory: "", // api miss
    packageTag: [], // api miss
    suitableFor: "",
    travelMode: "",
    packageMode: "",
    noOfNights: 0,
    noOfDays: 0,
    packageStartDate: "2023-09-27",
    packageEndDate: "2023-09-27",
    selectionOfDays: "", // api miss
    salesChannel: 0,
    packageBookingSteps: "", // packageBookingMethod
    isHajjUmrahPackage: false,
    status: "", // api miss

    // step 2
    packageOverview: "",
    inclusion: "",
    exclusion: "",
    travelTips: "",
    additionalInformation: "", // additionalNote
    disclaimer: "",
    adultMin: 0,
    adultMax: 0,
    childMin: 0,
    childMax: 0,
    infantMin: 0,
    infantMax: 0,
    suitableCustomerNumber: 0, // api miss

    // step 3     // itinerary

    // step 4
    refundPolicyId: 0,
    childPolicyId: 0, // api miss
    otherPolicy: "",
    cancellationText: "",
    netPrice: 0,
    currentMarkUp: 0,

    // don't know
    activityDuration: 0,
    isGeneralDiscountApplicable: true,
    generalDiscountPercentage: 0,
    facilityAtOnce: "",
    brochurePath: "",
    noOfPeopleForDisplay: "",

    // "packageName": "PKG1string",
    // "packageCode": "string",
    // "locationId": 10,
    // "tourDirection": "IN_BOUND",
    // "packageMode": "NIGHT_STAY",
    // "suitableFor": "FRIENDS",
    // "cancellationText": "string",
    // "travelMode": "WITH_FLIGHT",
    // "activityDuration": 0,
    // "noOfNights": 0,
    // "noOfDays": 0,
    // "salesChannel": 0,
    // "netPrice": 0,
    // "currentMarkUp": 0,
    // "isGeneralDiscountApplicable": true,
    // "isHajjUmrahPackage": true,
    // "generalDiscountPercentage": 0,
    // "packageOverview": "string",
    // "packageBookingSteps": "string",
    // "facilityAtOnce": "string",
    // "additionalInformation": "string",
    // "inclusion": "string",
    // "exclusion": "string",
    // "brochurePath": "string",
    // "refundPolicyId": 2,
    // "otherPolicy": "string",
    // "adultMin": 0,
    // "adultMax": 0,
    // "childMin": 0,
    // "childMax": 0,
    // "infantMin": 0,
    // "infantMax": 0,
    // "noOfPeopleForDisplay": "string",
    // "disclaimer": "string",
    // "travelTips": "string",
    // "packageStartDate": "2023-09-27",
    // "packageEndDate": "2023-09-27",
    // "countryId": 1,
    // "cityId": 1
  });

  console.log("firstformData", formData);

  const nextStep = () => {
    setstep(step + 1);
  };

  const prevStep = () => {
    setstep(step - 1);
  };

  let jsxStep;
  let countStep;

  switch (step) {
    case 1:
      jsxStep = (
        <div>
          <StepOne
            nextStep={nextStep}
            formData={formData}
            setFormData={setFormData}
          />
        </div>
      );

      countStep = (
        <div className="d-flex gap-3">
          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              1
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 01 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "gray",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              2
            </span>

            <span style={{ marginLeft: "10px" }}>Step 02 &gt;</span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "gray",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              2
            </span>

            <span style={{ marginLeft: "10px" }}>Step 03 &gt;</span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "gray",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              3
            </span>

            <span style={{ marginLeft: "10px" }}>Step 04</span>
          </div>
        </div>
      );
      break;
    case 2:
      jsxStep = (
        <div>
          <StepTwo
            nextStep={nextStep}
            prevStep={prevStep}
            formData={formData}
            setFormData={setFormData}
          />
        </div>
      );

      countStep = (
        <div className="d-flex gap-3">
          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              1
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 01 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              2
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 02 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "gray",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              3
            </span>

            <span style={{ marginLeft: "10px" }}>Step 03 &gt;</span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "gray",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              4
            </span>

            <span style={{ marginLeft: "10px" }}>Step 04</span>
          </div>
        </div>
      );
      break;
    case 3:
      jsxStep = (
        <div>
          <StepThree
            nextStep={nextStep}
            prevStep={prevStep}
            formData={formData}
            setFormData={setFormData}
          />
        </div>
      );
      countStep = (
        <div className="d-flex gap-3">
          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              1
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 01 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              2
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 02 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              3
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 03 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "gray",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              4
            </span>

            <span style={{ marginLeft: "10px" }}>Step 04</span>
          </div>
        </div>
      );
      break;
    case 4:
      jsxStep = (
        <div>
          <StepFour
            nextStep={nextStep}
            prevStep={prevStep}
            formData={formData}
            setFormData={setFormData}
          />
        </div>
      );
      countStep = (
        <div className="d-flex gap-3">
          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              1
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 01 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              2
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 02 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              3
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 03 &gt;
            </span>
          </div>

          <div>
            <span
              style={{
                backgroundColor: "black",
                color: "white",
                borderRadius: "50%",
                padding: "5px 10px",
              }}
            >
              4
            </span>

            <span style={{ marginLeft: "10px", fontWeight: "bold" }}>
              Step 04
            </span>
          </div>
        </div>
      );
      break;
    default:
      // jsxStep = <div>No Step</div>;
      jsxStep = (
        <div>
          <Final formData={formData} prevStep={prevStep} />
        </div>
      );
      break;
  }

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Package" motherMenu="Tour" pageContent="Package" />

      {/* <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                Package {organizationId ? "Update" : "Creation"}
              </h4>

              {countStep}
            </div>
            <div className="card-body">
              <div className="form-validation">{jsxStep}</div>
            </div>
          </div>
        </div>
      </div> */}

      <div className="d-flex justify-content-between">
        <div>
          <h2>Package Creation</h2>
        </div>
        <div>{countStep}</div>
      </div>

      <div>{jsxStep}</div>
    </Fragment>
  );
};

export default Package;
