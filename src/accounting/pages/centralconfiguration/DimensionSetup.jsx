// --- third-party packages ---
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import {
  MdAdd,
  MdCheck,
  MdClose,
  MdDelete,
  MdModeEditOutline
} from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import PermissionWrapper from '@/common/components/AuthorizationComponents/PermissionWrapper';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const DimensionSetup = () => {
  const {
    GetCompanyDimensions,
    AddCompanyDimensions,
    UpdateCompanyDimensions,
    DeleteCompanyDimensions
  } = API;

  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { CONFIG_TITLE_TXT, DIM_TXT } = BREADCRUMB_TEXT.config;

  const flattenTree = (nodes, parentSerial = '') => {
    let result = [];

    nodes?.forEach((node, index) => {
      const serial = parentSerial
        ? `${parentSerial}.${index + 1}`
        : `${index + 1}`;

      result.push({
        ...node,
        serial,
        parentId: node?.parentId || null,
        isNew: false,
        isEditing: false
      });

      if (node.children?.length) {
        result.push(...flattenTree(node?.children, serial));
      }
    });

    return result;
  };

  const [rows, setRows] = useState([]);

  const { data, refetch } = useGET(GetCompanyDimensions);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  useEffect(() => {
    setRows(flattenTree(data?.data || []));
  }, [data]);

  const updateRow = (id, field, value) => {
    setRows((prev) =>
      prev.map((row) =>
        row?.id === id
          ? {
              ...row,
              [field]: value
            }
          : row
      )
    );
  };

  const cancelRow = (row) => {
    if (row?.isNew) {
      setRows((prev) => prev?.filter((item) => item.id !== row.id));
      return;
    }

    setRows((prev) =>
      prev.map((item) =>
        item?.id === row?.id
          ? {
              ...item,
              isEditing: false,
              name: item?.originalName,
              code: item?.originalCode
            }
          : item
      )
    );
  };

  const hasPendingOperation = useMemo(
    () => rows?.some((row) => row?.isNew || row?.isEditing),
    [rows]
  );

  const findLastDescendantIndex = (rows, serial) => {
    const parentIndex = rows?.findIndex((x) => x?.serial === serial);

    let lastIndex = parentIndex;

    for (let i = parentIndex + 1; i < rows.length; i++) {
      if (rows[i].serial.startsWith(`${serial}.`)) {
        lastIndex = i;
      } else {
        break;
      }
    }

    return lastIndex;
  };

  const getNextChildSerial = (rows, parentSerial) => {
    const children = rows?.filter((row) => {
      const parts = row?.serial?.split('.');

      return (
        row?.serial.startsWith(parentSerial + '.') &&
        parts.length === parentSerial.split('.').length + 1
      );
    });

    return `${parentSerial}.${children.length + 1}`;
  };

  const handleAdd = (parentRow = null) => {
    if (hasPendingOperation) {
      notifyError('Please save or cancel the current operation first.');
      return;
    }

    // Root node
    if (!parentRow) {
      if (rows?.some((r) => !r?.parentId)) {
        notifyError('A root dimension already exists.');
        return;
      }

      const tempRow = {
        id: `temp-${Date.now()}-${Math.random()}`,
        parentId: null,
        level: 1,
        serial: `${rows?.filter((r) => r?.sequenceNo === 1).length + 1}`,
        name: '',
        code: '',
        isNew: true
      };

      setRows((prev) => [...prev, tempRow]);

      return;
    }

    // Child node
    if (rows?.some((r) => r?.parentId === parentRow?.id)) {
      notifyError('This dimension already has a child.');
      return;
    }

    const insertIndex = findLastDescendantIndex(rows, parentRow?.serial);

    const tempRow = {
      id: `temp-${Date.now()}-${Math.random()}`,
      parentId: parentRow.id,
      level: parentRow.level + 1,
      serial: getNextChildSerial(rows, parentRow.serial),
      name: '',
      code: '',
      isNew: true
    };

    const newRows = [...rows];

    newRows.splice(insertIndex + 1, 0, tempRow);

    setRows(newRows);
  };

  const { mutate: updateDimension, isLoading: updateInProgress } = usePut(
    UpdateCompanyDimensions,
    onSuccess
  );

  const handleEdit = (item) => {
    if (hasPendingOperation) {
      notifyError('Please save or cancel the current operation first.');
      return;
    }

    setRows((prev) =>
      prev.map((row) =>
        row.id === item.id
          ? {
              ...row,
              isEditing: true,
              originalName: row?.name,
              originalCode: row?.code
            }
          : row
      )
    );
  };

  const { mutate: deleteDimension } = useDelete(
    DeleteCompanyDimensions,
    onSuccess
  );

  const handleDelete = (row) => {
    if (hasPendingOperation) {
      notifyError('Please save or cancel the current operation first.');
      return;
    }

    const hasChild = rows.some((item) => item.parentId === row.id);

    if (hasChild) {
      notifyError('Delete child dimensions first!');
      return;
    }

    deleteConfirmation().then((result) => {
      if (result.isConfirmed) {
        deleteDimension(row?.id);
        // setRows((prev) => prev.filter((item) => item.id !== row.id));
      }
    });
  };

  const { mutate: addDimension, isLoading: addInProgress } = usePost(
    AddCompanyDimensions,
    onSuccess
  );

  const saveRow = (row) => {
    const payload = {
      name: row?.name,
      code: row?.code,
      parentId: row?.parentId
    };

    // console.log('Saving row:', payload);

    if (row?.isNew) {
      addDimension(payload);
    } else {
      updateDimension({ id: row.id, ...payload });
    }
  };

  const actionIcons = [
    {
      icon: <MdAdd size={20} />,
      handler: handleAdd,
      bgColor: 'success',
      disableHandler: (row) =>
        hasPendingOperation || rows?.some((r) => r?.parentId === row?.id),
      componentCode: AccountingComponentCode.Add
    },
    {
      icon: <MdModeEditOutline size={16} />,
      handler: handleEdit,
      bgColor: 'warning',
      disableHandler: () => hasPendingOperation,
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete size={16} />,
      handler: handleDelete,
      bgColor: 'danger',
      disableHandler: () => hasPendingOperation,
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const formActionIcons = [
    {
      icon: <MdCheck size={16} />,
      handler: saveRow,
      bgColor: 'success',
      // The row-level save had no disableHandler, so the tick stayed clickable
      // while its own request was still in flight.
      disableHandler: () => addInProgress || updateInProgress
    },
    {
      icon: <MdClose size={16} />,
      handler: cancelRow,
      bgColor: 'danger'
    }
  ];

  return (
    <>
      <AccPageTitle activeMenu={DIM_TXT} motherMenu={CONFIG_TITLE_TXT} />

      <div className="card p-3">
        {hasViewPermission ? (
          <>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <p>Dimension Types (use + on a row to add a child dimension)</p>
              <button
                type="button"
                onClick={() => handleAdd(null)}
                disabled={!hasAddPermission || rows?.some((r) => !r?.parentId)}
                className="btn btn-success btn-sm">
                + Root
              </button>
            </div>

            <table className="table table-responsive table-borderless">
              <thead className="text-center thead-primary">
                <tr>
                  <th style={{ width: '5%' }}>SL</th>
                  <th style={{ width: '50%' }}>Dimension Name</th>
                  <th style={{ width: '30%' }}>Code</th>
                  <th style={{ width: '15%' }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row, index) => (
                  <tr key={row?.id}>
                    <td>{row?.serial}</td>

                    <td>
                      <div
                        style={{
                          marginLeft: `${(row?.sequenceNo - 1) * 24}px`
                        }}>
                        {row?.isNew || row?.isEditing ? (
                          <input
                            type="text"
                            className="form-control"
                            placeholder={`Enter dimension under ${row?.parentId ? rows.find((r) => r.id === row.parentId)?.name : 'root'}`}
                            value={row?.name}
                            onChange={(e) =>
                              updateRow(row?.id, 'name', e.target.value)
                            }
                          />
                        ) : (
                          row?.name
                        )}
                      </div>
                    </td>

                    <td>
                      {row?.isNew || row?.isEditing ? (
                        <input
                          type="text"
                          className="form-control"
                          placeholder={`Enter code under ${row?.parentId ? rows.find((r) => r.id === row.parentId)?.name : 'root'}`}
                          value={row?.code}
                          onChange={(e) =>
                            updateRow(row?.id, 'code', e.target.value)
                          }
                        />
                      ) : (
                        row?.code
                      )}
                    </td>

                    <td className="text-center">
                      {row?.isNew || row?.isEditing ? (
                        <>
                          {formActionIcons?.map((action, idx) => (
                            <PermissionWrapper
                              componentCode={action?.componentCode}
                              key={idx}>
                              <button
                                onClick={() => {
                                  action?.handler(row);
                                }}
                                type="button"
                                className={`btn btn-xs sharp me-1 btn-outline-${action?.bgColor} p-0`}
                                disabled={
                                  action?.disableHandler &&
                                  action?.disableHandler(row)
                                }>
                                {typeof action?.icon === 'function'
                                  ? action.icon(row)
                                  : action?.icon}
                              </button>
                            </PermissionWrapper>
                          ))}
                        </>
                      ) : (
                        <>
                          {actionIcons?.map((action, idx) => (
                            <PermissionWrapper
                              componentCode={action?.componentCode}
                              key={idx}>
                              <button
                                onClick={() => {
                                  action?.handler(row);
                                }}
                                type="button"
                                className={`btn btn-xs sharp me-1 btn-outline-${action?.bgColor} p-0`}
                                disabled={
                                  action?.disableHandler &&
                                  action?.disableHandler(row)
                                }>
                                {typeof action?.icon === 'function'
                                  ? action.icon(row)
                                  : action?.icon}
                              </button>
                            </PermissionWrapper>
                          ))}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <UnauthorizedError />
        )}
      </div>
    </>
  );
};

export default DimensionSetup;
