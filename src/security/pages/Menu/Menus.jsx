// --- third-party packages ---
import React, { Fragment, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import {
  MdAdd,
  MdDelete,
  MdDescription,
  MdFolderOpen,
  MdModeEditOutline
} from 'react-icons/md';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import ModuleSubmoduleFields from '../../components/common/ModuleSubmoduleFields';
import useSecurityDelete from '../../hooks/useSecurityDelete';
import MenuActionModal from './MenuActionModal';
import treeStyles from '../../components/common/treeTable.module.css';

const nodeIcon = (menu) =>
  menu?.isLeaf ? (
    <MdDescription className="me-1 text-muted" aria-label="Page" />
  ) : (
    <MdFolderOpen className="me-1 text-muted" aria-label="Group" />
  );

const hasFieldAnywhere = (nodes, key) =>
  (nodes ?? []).some(
    (node) =>
      (node?.[key] !== undefined && node?.[key] !== null) ||
      hasFieldAnywhere(node?.children, key)
  );

const Menus = () => {
  // { mode: 'add' | 'edit', node } - node is the clicked row, null = top level.
  const [menuDialog, setMenuDialog] = useState(null);

  const queryClient = useQueryClient();
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { control, setValue } = useForm({
    defaultValues: { moduleId: '', subModuleId: '' }
  });
  const subModuleId = useWatch({ control, name: 'subModuleId' });

  const {
    data: { data: menuData = [] } = {},
    isLoading: menuLoading,
    refetch: menuDataRefetch
  } = useQuery([`/api/Menu/GetAll?SubmoduleId=${subModuleId}`], {
    enabled: !!subModuleId && hasViewPermission
  });

  const menuTree = useMemo(
    () => (Array.isArray(menuData) ? menuData : []),
    [menuData]
  );

  // Add / edit / delete all change the sidebar too, so its menu is refreshed
  // alongside this tree.
  const handleMenuChanged = () => {
    queryClient.refetchQueries([
      `/api/Menu/GetUserWiseMenu?subModuleId=${subModuleId}`
    ]);
    menuDataRefetch();
  };

  const { mutate: deleteMenuMutation, isLoading: deleteMenuLoading } =
    useSecurityDelete({
      endpoint: '/api/Menu/Delete',
      onSuccess: handleMenuChanged
    });

  const handleDelete = (menu) => {
    if (!menu?.id) return;
    deleteConfirmation({
      text: `Delete the menu "${menu?.name}"? This action cannot be undone!`
    }).then(({ isConfirmed }) => {
      if (isConfirmed) deleteMenuMutation(menu.id);
    });
  };

  // Route and order are shown only when the tree endpoint sends them.
  const columns = useMemo(
    () =>
      [
        {
          header: 'Menu Name',
          accessorKey: 'name',
          size: 320,
          enableSorting: false,
          // DataTable draws this column itself: a chevron on rows with
          // children, `leafIcon` on the rest (pages and empty groups).
          meta: { leafIcon: nodeIcon }
        },
        {
          header: 'Type',
          accessorKey: 'isLeaf',
          size: 110,
          enableSorting: false,
          enableColumnFilter: false,
          cell: (info) => (info.getValue() ? 'Page' : 'Group')
        },
        {
          // Direct children only; a page has none by definition.
          header: 'Children',
          id: 'childCount',
          accessorFn: (menu) => menu?.children?.length ?? 0,
          size: 100,
          enableSorting: false,
          enableColumnFilter: false,
          meta: { align: 'center' },
          cell: (info) => (info.row.original?.isLeaf ? '-' : info.getValue())
        },
        hasFieldAnywhere(menuTree, 'frontendRoute') && {
          header: 'Frontend Route',
          accessorKey: 'frontendRoute',
          size: 240,
          enableSorting: false,
          cell: (info) => info.getValue() || '-'
        },
        hasFieldAnywhere(menuTree, 'menuOrder') && {
          header: 'Order',
          accessorKey: 'menuOrder',
          // The only sortable column - siblings sort among themselves, and
          // the first click is ascending (TanStack defaults numbers to desc).
          sortDescFirst: false,
          size: 90,
          meta: { align: 'right' },
          cell: (info) => info.getValue() ?? '-'
        }
      ].filter(Boolean),
    [menuTree]
  );

  const actionIcons = [
    {
      icon: <MdAdd color="white" size={16} />,
      handler: (menu) => setMenuDialog({ mode: 'add', node: menu }),
      bgColor: 'btn-success',
      tooltip: 'Add sub-menu',
      isShow: ({ original }) => hasAddPermission && !original?.isLeaf
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: (menu) => setMenuDialog({ mode: 'edit', node: menu }),
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      isShow: () => hasUpdatePermission
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      // A menu with children has to be emptied first.
      isShow: ({ original }) =>
        hasDeletePermission && !original?.children?.length,
      disableHandler: () => deleteMenuLoading
    }
  ];

  return (
    <Fragment>
      <AccPageTitle activeMenu="Menu" motherMenu="Configuration" />

      <div className="card">
        <CommonCardHeader title="Menu" disabledAdd disabledFilter />
        <div className="card-body">
          <div className="row">
            <ModuleSubmoduleFields control={control} setValue={setValue} />
          </div>
        </div>
      </div>

      {!!subModuleId && (
        <div className="card">
          <CommonCardHeader
            title="Menu Tree"
            handleAdd={() => setMenuDialog({ mode: 'add', node: null })}
            disabledAdd={!hasAddPermission}
            disabledFilter
          />
          <div className="card-body">
            {hasViewPermission ? (
              <div className={treeStyles.treeTable}>
                <DataTable
                  columns={columns}
                  data={menuTree}
                  isTree
                  childKey="children"
                  renderFirstColumHeaderName
                  isExpanded
                  isLoading={menuLoading}
                  canPaginate={false}
                  showColFilter={false}
                  actionIcons={actionIcons}
                  testId="menu-tree"
                />
              </div>
            ) : (
              <UnauthorizedError />
            )}
          </div>
        </div>
      )}

      {!!menuDialog && (
        <MenuActionModal
          mode={menuDialog.mode}
          node={menuDialog.node}
          subModuleId={subModuleId}
          onSaved={handleMenuChanged}
          handleClose={() => setMenuDialog(null)}
        />
      )}
    </Fragment>
  );
};

export default Menus;
