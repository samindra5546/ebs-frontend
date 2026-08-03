# Reusable Form Stepper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Add/Update Supplier modal into a four-step wizard that blocks forward navigation until the current step validates, with the wizard mechanics extracted into a `FormStepper` component the Customer and Employee forms can reuse.

**Architecture:** `FormStepper` is presentational — it owns only `activeStep` and `maxVisitedStep`, renders the `<form>` element, the numbered step header, and the footer buttons. It never renders fields. The parent keeps its `useForm`, its `watch()`-driven conditional field visibility, and its per-field-type prop spreading, handing the stepper a `steps[]` array and a `renderStep` callback.

**Tech Stack:** React 19, react-hook-form 7.43, yup 1.1, react-bootstrap 2.6, react-icons 4.10, CSS Modules, Vite 5.

Spec: `docs/superpowers/specs/2026-08-03-form-stepper-design.md`

## Global Constraints

- **No new npm dependency.** `rsuite`'s `<Steps>` was evaluated and rejected in the spec; do not add it or anything else.
- **Theme variables only.** Never hardcode `#fff` / `$white` next to `background: var(--primary)` — use `var(--on-primary)`. Other permitted vars: `--primary`, `--card-bg`, `--body-bg`, `--table-body-text`, `--sidebar-popup-border`.
- **Every `<button>` inside the form needs an explicit `type`.** A button with no `type` inside a `<form>` defaults to `submit`; the header circles and Back/Next would submit the supplier.
- **No change to `SupplierValidationSchema`**, to the `onSubmit` payload shape, or to the add/update mutations.
- **No test runner exists** in this repo — `package.json` has no `test` script and no testing library. Verification per task is `npx eslint <path>`, `npm run build`, and the scripted browser checks written into each task. Note `npm run lint` lints the whole repo (`eslint --ext .js,.jsx .`) and cannot be narrowed with `--`, so call `npx eslint` directly on the touched paths. Do not add a test framework as part of this work.
- **Path alias:** `@/` maps to `src/`, `@accounting/` maps to `src/accounting/`. Follow whichever the surrounding imports already use.

---

### Task 1: Create the FormStepper component

Self-contained. Nothing imports it yet, so the only gate is that it lints and builds.

**Files:**
- Create: `src/common/components/FormStepper/FormStepper.jsx`
- Create: `src/common/components/FormStepper/FormStepper.module.css`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: default export `FormStepper`, a `forwardRef` component.
  - Props: `steps: Array<{ id, name, title, fieldNames: string[] }>`, `renderStep: (step, index) => ReactNode`, `trigger: (names: string[]) => Promise<boolean>`, `onSubmit: (e) => void`, `onClear: () => void`, `clearDisabled: boolean`, `submitDisabled: boolean`, `submitLabel: string`, `clearLabel: string`, `backLabel: string`, `nextLabel: string`.
  - Ref handle: `{ goToStep(index: number): void, goToStepByName(name: string): void, activeStep: number }`.

- [ ] **Step 1: Create the CSS module**

Create `src/common/components/FormStepper/FormStepper.module.css`:

```css
.header {
  display: flex;
  align-items: flex-start;
  list-style: none;
  margin: 0 0 1.5rem;
  padding: 0;
}

.item {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  text-align: center;
}

/* Connector sits between this circle and the previous one. The circle is
   2rem tall, so 1rem centres the line on it. */
.connector {
  position: absolute;
  top: 1rem;
  right: 50%;
  left: -50%;
  height: 0.125rem;
  background: var(--sidebar-popup-border);
  z-index: 0;
}

.connectorDone {
  background: var(--primary);
}

.circle {
  position: relative;
  z-index: 1;
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  padding: 0;
  border-radius: 50%;
  border: 0.0625rem solid var(--sidebar-popup-border);
  background: var(--card-bg);
  color: var(--table-body-text);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease-in-out, border-color 0.2s ease-in-out;
}

.circle:disabled {
  cursor: default;
}

.circle:not(:disabled) {
  cursor: pointer;
}

.done,
.current {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
}

.current {
  box-shadow: 0 0 0 0.2rem var(--rgba-primary-2);
}

.label {
  font-size: 0.75rem;
  line-height: 1.2;
  color: var(--table-body-text);
  opacity: 0.7;
  overflow-wrap: anywhere;
}

.labelActive {
  opacity: 1;
  font-weight: 600;
}

/* Single-line replacement for the circle row on narrow screens. */
.compact {
  display: none;
  margin-bottom: 1rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--table-body-text);
}

.body {
  min-height: 12rem;
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 0.0625rem solid var(--sidebar-popup-border);
}

.footerActions {
  display: flex;
  gap: 0.5rem;
}

@media (max-width: 575.98px) {
  .header {
    display: none;
  }
  .compact {
    display: block;
  }
}
```

- [ ] **Step 2: Create the component**

Create `src/common/components/FormStepper/FormStepper.jsx`:

```jsx
import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdCheck } from 'react-icons/md';
import styles from './FormStepper.module.css';

/**
 * Presentational multi-step form wrapper.
 *
 * Owns only the step index and how far the user has reached. It does NOT
 * create a useForm and does NOT render fields - the parent keeps ownership of
 * the form and renders each step's field grid through `renderStep`. That split
 * is what lets forms with very different field sets (Supplier, Customer,
 * Employee) share this component.
 */
const FormStepper = forwardRef(function FormStepper(
  {
    steps = [],
    renderStep,
    trigger,
    onSubmit,
    onClear,
    clearDisabled = false,
    submitDisabled = false,
    submitLabel = 'Submit',
    clearLabel = 'Clear',
    backLabel = 'Back',
    nextLabel = 'Next'
  },
  ref
) {
  const [activeStep, setActiveStep] = useState(0);
  const [maxVisitedStep, setMaxVisitedStep] = useState(0);

  const lastIndex = steps.length - 1;
  // Steps can disappear between renders (conditional visibility), so never
  // trust activeStep to still be in range.
  const safeActive = Math.min(Math.max(activeStep, 0), Math.max(lastIndex, 0));
  const currentStep = steps[safeActive];

  const goToStep = (index) => {
    if (index < 0 || index > lastIndex) return;
    setActiveStep(index);
    setMaxVisitedStep((prev) => Math.max(prev, index));
  };

  useImperativeHandle(
    ref,
    () => ({
      goToStep,
      goToStepByName: (name) => {
        const index = steps.findIndex((step) => step?.name === name);
        if (index >= 0) goToStep(index);
      },
      activeStep: safeActive
    }),
    [steps, safeActive, lastIndex]
  );

  const handleNext = async () => {
    const fieldNames = currentStep?.fieldNames ?? [];
    if (fieldNames.length > 0 && typeof trigger === 'function') {
      const isValid = await trigger(fieldNames);
      if (!isValid) return;
    }
    goToStep(safeActive + 1);
  };

  const handleBack = () => setActiveStep(Math.max(safeActive - 1, 0));

  const handleClear = () => {
    onClear?.();
    setActiveStep(0);
    setMaxVisitedStep(0);
  };

  if (steps.length === 0) return null;

  return (
    <form onSubmit={onSubmit} noValidate>
      <ol className={styles.header}>
        {steps.map((step, index) => {
          // A step counts as completed once the user has advanced past it.
          const isDone = index < maxVisitedStep;
          const isCurrent = index === safeActive;
          const isUnlocked = index <= maxVisitedStep;

          return (
            <li key={step?.id ?? step?.name ?? index} className={styles.item}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`${styles.connector} ${
                    index <= maxVisitedStep ? styles.connectorDone : ''
                  }`}
                />
              )}
              <button
                type="button"
                className={`${styles.circle} ${isCurrent ? styles.current : ''} ${
                  isDone && !isCurrent ? styles.done : ''
                }`}
                onClick={() => goToStep(index)}
                disabled={!isUnlocked}
                aria-current={isCurrent ? 'step' : undefined}>
                {isDone && !isCurrent ? <MdCheck size="1.1em" /> : index + 1}
              </button>
              <span
                className={`${styles.label} ${isCurrent ? styles.labelActive : ''}`}>
                {step?.title}
              </span>
            </li>
          );
        })}
      </ol>

      <div className={styles.compact}>
        {`Step ${safeActive + 1} of ${steps.length} — ${currentStep?.title ?? ''}`}
      </div>

      <div className={styles.body}>{renderStep?.(currentStep, safeActive)}</div>

      <div className={styles.footer}>
        <Button
          type="button"
          size="sm"
          variant="outline-danger"
          onClick={handleClear}
          disabled={clearDisabled}>
          {clearLabel}
        </Button>

        <div className={styles.footerActions}>
          {safeActive > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline-secondary"
              onClick={handleBack}>
              {backLabel}
            </Button>
          )}

          {safeActive < lastIndex ? (
            <Button type="button" size="sm" variant="primary" onClick={handleNext}>
              {nextLabel}
            </Button>
          ) : (
            <Button
              type="submit"
              size="sm"
              variant="success"
              disabled={submitDisabled}>
              {submitLabel}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
});

export default FormStepper;
```

- [ ] **Step 3: Verify it lints**

Run: `npx eslint --ext .js,.jsx src/common/components/FormStepper`
Expected: exits 0, no errors for these two files.

- [ ] **Step 4: Verify the app still builds**

Run: `npm run build`
Expected: exits 0. (The component is unreferenced at this point; this only proves it does not break the bundle.)

- [ ] **Step 5: Commit**

```bash
git add src/common/components/FormStepper
git commit -m "feat(common): add reusable FormStepper component"
```

---

### Task 2: Restructure the Supplier sections array

Data-only change. After this task the modal still renders every section at once — it must look and behave exactly as before, except that Recon GL Map's dropdown now sits at the bottom of Supplier Information under the same heading. Reviewable on its own.

**Files:**
- Modify: `src/accounting/pages/accountPayable/Supplier.jsx:613-864` (the `sections` array)

**Interfaces:**
- Consumes: nothing.
- Produces: `sections` — a 4-element array, `id` 1..4 matching index order, section `name` values `'supplierInfo' | 'taxPaymentInfo' | 'bankInfo' | 'contactInfo'`. Task 3 and Task 4 depend on those exact `name` strings.

- [ ] **Step 1: Move the Recon GL field into Supplier Information**

In the `supplierInfo` section (starts line 613), the `fields` array currently ends with the `Create Customer` ternary at lines 669-676. Append the Recon GL descriptor after it, so the array tail reads:

```js
        isUpdating && editableItem?.hasReverseEntry === true
          ? {}
          : {
              label: 'Create Customer',
              name: 'isReverseEntry',
              type: 'checkbox',
              text: 'Yes'
            },
        {
          label: 'Recon GL Map',
          type: 'searchableMultiselectDropdown',
          name: 'reconGlIds',
          dataLabel: 'name',
          dataValue: 'id',
          options: sanitizedReconList
        }
      ]
    },
```

Note the added `label: 'Recon GL Map'` — the field had none while it was the only field under its own section heading, and it needs one now that the heading is gone.

- [ ] **Step 2: Delete the glInfo section**

Delete the entire `glInfo` object — lines 679-706 in the original file, i.e. from `{` before `id: 2,` through the `},` that closes it, including the commented-out `accountNo` / `accName` stubs at lines 691-704. Nothing else references `glInfo`.

- [ ] **Step 3: Renumber and reorder**

The array's `id` values do not currently match render order (`contactInfo` is `id: 3` but renders last; `taxPaymentInfo` is `id: 5`). Set them to match index order, and move `contactInfo` so the array order is:

| index | `id` | `name` | title |
|---|---|---|---|
| 0 | 1 | `supplierInfo` | Supplier Information |
| 1 | 2 | `taxPaymentInfo` | Tax Payment Information |
| 2 | 3 | `bankInfo` | Bank Information |
| 3 | 4 | `contactInfo` | Contact Information |

`taxPaymentInfo`, `bankInfo` and `contactInfo` keep their existing `fields` arrays byte-for-byte; only their `id` values change and `contactInfo` moves to last. It is already last in source order, so in practice this step is: `taxPaymentInfo` `id: 5` → `id: 2`, `bankInfo` `id: 4` → `id: 3`, `contactInfo` `id: 3` → `id: 4`.

- [ ] **Step 4: Lint and build**

Run: `npx eslint src/accounting/pages/accountPayable/Supplier.jsx && npm run build`
Expected: both exit 0.

- [ ] **Step 5: Verify in the browser**

```bash
lsof -ti:3000 -sTCP:LISTEN | xargs -r kill 2>/dev/null
nohup npm run dev > /tmp/devserver.log 2>&1 &
disown
timeout 40 bash -c 'until curl -sf http://localhost:3000 >/dev/null; do sleep 1; done'
```

Log in, go to Accounts Payable → Supplier → Add. Confirm:
- Four headings render: Supplier Information, Tax Payment Information, Bank Information, Contact Information. No "Recon GL Map" heading.
- The Recon GL multiselect appears at the bottom of Supplier Information, full width, labelled "Recon GL Map".
- Filling the form and submitting still creates a supplier — the `reconGlIds` payload mapping in `onSubmit` (line ~271) is untouched and must still receive the selection.
- Open an existing supplier via Update: previously-saved Recon GLs still hydrate into the multiselect.

- [ ] **Step 6: Commit**

```bash
git add src/accounting/pages/accountPayable/Supplier.jsx
git commit -m "refactor(supplier): fold Recon GL Map into Supplier Information section"
```

---

### Task 3: Wire FormStepper into the Supplier modal

**Files:**
- Modify: `src/accounting/pages/accountPayable/Supplier.jsx` — `useForm` destructure (~line 184), imports (top of file), and the modal body (~lines 953-1086)

**Interfaces:**
- Consumes: `FormStepper` from Task 1 (default export, `forwardRef`, ref handle `{ goToStep, goToStepByName, activeStep }`); the 4-element `sections` array from Task 2.
- Produces: `visibleSteps` — `sections` mapped to `{ ...section, visibleFields, fieldNames }` and filtered to non-empty; `stepperRef` — a `useRef` holding the FormStepper handle. Task 4 uses both.

- [ ] **Step 1: Add the imports**

At the top of `Supplier.jsx`, alongside the existing imports:

```jsx
import { useRef } from 'react';
import FormStepper from '@/common/components/FormStepper/FormStepper';
```

`useRef` may already be imported from `'react'` — if so, add it to the existing destructure rather than duplicating the import. Match the alias style of the neighbouring line `import SectionTitle from '@/common/components/SectionTitle';`.

- [ ] **Step 2: Expose `trigger` from useForm**

At line ~184, add `trigger` to the destructure:

```jsx
  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    clearErrors,
    trigger,
    formState: { errors, isDirty }
  } = useForm({
```

- [ ] **Step 3: Build `visibleSteps` and the ref**

Immediately after the `sections` array closes (the `];` that ends it), add:

```jsx
  const stepperRef = useRef(null);

  // Validation must run against VISIBLE fields only. `visibleFieldsOf` hides
  // department/designation based on groupId, and triggering a hidden required
  // field would block Next with an error the user cannot see or fix.
  const visibleSteps = sections
    .map((section) => {
      const visibleFields = visibleFieldsOf(section);
      return {
        ...section,
        visibleFields,
        fieldNames: visibleFields.map((field) => field?.name).filter(Boolean)
      };
    })
    .filter((section) => section.visibleFields.length > 0);
```

Do not wrap this in `useMemo` — `sections` is rebuilt on every render anyway, so a memo keyed on it would never hit.

- [ ] **Step 4: Replace the form body with FormStepper**

Inside `<CommonModal>` (line ~953), replace everything from `<form` (line 954) through its closing `</form>` (line 1085) with the block below. The `<div className="form-validation">` wrapper stays; `FormStepper` renders the `<form>` element itself now.

The field grid inside `renderStep` is the **existing JSX moved verbatim** from lines 971-1057 — the only edits are `visibleFields.map` becoming `step?.visibleFields?.map`, and the outer per-section `<div key={item?.id}>` / `sections.map` wrapper being dropped.

```jsx
                    <FormStepper
                      ref={stepperRef}
                      steps={visibleSteps}
                      trigger={trigger}
                      onSubmit={handleSubmit(onSubmit)}
                      onClear={resetFormHandler}
                      clearDisabled={
                        addInProgress || isSupplierUpdating || !isDirty
                      }
                      submitDisabled={
                        addInProgress || isSupplierUpdating || !isDirty
                      }
                      submitLabel={FORM_TEXTS.SUBMIT}
                      clearLabel={FORM_TEXTS.CLEAR}
                      renderStep={(step) => (
                        <>
                          <SectionTitle>{step?.title}</SectionTitle>
                          <div className="row g-3">
                            {step?.visibleFields?.map((field) => (
                              <div
                                className={fieldColClass(field)}
                                key={field?.name}>
                                <div
                                  className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                  <CommonInputFields
                                    type={field?.type}
                                    name={field?.name}
                                    label={field?.label}
                                    placeholder={field?.placeholder}
                                    disabled={field?.disabled}
                                    required={field?.required}
                                    control={control}
                                    errors={errors}
                                    floatingLabel
                                    noBottomMargin
                                    {...(field?.type === 'checkboxGroup' && {
                                      dataLabel: field?.dataLabel,
                                      dataValue: field?.dataValue,
                                      options: field?.options,
                                      height: 70
                                    })}
                                    {...(field?.type ===
                                      'searchableMultiselectDropdown' && {
                                      dataLabel: field?.dataLabel,
                                      dataValue: field?.dataValue,
                                      options: field?.options
                                    })}
                                    {...(field?.type === 'dropdown' && {
                                      dataLabel: field?.dataLabel,
                                      dataValue: field?.dataValue,
                                      options: field?.options,
                                      getSelectedValue: (data) =>
                                        getSelectedValueFromDropDown(
                                          data,
                                          field?.name
                                        )
                                    })}
                                    {...(field?.type === 'text' &&
                                      field?.isPhone && {
                                        onKeyPress: (e) =>
                                          allowOnlyPhoneNumber(e)
                                      })}
                                    {...(field?.type === 'autocomplete' && {
                                      placeholder: field?.isParentGl
                                        ? 'Enter GL Code'
                                        : 'Enter Recon GL Code',
                                      asyncOptionsUrl:
                                        (field?.isParentGl
                                          ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                          : API.GlCode) +
                                        `?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`,
                                      getSelectedValue: getSelectedValue,
                                      dataLabel: 'accountNo',
                                      dataValue: 'accountNo',
                                      onPasteAutoFill: true,
                                      inputDisable: false
                                    })}
                                    {...(field?.type === 'checkbox' && {
                                      text: field?.text
                                    })}
                                  />
                                  {field?.type === 'autocomplete' && (
                                    <Button
                                      className="position-absolute end-0 bottom-0 p-2"
                                      variant="outline-success"
                                      onClick={() => {
                                        setShowModal(true);
                                      }}>
                                      <BiSearch size={25} />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    />
```

The old footer `<div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">` with its Clear and Submit buttons (lines 1063-1084) is deleted — `FormStepper` renders those now.

- [ ] **Step 5: Lint and build**

Run: `npx eslint src/accounting/pages/accountPayable/Supplier.jsx && npm run build`
Expected: both exit 0. If lint reports `Button` or `SectionTitle` as unused, you removed a usage you should have kept — re-check Step 4.

- [ ] **Step 6: Verify the wizard in the browser**

Restart the dev server as in Task 2 Step 5, then open Accounts Payable → Supplier → Add and confirm each:

1. Only Supplier Information renders. Header shows 4 circles; 1 is filled, 2-4 are outlined and not clickable.
2. Click **Next** with Group / Name / Supplier Code empty → stays on step 1, three inline errors appear.
3. Fill those three → **Next** advances to Tax Payment Information; circle 1 becomes a check and is clickable; circle 2 is filled.
4. Click circle 1 → returns to step 1 with values intact. Click circle 4 → nothing happens.
5. Advance to step 4, enter `not-an-email` in E-mail, click **Submit** → blocked, inline error shown.
6. Fix the e-mail, **Submit** → supplier is created and the modal closes.
7. Set Group to the option with `id` 3 → Department and Designation appear on step 1; switch to another group → they disappear. **Next** gates correctly in both cases.
8. **Clear** from step 3 → the form empties and the wizard returns to step 1 with circles 2-4 locked again.
9. Update an existing supplier → all four steps hydrate; submitting saves.
10. Toggle Dark Mode → circles, labels and the connector line are all legible.
11. Narrow the window below 576px → the circle row is replaced by `Step 2 of 4 — Tax Payment Information`.

- [ ] **Step 7: Commit**

```bash
git add src/accounting/pages/accountPayable/Supplier.jsx
git commit -m "feat(supplier): convert add/update modal to a 4-step wizard"
```

---

### Task 4: Jump back to the offending step on submit-time cross-field errors

`onSubmit` has a bank check that yup does not cover. It fires while the user is on step 4 but concerns step 3, so today the toast appears with no indication of where to fix it.

**Files:**
- Modify: `src/accounting/pages/accountPayable/Supplier.jsx:263-268` (top of `onSubmit`)

**Interfaces:**
- Consumes: `stepperRef` from Task 3; the section `name` `'bankInfo'` from Task 2.
- Produces: nothing further.

- [ ] **Step 1: Add the jump**

The current guard at line 263:

```js
  const onSubmit = (data) => {
    if (data?.bankId && !data?.bankAccountId) {
      notifyError('Bank Account Information is required');
      return;
    }
```

becomes:

```js
  const onSubmit = (data) => {
    if (data?.bankId && !data?.bankAccountId) {
      notifyError('Bank Account Information is required');
      // The rule belongs to Bank Information, but Submit only exists on the
      // last step - send the user to the step that can actually be fixed.
      stepperRef.current?.goToStepByName('bankInfo');
      return;
    }
```

Use `goToStepByName`, not `goToStep(2)` — a step can be filtered out of `visibleSteps`, which would make a hardcoded index point at the wrong step.

- [ ] **Step 2: Lint and build**

Run: `npx eslint src/accounting/pages/accountPayable/Supplier.jsx && npm run build`
Expected: both exit 0.

- [ ] **Step 3: Verify in the browser**

Restart the dev server. Add a supplier: fill step 1, advance to step 3, pick a **Bank** but leave **Account** empty, advance to step 4, click **Submit**.
Expected: the "Bank Account Information is required" toast fires **and** the wizard jumps back to Bank Information with the Bank selection still set.

- [ ] **Step 4: Commit**

```bash
git add src/accounting/pages/accountPayable/Supplier.jsx
git commit -m "fix(supplier): return to Bank step when the bank-account guard fires"
```

---

## Reuse notes for Customer / Employee

No further work is required for those forms in this plan. When they are converted, the recipe is:

1. Give the form a `sections`-shaped array: `{ id, name, title, fields[] }`.
2. Derive `visibleSteps` with `fieldNames` per step, filtering out any hidden fields exactly as in Task 3 Step 3.
3. Render `<FormStepper>` with a `renderStep` that draws that form's own field grid.

Nothing in `FormStepper` is supplier-specific — it has no field descriptors, no `CommonInputFields` import, and no API knowledge.
