import { yupResolver } from "@hookform/resolvers/yup";
import React, { useMemo } from "react";
import { Modal } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";

//Menu create schema
const menu_schema = yup
  .object({
    name: yup.string().required("Menu name is required"),
    menuOrder: yup.string().required("Menu Order is required"),
    actionPath: yup.string().required("Menu Action Path is required"),
  })
  .required();

const menu_fields = [
  {
    title: "Menu Name",
    name: "name",
  },
  {
    title: "Menu Order",
    name: "menuOrder",
  },
  {
    title: "Menu Action Path",
    name: "actionPath",
  },
];

const MenuActionModal = ({
  action = "",
  menuId = null,
  handleClose = () => null,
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

  const handleFormSubmit = (data) => {
    console.log(data);
  };

  const renderForm = useMemo(() => {
    return (
      <div>
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-airlineName">
            Menu name
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-8">
            <input
              type="text"
              className="form-control"
              id="val-airlineName"
              name="val-airlineName"
              placeholder="Enter Menu name"
              {...register("name")}
            />
            {errors && (
              <p className="text-danger m-0">{errors.name?.message}</p>
            )}
          </div>
        </div>
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-airlineCode">
            Menu Order
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-8">
            <input
              type="text"
              className="form-control"
              id="val-airlineCode"
              name="val-airlineCode"
              placeholder="Enter Menu Order"
              {...register("menuOrder")}
            />
            {errors && (
              <p className="text-danger m-0">{errors.menuOrder?.message}</p>
            )}
          </div>
        </div>
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-actionPath">
            Menu Action
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-8">
            <input
              type="text"
              className="form-control"
              id="val-actionPath"
              name="val-actionPath"
              placeholder="Enter Menu Action Path"
              {...register("actionPath")}
            />
            {errors && (
              <p className="text-danger m-0">{errors.actionPath?.message}</p>
            )}
          </div>
        </div>
      </div>
    );
  });

  const renderModalBody = useMemo(() => {
    switch (action) {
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
                      Add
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
              Are you sure you want to delete this menu? This action cannot be
              undone.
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
      show={!!menuId && !!action}
      aria-labelledby="contained-modal-title-vcenter"
      centered
      onHide={handleClose}
    >
      <Modal.Header closeButton>
        <Modal.Title
          id="contained-modal-title-vcenter"
          className="text-capitalize"
        >
          {action} Menu
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{renderModalBody}</Modal.Body>
    </Modal>
  );
};

export default MenuActionModal;
