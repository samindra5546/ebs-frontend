// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Form, Table as BTable } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdChevronLeft, MdChevronRight, MdDragIndicator } from 'react-icons/md';
import Select from 'react-select';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import styles from './approverConfig.module.css';

export const CONFIG_TYPE = { APPROVER: 'approver', NOTIFIER: 'notifier' };

export const THRESHOLD_TYPE = {
  ALWAYS: 'always',
  ABOVE: 'above',
  BETWEEN: 'between'
};

const THRESHOLD_OPTIONS = [
  { value: THRESHOLD_TYPE.ALWAYS, label: 'Always' },
  { value: THRESHOLD_TYPE.ABOVE, label: 'Above' },
  { value: THRESHOLD_TYPE.BETWEEN, label: 'Between' }
];

// Backend `userType` of RequisitionConfiguration/Add.
export const USER_TYPE_CODE = {
  [CONFIG_TYPE.APPROVER]: 1,
  [CONFIG_TYPE.NOTIFIER]: 2
};

// Backend `threshold` enum. ASSUMED 1/2/3 - the sample payload only showed 1;
// confirm the real numbers with the backend and change them here only.
export const THRESHOLD_CODE = {
  [THRESHOLD_TYPE.ALWAYS]: 1,
  [THRESHOLD_TYPE.ABOVE]: 2,
  [THRESHOLD_TYPE.BETWEEN]: 3
};

const HINT_TEXT = {
  [CONFIG_TYPE.APPROVER]:
    'Drag rows to set the approval sequence. Add a threshold to require an approver only above an amount, or within an amount range.',
  [CONFIG_TYPE.NOTIFIER]: 'Choose the users who should be notified.'
};

// RHF field names of a row's threshold amounts (suffixed with the user id).
const AMOUNT_FROM = 'amountFrom_';
const AMOUNT_TO = 'amountTo_';

const thresholdTypeOf = (code) =>
  Object.keys(THRESHOLD_CODE).find((k) => THRESHOLD_CODE[k] === code) ??
  THRESHOLD_TYPE.ALWAYS;

const configTypeOf = (userType) =>
  userType === USER_TYPE_CODE[CONFIG_TYPE.NOTIFIER]
    ? CONFIG_TYPE.NOTIFIER
    : CONFIG_TYPE.APPROVER;

// A saved row of the list (one department + type, many users) -> builder state.
// `id` is the saved record's id: it is what marks an entry as already saved.
const entriesFromSaved = (saved) =>
  [...(saved?.users ?? [])]
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
    .map((u) => ({
      id: u.id,
      userId: u.userId,
      name: u.userName,
      designation: u.designation,
      thresholdType: thresholdTypeOf(u.threshold)
    }));

const amountDefaultsFromSaved = (saved) =>
  Object.fromEntries(
    (saved?.users ?? []).flatMap((u) => {
      const type = thresholdTypeOf(u.threshold);
      return [
        [
          `${AMOUNT_FROM}${u.userId}`,
          type === THRESHOLD_TYPE.ALWAYS ? '' : (u.minValue ?? '')
        ],
        [
          `${AMOUNT_TO}${u.userId}`,
          type === THRESHOLD_TYPE.BETWEEN ? (u.maxValue ?? '') : ''
        ]
      ];
    })
  );

const newEntry = (user) => ({
  userId: user.id,
  name: user.name,
  designation: user.designation,
  thresholdType: THRESHOLD_TYPE.ALWAYS
});

const SortableRow = ({
  entry,
  index,
  isApprover,
  checked,
  onToggle,
  onThresholdChange,
  control
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: entry.userId, disabled: !isApprover });

  const style = { transform: CSS.Translate.toString(transform), transition };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={isDragging ? styles.dragging : undefined}
      data-testid={`approver-row-${entry.userId}`}>
      <td>
        {isApprover && (
          <button
            type="button"
            className={styles.handle}
            aria-label="Drag to reorder"
            {...attributes}
            {...listeners}>
            <MdDragIndicator size={18} />
          </button>
        )}
        <span className={styles.seq}>{index + 1}</span>
      </td>
      <td>
        <Form.Check checked={checked} onChange={() => onToggle(entry.userId)} />
      </td>
      <td>
        {entry.name}
        {entry.designation && (
          <span className={styles.muted}> · {entry.designation}</span>
        )}
      </td>
      {isApprover && (
        <td>
          <div className={styles.thresholdCell}>
            <div style={{ minWidth: '8rem' }}>
              <Select
                classNamePrefix="select"
                options={THRESHOLD_OPTIONS}
                value={THRESHOLD_OPTIONS.find(
                  (o) => o.value === entry.thresholdType
                )}
                onChange={(o) =>
                  onThresholdChange(entry.userId, { thresholdType: o.value })
                }
                isSearchable={false}
                menuPortalTarget={document.body}
                menuPosition="fixed"
              />
            </div>
            {entry.thresholdType !== THRESHOLD_TYPE.ALWAYS && (
              <div style={{ width: '8rem' }}>
                <CommonInputFields
                  type="number"
                  name={`${AMOUNT_FROM}${entry.userId}`}
                  control={control}
                  noBottomMargin
                  min="0"
                  placeholder={
                    entry.thresholdType === THRESHOLD_TYPE.BETWEEN
                      ? 'From'
                      : 'Amount'
                  }
                />
              </div>
            )}
            {entry.thresholdType === THRESHOLD_TYPE.BETWEEN && (
              <div style={{ width: '8rem' }}>
                <CommonInputFields
                  type="number"
                  name={`${AMOUNT_TO}${entry.userId}`}
                  control={control}
                  noBottomMargin
                  min="0"
                  placeholder="To"
                />
              </div>
            )}
          </div>
        </td>
      )}
    </tr>
  );
};

// `initialData` = a saved list row, which switches the builder to edit mode:
// users can be removed, and type and department can be changed.
const ApproverConfigBuilder = ({
  onCancel,
  onSave,
  isSaving = false,
  initialData = null
}) => {
  const [configType, setConfigType] = useState(
    configTypeOf(initialData?.userType)
  );
  const [department, setDepartment] = useState(
    initialData
      ? { value: initialData.departmentId, label: initialData.departmentName }
      : null
  );
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(() => entriesFromSaved(initialData));
  const [checkedLeft, setCheckedLeft] = useState([]);
  const [checkedRight, setCheckedRight] = useState([]);

  const isApprover = configType === CONFIG_TYPE.APPROVER;
  // Holds only the threshold amounts; everything else stays in state.
  const { control, getValues } = useForm({
    defaultValues: amountDefaultsFromSaved(initialData)
  });

  // Departments live on the accounting service (moved from requisition).
  const { data: deptDropdown } = useAccountingGET(
    ACCOUNTING_API.DEPARTMENT_INFO_DROPDOWN
  );

  // The selectable people are the department's employees, so nothing is listed
  // until a department is picked.
  const { data: employeesResponse } = useAccountingGET(
    ACCOUNTING_API.EMPLOYEES_BY_DEPARTMENT,
    { departmentId: department?.value },
    !!department?.value
  );

  // Employee -> the shape the rest of the builder uses (`id` is the USER id,
  // which is what the save payload's `userId` needs). Every employee of the
  // department is listed. One with no linked user (`employeeUserId: null`) has
  // no id to send, so it is shown but cannot be ticked (`hasUser`).
  // `designation` is shown only when the response carries one. The response is
  // read as an envelope ({ data: [...] }) or a bare array.
  const employees = Array.isArray(employeesResponse)
    ? employeesResponse
    : employeesResponse?.data;
  const users = useMemo(
    () =>
      (department?.value ? (employees ?? []) : []).map((e) => ({
        key: e.employeeId ?? e.employeeUserId,
        id: e.employeeUserId,
        hasUser: !!e.employeeUserId,
        name: e.employeeName,
        designation: e.designation ?? ''
      })),
    [employees, department?.value]
  );
  const departments = useMemo(
    () =>
      (deptDropdown?.data ?? []).map((d) => ({
        ...d,
        value: d.id,
        label: d.name
      })),
    [deptDropdown]
  );

  const selectedIds = useMemo(
    () => new Set(selected.map((s) => s.userId)),
    [selected]
  );

  const availableUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users
      .filter((u) => !u.hasUser || !selectedIds.has(u.id))
      .filter(
        (u) =>
          !term ||
          `${u.name ?? ''} ${u.designation ?? ''}`.toLowerCase().includes(term)
      );
  }, [users, selectedIds, search]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  const toggle = (setter) => (id) =>
    setter((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleAll = (setter, ids, checkedIds) =>
    setter(ids.length > 0 && checkedIds.length === ids.length ? [] : ids);

  const handleAdd = () => {
    const toAdd = users.filter((u) => checkedLeft.includes(u.id));
    setSelected((prev) => [...prev, ...toAdd.map(newEntry)]);
    setCheckedLeft([]);
  };

  const handleRemove = () => {
    setSelected((prev) => prev.filter((s) => !checkedRight.includes(s.userId)));
    setCheckedRight([]);
  };

  const handleThresholdChange = (userId, patch) =>
    setSelected((prev) =>
      prev.map((s) => (s.userId === userId ? { ...s, ...patch } : s))
    );

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setSelected((prev) => {
      const from = prev.findIndex((s) => s.userId === active.id);
      const to = prev.findIndex((s) => s.userId === over.id);
      return arrayMove(prev, from, to);
    });
  };

  const handleTypeChange = (type) => {
    setConfigType(type);
    setCheckedRight([]);
  };

  // One row per user. Notifiers have no threshold: always 1 / 0 / 0.
  const handleSave = () => {
    if (!department?.value) {
      notifyError('Department is required');
      return;
    }
    const amountsOf = (userId) => ({
      from: getValues(`${AMOUNT_FROM}${userId}`) ?? '',
      to: getValues(`${AMOUNT_TO}${userId}`) ?? ''
    });
    if (isApprover) {
      const invalid = selected.find((s) => {
        const { from: rawFrom, to: rawTo } = amountsOf(s.userId);
        const from = Number(rawFrom);
        const to = Number(rawTo);
        if (s.thresholdType === THRESHOLD_TYPE.ABOVE) return !(from > 0);
        if (s.thresholdType === THRESHOLD_TYPE.BETWEEN)
          return !(from >= 0 && to > from) || rawFrom === '';
        return false;
      });
      if (invalid) {
        notifyError(
          `Enter a valid ${
            invalid.thresholdType === THRESHOLD_TYPE.BETWEEN
              ? 'amount range (To must be greater than From)'
              : 'amount'
          } for ${invalid.name}`
        );
        return;
      }
    }

    const rows = selected.map((s, i) => {
      const type = isApprover ? s.thresholdType : THRESHOLD_TYPE.ALWAYS;
      const { from, to } = amountsOf(s.userId);
      return {
        id: s.id,
        userType: USER_TYPE_CODE[configType],
        departmentId: department.value,
        userId: s.userId,
        sequence: i + 1,
        minValue: type === THRESHOLD_TYPE.ALWAYS ? 0 : Number(from),
        maxValue: type === THRESHOLD_TYPE.BETWEEN ? Number(to) : 0,
        threshold: THRESHOLD_CODE[type]
      };
    });

    // RequisitionConfigurationMapping takes { addItems, deleteIds }:
    //  - a saved row that is untouched is left alone;
    //  - a saved row that changed (sequence, threshold, amounts, or the
    //    department / type of the whole config) is deleted and added again;
    //  - a saved row that was removed is deleted;
    //  - a new row is added.
    const savedUsers = initialData?.users ?? [];
    const savedById = new Map(savedUsers.map((u) => [u.id, u]));
    const isUnchanged = (row) => {
      const saved = savedById.get(row.id);
      return (
        !!saved &&
        initialData.userType === row.userType &&
        initialData.departmentId === row.departmentId &&
        saved.userId === row.userId &&
        saved.sequence === row.sequence &&
        saved.threshold === row.threshold &&
        Number(saved.minValue ?? 0) === row.minValue &&
        Number(saved.maxValue ?? 0) === row.maxValue
      );
    };
    const keptIds = new Set(
      rows.filter((r) => r.id && isUnchanged(r)).map((r) => r.id)
    );

    onSave?.({
      addItems: rows
        .filter((r) => !keptIds.has(r.id))
        // eslint-disable-next-line no-unused-vars
        .map(({ id, ...item }) => item),
      deleteIds: savedUsers.map((u) => u.id).filter((id) => !keptIds.has(id))
    });
  };

  // Only linked users can be ticked / moved.
  const leftIds = availableUsers.filter((u) => u.hasUser).map((u) => u.id);
  const rightIds = selected.map((s) => s.userId);

  return (
    <div className="p-3" data-testid="approver-config-builder">
      {/* ---- Configuration type + department (right aligned) ---- */}
      <div className={styles.topBar}>
        <div className={styles.hint}>{HINT_TEXT[configType]}</div>
        <div className={styles.controls}>
          <div>
            <span className={styles.controlLabel}>
              Configuration Type <span className="text-danger">*</span>
            </span>
            <div
              className="odoo-submodule-toggle"
              role="group"
              aria-label="Configuration type">
              {[
                { type: CONFIG_TYPE.APPROVER, label: 'Approver' },
                { type: CONFIG_TYPE.NOTIFIER, label: 'Notifier' }
              ].map((option) => (
                <button
                  key={option.type}
                  type="button"
                  className={`odoo-submodule-toggle-btn${configType === option.type ? ' is-selected' : ''}`}
                  aria-pressed={configType === option.type}
                  onClick={() => handleTypeChange(option.type)}>
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.deptSelect}>
            <span className={styles.controlLabel}>
              Department <span className="text-danger">*</span>
            </span>
            <Select
              classNamePrefix="select"
              options={departments}
              value={department}
              onChange={setDepartment}
              placeholder="Select Department"
              menuPortalTarget={document.body}
            />
          </div>
        </div>
      </div>

      <div className={styles.layout}>
        {/* ---- All users ---- */}
        <div className={`${styles.panel} ${styles.panelLeft}`}>
          <div className={styles.panelHead}>
            <span className={styles.panelTitle}>All Users</span>
            <input
              type="text"
              className={`form-control ${styles.search}`}
              placeholder="Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="odoo-table-wrap">
            <BTable hover size="sm" style={{ width: '100%' }}>
              <thead className="thead-primary">
                <tr>
                  <th>SL</th>
                  <th>
                    <label className="d-flex align-items-center gap-2">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={
                          leftIds.length > 0 &&
                          checkedLeft.length === leftIds.length
                        }
                        onChange={() =>
                          toggleAll(setCheckedLeft, leftIds, checkedLeft)
                        }
                      />
                      All
                    </label>
                  </th>
                  <th>User Name</th>
                  <th>Designation</th>
                </tr>
              </thead>
              <tbody>
                {availableUsers.length === 0 && (
                  <tr>
                    <td colSpan={4} className={styles.empty}>
                      {department?.value
                        ? 'No users'
                        : 'Select a department first'}
                    </td>
                  </tr>
                )}
                {availableUsers.map((u, i) => (
                  <tr key={u.key}>
                    <td>{i + 1}</td>
                    <td>
                      <Form.Check
                        checked={u.hasUser && checkedLeft.includes(u.id)}
                        disabled={!u.hasUser}
                        onChange={() => toggle(setCheckedLeft)(u.id)}
                      />
                    </td>
                    <td>
                      {u.name}
                      {!u.hasUser && (
                        <span className={styles.muted}> · No user linked</span>
                      )}
                    </td>
                    <td>{u.designation}</td>
                  </tr>
                ))}
              </tbody>
            </BTable>
          </div>
        </div>

        {/* ---- Transfer buttons ---- */}
        <div className={styles.transfer}>
          <button
            type="button"
            title="Add selected"
            aria-label="Add selected users"
            disabled={checkedLeft.length === 0}
            onClick={handleAdd}>
            <MdChevronRight size={20} />
          </button>
          <button
            type="button"
            title="Remove selected"
            aria-label="Remove selected users"
            disabled={checkedRight.length === 0}
            onClick={handleRemove}>
            <MdChevronLeft size={20} />
          </button>
        </div>

        {/* ---- Approval layer ---- */}
        <div className={`${styles.panel} ${styles.panelRight}`}>
          <div className={styles.panelHead}>
            <span className={styles.panelTitle}>
              {isApprover ? 'Approval Layer' : 'Notify List'}
            </span>
            <span className={styles.panelMeta}>
              {department?.label ? `${department.label} · ` : ''}
              {selected.length} user{selected.length === 1 ? '' : 's'}
              {isApprover && ' · drag to reorder'}
            </span>
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}>
            <div className="odoo-table-wrap">
              <BTable hover size="sm" style={{ width: '100%' }}>
                <thead className="thead-primary">
                  <tr>
                    <th>Sequence</th>
                    <th>
                      <label className="d-flex align-items-center gap-2">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={
                            rightIds.length > 0 &&
                            checkedRight.length === rightIds.length
                          }
                          onChange={() =>
                            toggleAll(setCheckedRight, rightIds, checkedRight)
                          }
                        />
                        All
                      </label>
                    </th>
                    <th>User Name</th>
                    {isApprover && <th>Approval Threshold</th>}
                  </tr>
                </thead>
                <tbody>
                  {selected.length === 0 && (
                    <tr>
                      <td colSpan={isApprover ? 4 : 3} className={styles.empty}>
                        Select users from the left and move them here
                      </td>
                    </tr>
                  )}
                  <SortableContext
                    items={rightIds}
                    strategy={verticalListSortingStrategy}>
                    {selected.map((entry, index) => (
                      <SortableRow
                        key={entry.userId}
                        entry={entry}
                        index={index}
                        isApprover={isApprover}
                        checked={checkedRight.includes(entry.userId)}
                        onToggle={toggle(setCheckedRight)}
                        onThresholdChange={handleThresholdChange}
                        control={control}
                      />
                    ))}
                  </SortableContext>
                </tbody>
              </BTable>
            </div>
          </DndContext>
        </div>
      </div>

      <div className={styles.footer}>
        <button
          type="button"
          className="btn btn-light border"
          onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-success"
          disabled={isSaving || selected.length === 0}
          onClick={handleSave}>
          Save
        </button>
      </div>
    </div>
  );
};

export default ApproverConfigBuilder;
