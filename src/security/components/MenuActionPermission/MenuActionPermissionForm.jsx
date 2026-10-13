// --- third-party packages ---
import React from 'react';
import { Form } from 'react-bootstrap';
import { useWatch } from 'react-hook-form';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// Checkbox grid: there is no per-field validation to show.
const NO_ERRORS = {};

const actionsPath = (index) => `permissionList.${index}.menuActionPermissions`;

/**
 * Cells of one menu's row in the permission table. Each reads its own slice
 * of the form, so ticking a box re-renders that row only.
 */

// Every action of the menu as a checkbox, wrapping.
export const PermissionCheckboxes = ({ control, index }) => {
  const actions = useWatch({ control, name: actionsPath(index) }) ?? [];

  if (!actions.length) return <span className="text-muted">No actions</span>;

  return (
    <div className="d-flex flex-wrap gap-3" style={{ whiteSpace: 'normal' }}>
      {actions.map((action, innerIndex) => (
        <div
          key={action?.id ?? innerIndex}
          data-route-path={`${action?.apiRoute || '-/-'}`}>
          <CommonInputFields
            name={`${actionsPath(index)}.${innerIndex}.hasPermission`}
            type="checkbox"
            text={action?.name}
            noBottomMargin
            control={control}
            errors={NO_ERRORS}
          />
        </div>
      ))}
    </div>
  );
};

// "2 / 5" - how many of the menu's actions this role has.
export const GrantedCount = ({ control, index }) => {
  const actions = useWatch({ control, name: actionsPath(index) }) ?? [];
  const granted = actions.filter((action) => action?.hasPermission).length;

  return (
    <span className={granted ? 'fw-semibold' : 'text-muted'}>
      {granted} / {actions.length}
    </span>
  );
};

// Ticks or clears every action of the menu at once.
export const SelectAllCheckbox = ({ control, setValue, index, menuName }) => {
  const actions = useWatch({ control, name: actionsPath(index) }) ?? [];
  const granted = actions.filter((action) => action?.hasPermission).length;

  return (
    <Form.Check
      id={`permission-select-all-${index}`}
      aria-label={`Select all actions of ${menuName}`}
      checked={actions.length > 0 && granted === actions.length}
      disabled={!actions.length}
      ref={(node) => {
        // Partly granted reads as "some", not as unchecked.
        if (node) node.indeterminate = granted > 0 && granted < actions.length;
      }}
      // Each action's own field, so every checkbox in the row re-renders.
      onChange={(event) =>
        actions.forEach((_, innerIndex) =>
          setValue(
            `${actionsPath(index)}.${innerIndex}.hasPermission`,
            event.target.checked,
            { shouldDirty: true }
          )
        )
      }
    />
  );
};
