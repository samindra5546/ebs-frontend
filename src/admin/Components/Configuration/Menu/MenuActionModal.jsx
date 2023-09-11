import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useMemo } from "react";
import { Modal } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import mutationToaster from "../../../../utils/mutationToaster";
import { notifySuccess } from "../../SharedLayouts/Toaster";

//Menu create schema
const menu_schema = yup
  .object({
    name: yup.string().trim().required("Menu name is required"),
    menuOrder: yup.string().trim().required("Menu Order is required"),
    action: yup.string().trim().required("Menu Action Path is required"),
  })
  .required();

const menuFields = [
  {
    title: "Menu Name",
    name: "name",
  },
  {
    title: "Menu Action Path",
    name: "action",
  },
  {
    title: "Menu Order",
    name: "menuOrder",
    type: "number",
  },
];

const MenuActionModal = ({
  menuAction = {},
  handleClose = () => null,
  serviceId = null,
}) => {
  const queryClient = useQueryClient();
  const nodeHistory = menuAction?.key?.split("-");
  const nodeId = nodeHistory[nodeHistory.length - 1];

  // Menu submit form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(menu_schema),
    defaultValues: {
      isLeaf: true,
    },
  });

  // get menu query
  const { data: editMenuNode } = useQuery([`/api/Menu/Get/${nodeId}`], {
    cacheTime: 0,
    enabled: menuAction?.action === "edit",
    onSuccess: (data) => {
      reset(data?.data);
    },
  });

  // add menu mutation
  const { mutate: addMenuMutation, isLoading: addMenuLoading } = useMutation(
    (payload) =>
      mutationToaster(globalAxiosInstance.post("/api/Menu/Add", payload)),
    {
      onSuccess: () => {
        queryClient.refetchQueries([
          `/api/Menu/GetUserWiseMenu?serviceId=${serviceId}`,
        ]);
        handleClose();
      },
    },
  );

  // update menu mutation
  const { mutate: updateMenuMutation, isLoading: updateMenuLoading } =
    useMutation(
      (payload) =>
        mutationToaster(globalAxiosInstance.put("/api/Menu/Update", payload)),
      {
        onSuccess: () => {
          queryClient.refetchQueries([
            `/api/Menu/GetUserWiseMenu?serviceId=${serviceId}`,
          ]);
          handleClose();
        },
      },
    );

  // menu delete mutation
  const { mutate: deleteMenuMutation, isLoading: deleteMenuLoading } =
    useMutation(
      () => globalAxiosInstance.delete(`/api/Menu/Delete/${nodeId}`),
      {
        onSuccess: ({ data }) => {
          notifySuccess(data?.message);
          queryClient.refetchQueries([
            `/api/Menu/GetUserWiseMenu?serviceId=${serviceId}`,
          ]);
          handleClose();
        },
        onError: handleOnErrorValidationMessage,
      },
    );

  const handleFormSubmit = (data) => {
    data["serviceId"] = serviceId;

    switch (menuAction?.action) {
      case "add":
        if (!!nodeId) {
          data["parentId"] = nodeId === "0" ? null : nodeId;
        }
        addMenuMutation(data);
        break;

      case "edit":
        updateMenuMutation({
          ...editMenuNode,
          ...data,
        });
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
                className="col-lg-5 col-form-label"
                htmlFor={`val-${menu?.name}`}
              >
                {menu?.title}
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-7">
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
        {!Boolean(editMenuNode?.data?.id && menuAction?.children?.length) && (
          <div className="form-group mb-3 row align-items-center">
            <label className="col-lg-5 col-form-label" htmlFor="val-isLeaf">
              Leaf Status
              <span className="text-danger">&nbsp;*</span>
            </label>
            <div className="col-lg-7">
              <div className="form-check form-switch">
                <input
                  id="val-isLeaf"
                  className="form-check-input"
                  role="switch"
                  type="checkbox"
                  {...register("isLeaf")}
                />
                <label htmlFor="isLeaf" className="form-check-label">
                  Is Leaf
                </label>
              </div>
            </div>
          </div>
        )}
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
                  <div className="col-lg-7 ms-auto d-flex gap-1">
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
                      {updateMenuLoading ? "Editing Menu..." : "Edit Menu"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        reset(editMenuNode?.data);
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
            <p className="mb-0">
              Are you sure you want to delete{" "}
              <strong>{menuAction?.title} ?</strong>
            </p>
            <p className="text-danger fw-bold fs-5">
              This action cannot be undone!
            </p>
            <div className="d-flex gap-2 justify-content-end">
              <button className="btn btn-primary" onClick={deleteMenuMutation}>
                {deleteMenuLoading ? "Deleting Menu..." : "Delete Menu"}
              </button>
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
