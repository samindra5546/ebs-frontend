import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useState } from "react";
import { toast } from "react-toastify";
import PageTitle from "../../SharedLayouts/PageTitle";
import ReactTreeView from "../../SharedLayouts/ReactTreeView/ReactTreeView";
import { notifyError } from "../../SharedLayouts/Toaster";
import MenuActionModal from "./MenuActionModal";

const convertToTreeNode = (data = [], parentKey = 0) => {
  return data?.map((item) => {
    const key = `${parentKey}-${item.id}`;
    const node = {
      key,
      title: item.name,
      isLeaf: item?.isLeaf,
    };

    if (!item?.isLeaf) {
      node.children = convertToTreeNode(item.children, key);
      node.icon = <i className="fa-solid fa-folder-tree"></i>;
    } else {
      node.icon = <i className="fa-solid fa-arrow-right"></i>;
    }
    return node;
  });
};

const Menus = () => {
  const [moduleId, setModuleId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [treeData, setTreeData] = useState([]);
  const [menuActionType, setMenuActionType] = useState({});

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
      onError: ({ response }) => {
        notifyError(response.data.message);
      },
    }
  );

  //getting Services
  const { data: { data: services = [] } = {} } = useQuery(
    [`/api/Service/DropdownForServicesByModuleId/${moduleId}`, moduleId],

    {
      enabled: !!moduleId,
      onError: ({ response }) => {
        notifyError(response.data.message);
      },
    }
  );

  // service wise menu
  const { refetch: menuDataRefetch } = useQuery(
    [`/api/Menu/GetAll?serviceId=${serviceId}`],
    {
      enabled: !!serviceId,
      onSuccess: ({ data = [] }) => {
        if (data?.length > 0) {
          const rootNode = [
            {
              key: "0",
              title: "Root",
              isLeaf: false,
              expanded: true,
              children: convertToTreeNode(data),
              icon: <i className="fa-solid fa-folder-tree"></i>,
            },
          ];
          setTreeData(rootNode);
        }
      },
    }
  );

  const contextActions = [
    {
      title: "Add",
      hideCheck: (node) => !!node?.isLeaf,
      action: (node) => {
        node["action"] = "add";
        setMenuActionType(node);
      },
    },
    {
      title: "Edit",
      hideCheck: (node) => node?.key === "0",
      action: (node) => {
        node["action"] = "edit";
        setMenuActionType(node);
      },
    },
    {
      title: "Delete",
      hideCheck: (node) => !!node?.children?.length,
      action: (node) => {
        node["action"] = "delete";
        setMenuActionType(node);
      },
    },
  ];

  const clearMenuIds = () => {
    menuDataRefetch();
    setMenuActionType({});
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

        {!!treeData?.length && (
          <div className="col-lg-12">
            <div className="row">
              <div className="col-xl-12">
                <div className="card">
                  <div className="card-header">
                    <h4 className="card-title">Menu Tree View</h4>
                  </div>
                  <div className="card-body p-4">
                    <ReactTreeView
                      treeData={treeData}
                      contextActions={contextActions}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {!!menuActionType?.action && (
        <MenuActionModal
          serviceId={serviceId}
          menuAction={menuActionType}
          handleClose={clearMenuIds}
        />
      )}
    </Fragment>
  );
};

export default Menus;
