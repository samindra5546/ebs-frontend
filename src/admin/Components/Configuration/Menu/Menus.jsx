import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useState } from "react";
import { toast } from "react-toastify";
import PageTitle from "../../SharedLayouts/PageTitle";
import ReactTreeView from "../../SharedLayouts/ReactTreeView/ReactTreeView";
import MenuActionModal from "./MenuActionModal";

const Menus = () => {
  const [moduleId, setModuleId] = useState("");
  const [serviceId, setServiceId] = useState("");

  const [menuActionId, setMenuActionId] = useState({
    type: "",
    id: "",
  });

  //getting modules
  const { data: { data: modules = [] } = {} } = useQuery(
    [`/api/Module/DropdownForModules`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {
        if (res.isSuccess) {
          // setAllModules(res);
        } else {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        // console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  //getting Services
  const { data: { data: services = [] } = {} } = useQuery(
    [`/api/Service/ServiceDrodownByModuleId?ModuleId=${moduleId}`, moduleId],

    {
      enabled: !!moduleId,
      onSuccess: (res = []) => {
        if (res.isSuccess) {
          //
        } else {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        // console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  // service wise menu
  const { data: { data: menuData = [] } = {} } = useQuery(
    [`/api/Menu/GetUserWiseMenu?serviceId=${serviceId}`],
    {
      enabled: !!serviceId,
    }
  );

  const contextActions = [
    {
      title: "Add",
      action: (id) => setMenuActionId({ type: "add", id }),
    },
    {
      title: "Edit",
      action: (id) => setMenuActionId({ type: "edit", id }),
    },
    {
      title: "Delete",
      action: (id) => setMenuActionId({ type: "delete", id }),
    },
  ];

  const clearMenuIds = () => {
    setMenuActionId({ type: "", id: "" });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Menu" motherMenu="Security" pageContent="Menu" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Menu</h4>
            </div>
            <div className="card-body px-4">
              <div className="row">
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-moduleId"
                    >
                      Module Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <select
                        className="form-select"
                        id="val-moduleId"
                        name="val-moduleId"
                        onChange={(e) => {
                          setModuleId(e.target.value);
                          setServiceId("");
                        }}
                        value={moduleId}
                      >
                        <option value={""} hidden>
                          Please select module
                        </option>
                        {modules?.map(({ name, id }) => (
                          <option value={id} key={id}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-serviceId"
                    >
                      Service Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <select
                        className=" form-select"
                        id="val-serviceId"
                        name="val-serviceId"
                        onChange={(e) => setServiceId(e.target.value)}
                        value={serviceId}
                        disabled={!moduleId}
                      >
                        <option value={""} hidden>
                          Please select service
                        </option>
                        {services?.map(({ name, id }) => (
                          <option value={id} key={id}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {!!menuData?.length && (
          <div className="col-lg-12">
            <div className="row">
              <div className="col-xl-12">
                <div className="card">
                  <div className="card-header">
                    <h4 className="card-title">Menu Tree View</h4>
                  </div>
                  <div className="card-body p-4">
                    <ReactTreeView
                      data={menuData}
                      contextActions={contextActions}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      {!!menuActionId?.id && (
        <MenuActionModal
          action={menuActionId?.type}
          menuId={menuActionId?.id}
          handleClose={clearMenuIds}
        />
      )}
    </Fragment>
  );
};

export default Menus;
