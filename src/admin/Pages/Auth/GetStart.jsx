import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

// hook form
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

// image
import logo from "../../../images/logo/logo-full.svg";
import bg6 from "../../../images/background/bg6.jpg";
import { useQuery } from "@tanstack/react-query";
import { ClipLoader } from "react-spinners";
import { getStartedState, setStartedState } from "../../helper/localStorage";
import useUser from "../../../hooks/useUser";

const GetStart = () => {
  const { user_data = {} } = useUser();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState([]);
  const [company, setCompany] = useState([]);
  const [branch, setBranch] = useState([]);
  const { state_value } = getStartedState();

  const userId = user_data?.data?.userId;

  const [selectOrgId, setSelectOrgId] = useState("");
  const [selectComId, setSelectComId] = useState("");
  const [selectBrnId, setSelectBrnId] = useState("");

  useEffect(() => {
    setSelectOrgId(state_value?.organizationId);
    setSelectComId(state_value?.companyId);
    setSelectBrnId(state_value?.branchId);
  }, [
    userId,
    state_value?.branchId,
    state_value?.companyId,
    state_value?.organizationId,
  ]);

  //organization_data fetching
  const {
    data: organization_data,
    error: organization_error,
    isFetching: organization_fetching,
    isLoading: organization_loading,
  } = useQuery([`/api/Organization/GetByUserId?userId=${userId}`, userId], {
    cacheTime: 0,
    onSuccess: (data) => {
      if (Boolean(data.isSuccess)) {
        return setOrganization(data.data);
      } else if (!Boolean(data.isSuccess)) {
        return setSelectComId("");
      }
    },
    onError: (error) => {
      console.log(error);
    },
  });

  //company_data fetching
  const {
    data: company_data,
    error: company_error,
    isFetching: company_fetching,
    isLoading: companyLoading,
  } = useQuery(
    [
      `/api/Company/GetByUserIdAndOrgId?UserId=${userId}&OrganizationId=${selectOrgId}`,
      selectOrgId,
    ],
    {
      cacheTime: 0,
      onSuccess: (data) => {
        if (Boolean(data.isSuccess)) {
          return setCompany(data.data);
        } else if (!Boolean(data.isSuccess)) {
          setSelectComId("");
          setCompany([]);
          return;
        }
      },
    }
  );

  //branch_data fetching
  const {
    data: branch_data,
    error: branch_error,
    isFetching: branch_fetching,
    isLoading: branchLoading,
  } = useQuery(
    [
      `/api/Branch/GetByUserIdAndCompanyId?UserId=${userId}&CompanyId=${selectComId}`,
      selectComId,
    ],
    {
      cacheTime: 0,
      onSuccess: (data) => {
        if (Boolean(data.isSuccess)) {
          return setBranch(data.data);
        } else if (!Boolean(data.isSuccess)) {
          setSelectBrnId("");
          setBranch([]);
          return;
        }
      },
    }
  );

  const getStartedSubmit = (e) => {
    e.preventDefault();

    setStartedState({
      organizationId: selectOrgId,
      companyId: selectComId,
      branchId: selectBrnId,
    });
    navigate("/dashboard");
  };

  return (
    <>
      {Boolean(userId) ? (
        <div className="page-wraper">
          <div className="browse-job login-style3">
            <div
              className="bg-img-fix overflow-hidden"
              style={{ background: "#fff url(" + bg6 + ")", height: "100vh" }}
            >
              <div className="row gx-0">
                <div className="col-xl-4 col-lg-5 col-md-6 col-sm-12 vh-100 bg-white">
                  <div
                    id="mCSB_1"
                    className="mCustomScrollBox mCS-light mCSB_vertical mCSB_inside"
                    style={{ maxHeight: "653px" }}
                  >
                    <div
                      id="mCSB_1_container"
                      className="mCSB_container"
                      style={{
                        position: "relative",
                        top: "0",
                        left: "0",
                        dir: "ltr",
                      }}
                    >
                      <div className="login-form style-2">
                        <div className="card-body">
                          <div className="logo-header">
                            <img
                              src={logo}
                              alt=""
                              className="width-230 mCS_img_loaded"
                            />
                          </div>
                          <nav className="nav nav-tabs border-bottom-0">
                            <div
                              className="tab-content w-100"
                              id="nav-tabContent"
                            >
                              <div className="tab-pane active show fade">
                                <form
                                  className="dz-form py-2"
                                  // onSubmit={handleSubmit(onSubmit)}
                                  onSubmit={getStartedSubmit}
                                >
                                  <div className="d-flex justify-content-between align-items-center">
                                    <h3 className="form-title">
                                      Select your role
                                    </h3>
                                    <ClipLoader
                                      color="#36d7b7"
                                      size={20}
                                      loading={
                                        organization_loading ||
                                        companyLoading ||
                                        branchLoading
                                      }
                                    />
                                  </div>
                                  <div className="form-group mt-3">
                                    <select
                                      // {...register("organizationId")}
                                      className="form-control"
                                      id="val-skill"
                                      name="val-skill"
                                      onChange={(e) => {
                                        setSelectOrgId(e.target.value);
                                      }}
                                      required
                                      defaultValue={""}
                                    >
                                      <option value="">
                                        Select Organization
                                      </option>
                                      {organization?.map(
                                        ({
                                          organizationId,
                                          organizationName,
                                        }) => (
                                          <option
                                            value={organizationId}
                                            key={organizationId}
                                            selected={
                                              organizationId ===
                                              parseInt(
                                                state_value?.organizationId
                                              )
                                            }
                                          >
                                            {organizationName}
                                          </option>
                                        )
                                      )}
                                    </select>

                                    <p className="text-danger">
                                      {/* {errors.organizationId?.message} */}
                                    </p>
                                  </div>
                                  <div className="form-group mt-3">
                                    <select
                                      // {...register("companyId")}
                                      className="form-control"
                                      id="val-skill"
                                      name="val-skill"
                                      onChange={(e) =>
                                        setSelectComId(e.target.value)
                                      }
                                      required
                                      defaultValue={""}
                                    >
                                      <option value="">Select Company</option>
                                      {company &&
                                        company?.map(
                                          ({ companyId, companyName }) => (
                                            <option
                                              key={companyId}
                                              value={companyId}
                                              selected={
                                                companyId ===
                                                parseInt(state_value?.companyId)
                                              }
                                            >
                                              {companyName}
                                            </option>
                                          )
                                        )}
                                    </select>
                                  </div>
                                  <p className="text-danger">
                                    {/* {errors.companyId?.message} */}
                                  </p>

                                  <div className="form-group mt-3">
                                    <select
                                      // {...register("branchId")}
                                      className="form-control"
                                      id="val-skill"
                                      name="val-skill"
                                      required
                                      onChange={(e) =>
                                        setSelectBrnId(e.target.value)
                                      }
                                      defaultValue={""}
                                    >
                                      <option value="">Select Branch</option>
                                      {branch?.map(
                                        ({ branchId, branchName }) => (
                                          <option
                                            key={branchId}
                                            value={branchId}
                                            selected={
                                              branchId ===
                                              parseInt(state_value?.branchId)
                                            }
                                          >
                                            {branchName}
                                          </option>
                                        )
                                      )}
                                    </select>
                                  </div>
                                  <p className="text-danger">
                                    {/* {errors.branchId?.message} */}
                                  </p>

                                  <div className="form-group clearfix text-left mt-3">
                                    <button
                                      type="submit"
                                      className="btn btn-primary"
                                      disabled={Boolean(selectBrnId) === false}
                                    >
                                      Get start
                                    </button>
                                  </div>
                                </form>
                              </div>
                            </div>
                          </nav>
                        </div>
                        <div className="card-footer">
                          <div className=" bottom-footer clearfix m-t10 m-b20 row text-center">
                            <div className="col-lg-12 text-center">
                              <span>
                                © Copyright by
                                <a
                                  href="/"
                                  // target="_blank"
                                  // rel="noreferrer"
                                >
                                  First Trip
                                </a>
                                All rights reserved.
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Navigate to={"/auth/login"} replace={true} />
      )}
    </>
  );
};

export default GetStart;
