import React, { Fragment, useEffect, useMemo, useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { Row, Col, Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import {
  MdAdd,
  MdCheck,
  MdClose,
  MdDelete,
  MdModeEditOutline
} from 'react-icons/md';
import { notifyError } from '../../utils/customToast';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';

const DimensionSetup = () => {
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

  useEffect(() => {
    setRows(flattenTree(sampleAPIResponse?.data || []));
  }, [sampleAPIResponse]);

  const updateRow = (id, field, value) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id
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
    () => rows.some((row) => row?.isNew || row?.isEditing),
    [rows]
  );

  const findLastDescendantIndex = (rows, serial) => {
    const parentIndex = rows.findIndex((x) => x?.serial === serial);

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
    const children = rows.filter((row) => {
      const parts = row.serial.split('.');

      return (
        row.serial.startsWith(parentSerial + '.') &&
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
      const tempRow = {
        id: crypto.randomUUID(),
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
    const insertIndex = findLastDescendantIndex(rows, parentRow.serial);

    const tempRow = {
      id: crypto.randomUUID(),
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
        // API call to delete the row
        // after delete get the latest data
        setRows((prev) => prev.filter((item) => item.id !== row.id));
      }
    });
  };

  const saveRow = (row) => {
    const payload = {
      name: row?.name,
      code: row?.code,
      parentId: row?.parentId
    };
    // after delete get the latest data
    console.log('Saving row:', payload);
  };

  const actionIcons = [
    {
      icon: <MdAdd size={20} />,
      handler: handleAdd,
      bgColor: 'success',
      disableHandler: () => hasPendingOperation
    },
    {
      icon: <MdModeEditOutline size={16} />,
      handler: handleEdit,
      bgColor: 'warning',
      disableHandler: () => hasPendingOperation
    },
    {
      icon: <MdDelete size={16} />,
      handler: handleDelete,
      bgColor: 'danger',
      disableHandler: () => hasPendingOperation
    }
  ];

  const formActionIcons = [
    {
      icon: <MdCheck size={16} />,
      handler: saveRow,
      bgColor: 'success'
    },
    {
      icon: <MdClose size={16} />,
      handler: cancelRow,
      bgColor: 'danger'
    }
  ];

  return (
    <>
      <AccPageTitle
        activeMenu={DIM_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={DIM_TXT}
      />

      <div className="card p-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <p>Dimension Types (use + on a row to add a child dimension)</p>
          <button
            type="button"
            onClick={() => handleAdd(null)}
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
                        <button
                          key={idx}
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
                      ))}
                    </>
                  ) : (
                    <>
                      {actionIcons?.map((action, idx) => (
                        <button
                          key={idx}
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
                      ))}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

const sampleAPIResponse = {
  data: [
    {
      code: 'code-1',
      name: 'SBU',
      sequenceNo: 1,
      parentId: null,
      id: '9f826c6d-23b8-44e3-8aea-cc9c9d82e50e',
      isDeleted: false,
      createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      createdDate: '2026-05-21T15:26:10.514818',
      modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      modifiedDate: '2026-05-21T15:26:10.514852',
      createdByUser: null,
      updatedByUser: null,
      children: [
        {
          code: 'code-2',
          name: 'Department',
          sequenceNo: 2,
          parentId: '9f826c6d-23b8-44e3-8aea-cc9c9d82e50e',
          id: 'de17e081-6d52-4871-b576-290b2120a397',
          isDeleted: false,
          createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
          createdDate: '2026-05-21T15:26:52.576326',
          modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
          modifiedDate: '2026-05-21T15:26:52.576852',
          createdByUser: null,
          updatedByUser: null,
          children: [
            {
              code: 'code-3',
              name: 'City',
              sequenceNo: 3,
              parentId: 'de17e081-6d52-4871-b576-290b2120a397',
              id: '2978386c-7899-4652-8af5-f3e4680cdf9d',
              isDeleted: false,
              createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
              createdDate: '2026-05-21T15:27:30.210132',
              modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
              modifiedDate: '2026-05-21T15:27:30.210522',
              createdByUser: null,
              updatedByUser: null,
              children: []
            }
          ]
        }
      ]
    },
    {
      code: 'code-22',
      name: 'Project',
      sequenceNo: 1,
      parentId: null,
      id: '9f826c6d-23b8-44e3-8aea-cc9c9d82k90e',
      isDeleted: false,
      createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      createdDate: '2026-05-21T15:26:10.514818',
      modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      modifiedDate: '2026-05-21T15:26:10.514852',
      createdByUser: null,
      updatedByUser: null,
      children: []
    }
  ]
};

export default DimensionSetup;
