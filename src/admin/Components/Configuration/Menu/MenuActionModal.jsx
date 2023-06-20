import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import React, { useMemo } from "react";
import { Modal } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

//Menu create schema
const menu_schema = yup
  .object({
    name: yup.string().required("Menu name is required"),
    menuOrder: yup.string().required("Menu Order is required"),
    action: yup.string().required("Menu Action Path is required"),
  })
  .required();

const menuFields = [
  {
    title: "Menu Name",
    name: "name",
  },
  {
    title: "Menu Order",
    name: "menuOrder",
    type: "number",
  },
  {
    title: "Menu Action Path",
    name: "action",
  },
];

const MenuActionModal = ({
  menuAction = {},
  handleClose = () => null,
  serviceId = null,
}) => {
  // Menu submit form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(menu_schema),
  });

  const nodeHistory = menuAction?.key?.split("-");
  const nodeId = nodeHistory[nodeHistory.length - 1];

  // add menu mutation
  const { mutate: addMenuMutation, isLoading: addMenuLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Menu/Add", payload),
    {
      onSuccess: ({ data }) => {
        notifySuccess(data?.message);
        handleClose();
      },
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      },
    }
  );

  const handleFormSubmit = (data) => {
    data["serviceId"] = serviceId;
    if (!!nodeId) {
      data["parentId"] = nodeId;
    }

    switch (menuAction?.action) {
      case "add":
        addMenuMutation(data);
        break;

      default:
        break;
    }
  };

  const renderForm = useMemo(() => {
    return (
      <div>
        {menuFields?.map((menu, index) => {
          return (
            <div className="form-group mb-3 row" key={index}>
              <label
                className="col-lg-4 col-form-label"
                htmlFor={`val-${menu?.name}`}
              >
                {menu?.title}
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-8">
                <input
                  type={menu?.type || "text"}
                  className="form-control"
                  id={`val-${menu?.name}`}
                  placeholder={`Enter ${menu?.title}`}
                  {...register(menu?.name)}
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors[menu.name]?.message}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <div className="form-group mb-3 row align-items-center">
          <label className="col-lg-4 col-form-label" htmlFor="val-isLeaf">
            Leaf Status
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <div className="form-check">
              <input
                id="val-isLeaf"
                className="form-check-input"
                type="checkbox"
                defaultChecked={true}
                {...register("isLeaf")}
              />
              <label htmlFor="isLeaf" className="form-check-label">
                Is Leaf
              </label>
            </div>
            {errors && (
              <p className="text-danger m-0">{errors.isActive?.message}</p>
            )}
          </div>
        </div>
      </div>
    );
  });

  const renderModalBody = useMemo(() => {
    switch (menuAction?.action) {
      case "add":
        return (
          <form
            className="form-valide"
            onSubmit={handleSubmit(handleFormSubmit)}
          >
            <div className="row">
              <div className="col-xl-12">
                {renderForm}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-8 ms-auto d-flex gap-1">
                    <button type="submit" className="btn btn-primary">
                      {addMenuLoading ? "Adding Menu..." : "Add Menu"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        reset();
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
        );

      case "edit":
        return (
          <form
            className="form-valide"
            onSubmit={handleSubmit(handleFormSubmit)}
          >
            <div className="row">
              <div className="col-xl-12">
                {renderForm}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-8 ms-auto d-flex gap-1">
                    <button type="submit" className="btn btn-primary">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        reset();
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
        );

      case "delete":
        return (
          <div>
            <p>
              Are you sure you want to delete this menu? This menuAction?.action
              cannot be undone.
            </p>
            <div className="d-flex gap-2 justify-content-end">
              <button className="btn btn-primary">Delete</button>
              <button onClick={handleClose} className="btn btn-danger">
                Cancel
              </button>
            </div>
          </div>
        );

      default:
        return "";
    }
  });

  return (
    <Modal
      show={!!menuAction?.key}
      aria-labelledby="contained-modal-title-vcenter"
      centered
      onHide={handleClose}
    >
      <Modal.Header closeButton>
        <Modal.Title
          id="contained-modal-title-vcenter"
          className="text-capitalize"
        >
          {menuAction?.action} Menu
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{renderModalBody}</Modal.Body>
    </Modal>
  );
};

export default MenuActionModal;
