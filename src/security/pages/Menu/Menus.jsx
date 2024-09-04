import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { toast } from 'react-toastify';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInput from '../../../common/components/CustomInputComponents/ReactSelectInput';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import ReactTreeView from '../../../flight/components/SharedLayouts/ReactTreeView/ReactTreeView';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import MenuActionModal from './MenuActionModal';

const convertToTreeNode = (data = [], parentKey = 0) => {
  return data?.map((item) => {
    const key = `${parentKey}-${item.id}`;
    const node = {
      key,
      title: item.name,
      isLeaf: item?.isLeaf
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
  const [moduleId, setModuleId] = useState('');
  const [subModuleId, setSubModuleId] = useState('');
  const [menuActionType, setMenuActionType] = useState({});

  //getting modules
  const { data: { data: modules = [] } = {}, isLoading: moduleLoading } =
    useQuery(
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
        onError: (response) => {
          notifyError(response.data.message);
        }
      }
    );

  //getting Services
  const { data: { data: submodules = [] } = {}, isLoading: submoduleLoading } =
    useQuery(
      [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],

      {
        enabled: !!moduleId,
        onError: (response) => {
          notifyError(response.data.message);
        }
      }
    );

  // service wise menu
  const { data: { data: menuData = [] } = {}, refetch: menuDataRefetch } =
    useQuery([`/api/Menu/GetAll?SubmoduleId=${subModuleId}`], {
      enabled: !!subModuleId
    });

  const treeData = convertToTreeNode(menuData);

  const contextActions = [
    {
      title: 'Add',
      hideCheck: (node) => !!node?.isLeaf,
      action: (node) => {
        node['action'] = 'add';
        setMenuActionType(node);
      },
      permissionCode: AdminComponentCode.Add
    },
    {
      title: 'Edit',
      hideCheck: (node) => node?.key === '0',
      action: (node) => {
        node['action'] = 'edit';
        setMenuActionType(node);
      },
      permissionCode: AdminComponentCode.Update
    },
    {
      title: 'Delete',
      hideCheck: (node) => !!node?.children?.length,
      action: (node) => {
        node['action'] = 'delete';
        setMenuActionType(node);
      },
      permissionCode: AdminComponentCode.Delete
    }
  ];

  const clearMenuIds = () => {
    menuDataRefetch();
    setMenuActionType({});
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Menu"
        motherMenu="Configuration"
        pageContent="Menu"
      />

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
                      htmlFor="input-moduleId">
                      Module Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <ReactSelectInput
                        id="moduleId"
                        options={modules}
                        isLoading={moduleLoading}
                        value={moduleId}
                        onChange={(value) => {
                          setModuleId(value);
                          setSubModuleId('');
                        }}
                      />
                    </div>
                  </div>
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="input-subModuleId">
                      Submodule Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <ReactSelectInput
                        id="subModuleId"
                        options={submodules}
                        readOnly={!moduleId}
                        isLoading={moduleId && submoduleLoading}
                        value={subModuleId}
                        onChange={(value) => {
                          setSubModuleId(value);
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {!!subModuleId && (
          <PermissionWrapper componentCode={AdminComponentCode.View}>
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
          </PermissionWrapper>
        )}
      </div>

      {!!menuActionType?.action && (
        <MenuActionModal
          subModuleId={subModuleId}
          menuAction={menuActionType}
          handleClose={clearMenuIds}
        />
      )}
    </Fragment>
  );
};

export default Menus;
