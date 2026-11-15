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
import { MdChevronLeft, MdChevronRight, MdDragIndicator } from 'react-icons/md';
import Select from 'react-select';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import useGET from '@requisition/hooks/useGet';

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

const HINT_TEXT = {
  [CONFIG_TYPE.APPROVER]:
    'Drag rows to set the approval sequence. Add a threshold to require an approver only above an amount, or within an amount range.',
  [CONFIG_TYPE.NOTIFIER]: 'Choose the users who should be notified.'
};

const newEntry = (user) => ({
  userId: user.id,
  name: user.name,
  designation: user.designation,
  thresholdType: THRESHOLD_TYPE.ALWAYS,
  amountFrom: '',
  amountTo: ''
});

const SortableRow = ({
  entry,
  index,
  isApprover,
  checked,
  onToggle,
  onThresholdChange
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
              <input
                type="number"
                min="0"
                className="form-control"
                placeholder={
                  entry.thresholdType === THRESHOLD_TYPE.BETWEEN
                    ? 'From'
                    : 'Amount'
                }
                value={entry.amountFrom}
                onChange={(e) =>
                  onThresholdChange(entry.userId, {
                    amountFrom: e.target.value
                  })
                }
              />
            )}
            {entry.thresholdType === THRESHOLD_TYPE.BETWEEN && (
              <input
                type="number"
                min="0"
                className="form-control"
                placeholder="To"
                value={entry.amountTo}
                onChange={(e) =>
                  onThresholdChange(entry.userId, { amountTo: e.target.value })
                }
              />
            )}
          </div>
        </td>
      )}
    </tr>
  );
};

const ApproverConfigBuilder = ({ onCancel, onSave, isSaving = false }) => {
  const [configType, setConfigType] = useState(CONFIG_TYPE.APPROVER);
  const [department, setDepartment] = useState(null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [checkedLeft, setCheckedLeft] = useState([]);
  const [checkedRight, setCheckedRight] = useState([]);

  const isApprover = configType === CONFIG_TYPE.APPROVER;

  const { data: userDropdown } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL
  });
  const { data: deptDropdown } = useGET({
    apiEndpoint: API.DROPDOWN_FOR_DEP
  });

  const users = useMemo(() => userDropdown?.data ?? [], [userDropdown]);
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
      .filter((u) => !selectedIds.has(u.id))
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

  const handleSave = () => {
    onSave?.({
      configType,
      departmentId: department?.value ?? null,
      users: selected.map((s, i) => ({
        userId: s.userId,
        sequence: i + 1,
        thresholdType: s.thresholdType,
        amountFrom: s.amountFrom === '' ? null : Number(s.amountFrom),
        amountTo: s.amountTo === '' ? null : Number(s.amountTo)
      }))
    });
  };

  const leftIds = availableUsers.map((u) => u.id);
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
            <span className={styles.controlLabel}>Department</span>
            <Select
              classNamePrefix="select"
              options={departments}
              value={department}
              onChange={setDepartment}
              placeholder="Select Department"
              isClearable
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
                      No users
                    </td>
                  </tr>
                )}
                {availableUsers.map((u, i) => (
                  <tr key={u.id}>
                    <td>{i + 1}</td>
                    <td>
                      <Form.Check
                        checked={checkedLeft.includes(u.id)}
                        onChange={() => toggle(setCheckedLeft)(u.id)}
                      />
                    </td>
                    <td>{u.name}</td>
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
