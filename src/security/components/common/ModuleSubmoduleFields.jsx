// --- third-party packages ---
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useWatch } from 'react-hook-form';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// Filter-only fields: nothing here is validated, so there is never an error.
const NO_ERRORS = {};

/**
 * Module -> Submodule pickers shared by the admin pages that are scoped to a
 * submodule (Menu, Menu Action, Menu Action Permission). Renders two grid
 * columns into the caller's `.row`; the values live in the caller's form.
 * Choosing another module clears the submodule.
 */
const ModuleSubmoduleFields = ({
  control,
  setValue,
  moduleName = 'moduleId',
  submoduleName = 'subModuleId',
  disabled = false,
  colClassName = 'col-12 col-md-6 col-xl-4'
}) => {
  const moduleId = useWatch({ control, name: moduleName });

  const { data: { data: modules = [] } = {}, isLoading: moduleLoading } =
    useQuery([`/api/Module/DropdownForModules`]);

  const { data: { data: submodules = [] } = {}, isLoading: submoduleLoading } =
    useQuery(
      [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],
      { enabled: !!moduleId }
    );

  return (
    <>
      <div className={colClassName}>
        <CommonInputFields
          name={moduleName}
          label="Module Name"
          type="searchableDropdown"
          placeholder="Select module"
          required
          floatingLabel
          options={modules ?? []}
          readOnly={disabled}
          isLoading={!disabled && moduleLoading}
          optionMaxWidth="400px"
          onChangeHandler={() => setValue(submoduleName, '')}
          control={control}
          errors={NO_ERRORS}
        />
      </div>
      <div className={colClassName}>
        <CommonInputFields
          name={submoduleName}
          label="Submodule Name"
          type="searchableDropdown"
          placeholder="Select submodule"
          required
          floatingLabel
          options={submodules ?? []}
          readOnly={disabled || !moduleId}
          // React Query v4 reports a disabled query as loading forever.
          isLoading={!!moduleId && submoduleLoading}
          optionMaxWidth="400px"
          control={control}
          errors={NO_ERRORS}
        />
      </div>
    </>
  );
};

export default ModuleSubmoduleFields;
