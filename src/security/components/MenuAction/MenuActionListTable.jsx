// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from 'react-bootstrap';
import { MdAdd, MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- other modules ---
import CommonTable from '@accounting/components/common/CommonTable';
import { deleteConfirmation } from '@accounting/utils/confirmations';

// --- local ---
import useSecurityDelete from '../../hooks/useSecurityDelete';
import MenuActionAddUpdateModal from './MenuActionAddUpdateModal';
import RouteSummary from './RouteSummary';

const headings = [
  { label: 'Menu Action Name', key: 'name', style: { width: '12rem' } },
  {
    label: 'Component Code',
    key: 'componentCode',
    style: { width: '9rem' },
    render: (value) => value || '-'
  },
  {
    label: 'API Routes',
    key: 'apiRoute',
    // Body cells are pinned to one line app-wide; the chips need to wrap.
    style: { whiteSpace: 'normal' },
    render: (value) => <RouteSummary apiRoute={value} />
  }
];

const MenuActionListTable = ({ menu = {} }) => {
  const [menuActionIdForModal, setMenuActionIdForModal] = useState(null);

  const {
    data: { data: menuActionData } = {},
    isLoading: menuActionListLoading,
    refetch: refetchMenuActionList
  } = useQuery([`/api/MenuAction/GetMenuActionList/${menu?.id}`], {
    enabled: !!menu?.id
  });

  const menuActionList = Array.isArray(menuActionData) ? menuActionData : [];

  const { mutate: deleteMenuMutation, isLoading: deleteMenuLoading } =
    useSecurityDelete({
      endpoint: '/api/MenuAction/Delete',
      onSuccess: () => {
        refetchMenuActionList();
      }
    });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation({
        text: "Warning! Deleting this permission will permanently remove it from all assigned roles and associated menus. You won't be able to revert this action. Proceed?"
      }).then((result) => {
        if (result.isConfirmed) {
          deleteMenuMutation(id);
        }
      });
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: (row) => setMenuActionIdForModal(row?.id),
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      disableHandler: () => deleteMenuLoading
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: (row) => deleteHandler(row?.id),
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      disableHandler: () => deleteMenuLoading
    }
  ];

  // Every action except the one being edited (all of them when adding).
  const otherActions = useMemo(
    () =>
      menuActionList.filter((action) => action?.id !== menuActionIdForModal),
    [menuActionList, menuActionIdForModal]
  );

  return (
    <div className="menu-action-list-container">
      <div className="d-flex justify-content-end mb-2">
        <Button
          variant="success"
          className="d-inline-flex align-items-center gap-1"
          data-testid="menu-action-add"
          onClick={() => setMenuActionIdForModal(0)}>
          <MdAdd size={18} aria-hidden="true" />
          Add Action
        </Button>
      </div>

      <CommonTable
        headings={headings}
        data={menuActionList}
        isLoading={menuActionListLoading}
        actionIcons={actionIcons}
        page={1}
        size={menuActionList.length || 1}
        disablePagination
        hasScrollAnimation={false}
        testId={`menu-action-table-${menu?.id}`}
      />

      {menuActionIdForModal !== null && (
        <MenuActionAddUpdateModal
          show={true}
          menuActionId={menuActionIdForModal}
          menuId={menu?.id}
          otherActions={otherActions}
          handleClose={() => setMenuActionIdForModal(null)}
          refetch={refetchMenuActionList}
        />
      )}
    </div>
  );
};

export default MenuActionListTable;
