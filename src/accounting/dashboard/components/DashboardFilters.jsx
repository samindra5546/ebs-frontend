import { useRef, useState } from 'react';
import { Button, Col, Collapse, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdEdit, MdFilterAlt, MdRefresh } from 'react-icons/md';

import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';
import InputLoaderSkeleton from '../../components/common/InputLoaderSkeleton';
import useCompanyDimensions from '../../components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '../../components/DynamicDimensions/useDimensionOptions';
import { dimensionResolver } from '../../components/GLmodule/Helpers365/initialConfiguration';
import formatDate from '../../utils/formatDate';
import {
  TIME_PERIODS,
  TIME_PERIOD_OPTIONS,
  getRangeForPeriod
} from '../utils/dashboardSummary';
import './DashboardFilters.scss';

/**
 * Reusable dashboard filter panel.
 *
 * Knows nothing about any specific API — on Apply it computes the date range
 * from the selected time period and builds MetaData from the dynamic company
 * dimensions, then hands { FromDate, ToDate, MetaData } to `onApply`. Any
 * consumer (metric cards, charts) feeds those into its own fetch.
 *
 * Props:
 *   title      string   — heading shown on the left of the bar (default 'Dashboard')
 *   onApply    (filters: { FromDate, ToDate, MetaData }) => void
 *   onRefresh  () => void — force-refresh the current data
 *   isLoading  boolean  — disables Apply/Refresh while a fetch is in flight
 */
const DashboardFilters = ({
  title = 'Dashboard',
  onApply,
  onRefresh,
  isLoading = false
}) => {
  const [open, setOpen] = useState(false);
  const [rangeError, setRangeError] = useState('');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [modalError, setModalError] = useState('');
  // Last non-custom period, so we can revert if the custom modal is cancelled.
  const prevPeriodRef = useRef(TIME_PERIODS.CURRENT_MONTH);

  const { dimensionFields, dimensionLoading } = useCompanyDimensions({
    ordered: true
  });
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const {
    control,
    handleSubmit,
    watch,
    getValues,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      timePeriod: TIME_PERIODS.CURRENT_MONTH,
      customFrom: '',
      customTo: ''
    }
  });

  const timePeriod = watch('timePeriod');
  const customFrom = watch('customFrom');
  const customTo = watch('customTo');
  const isCustom = timePeriod === TIME_PERIODS.CUSTOM;

  // Reset descendant dimension selections when a parent changes.
  const clearChildren = (parentId) => {
    dimensionFields
      ?.filter((d) => d?.parentId === parentId)
      ?.forEach((child) => {
        setValue(`dimension_${child?.id}`, null);
        clearChildren(child?.id);
      });
  };

  // On selecting a dimension value, load its children's options (cascade).
  const dimensionChangeHandler = async (dimension, value) => {
    clearChildren(dimension?.id);
    if (!value?.id) return;
    const children = dimensionFields?.filter(
      (d) => d?.parentId === dimension?.id
    );
    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

  // Time Period select: open the modal for Custom, otherwise remember it.
  const handlePeriodSelect = (option) => {
    if (option?.value === TIME_PERIODS.CUSTOM) {
      setModalError('');
      setShowCustomModal(true);
    } else {
      prevPeriodRef.current = option?.value;
    }
  };

  const applyFilters = (data) => {
    const { FromDate, ToDate } = getRangeForPeriod(
      data.timePeriod,
      data.customFrom,
      data.customTo
    );
    const dimensions = dimensionResolver(data)?.[0] ?? {};
    const MetaData = Object.keys(dimensions).length
      ? JSON.stringify(dimensions)
      : null;

    onApply?.({ FromDate, ToDate, MetaData });
  };

  const submit = (data) => {
    if (data.timePeriod === TIME_PERIODS.CUSTOM) {
      if (!data.customFrom || !data.customTo) {
        setRangeError('Please select a custom date range.');
        return;
      }
    }
    setRangeError('');
    applyFilters(data);
  };

  // Custom modal — confirm the two dates then apply immediately.
  const handleCustomApply = () => {
    const from = getValues('customFrom');
    const to = getValues('customTo');
    if (!from || !to) {
      setModalError('Please select both From and To dates.');
      return;
    }
    if (new Date(from) > new Date(to)) {
      setModalError('From date cannot be after To date.');
      return;
    }
    setModalError('');
    setRangeError('');
    setShowCustomModal(false);
    applyFilters(getValues());
  };

  const handleCustomCancel = () => {
    setShowCustomModal(false);
    setModalError('');
    // Revert to the previous (non-custom) period if the range is incomplete.
    if (!getValues('customFrom') || !getValues('customTo')) {
      setValue('timePeriod', prevPeriodRef.current);
    }
  };

  const handleClear = () => {
    reset();
    prevPeriodRef.current = TIME_PERIODS.CURRENT_MONTH;
    setRangeError('');
  };

  return (
    <div className="card mb-3">
      <div className="card-body py-2 px-3">
        <div className="d-flex align-items-center justify-content-between">
          <h5 className="mb-0 fw-bold">{title}</h5>
          <div className="d-flex align-items-center gap-2">
            <Button
              variant="dark"
              size="sm"
              className="d-flex align-items-center gap-1"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}>
              <MdFilterAlt /> Filters
            </Button>
            <Button
              variant="dark"
              size="sm"
              className="d-flex align-items-center"
              onClick={onRefresh}
              disabled={isLoading}
              title="Refresh">
              <MdRefresh
                size={16}
                className={isLoading ? 'dashboard-refresh-spin' : undefined}
              />
            </Button>
          </div>
        </div>

        <Collapse in={open}>
          <div>
            <form onSubmit={handleSubmit(submit)} className="mt-3">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '0.75rem',
                  alignItems: 'start'
                }}>
                <div>
                  <CommonInputFields
                    type="dropdown"
                    name="timePeriod"
                    label="Time Period"
                    control={control}
                    errors={errors}
                    options={TIME_PERIOD_OPTIONS}
                    dataLabel="label"
                    dataValue="value"
                    getSelectedValue={handlePeriodSelect}
                    floatingLabel
                    noBottomMargin
                  />
                  {isCustom && customFrom && customTo && (
                    <div className="d-flex align-items-center gap-1 mt-1">
                      <span
                        className="d-inline-flex align-items-center px-2 py-1 rounded small fw-semibold text-truncate"
                        style={{
                          backgroundColor: 'var(--rgba-secondary-1)',
                          color: 'var(--secondary)'
                        }}>
                        {formatDate(customFrom)} → {formatDate(customTo)}
                      </span>
                      <Button
                        variant="link"
                        size="sm"
                        className="p-1 d-inline-flex align-items-center"
                        title="Edit date range"
                        onClick={() => {
                          setModalError('');
                          setShowCustomModal(true);
                        }}>
                        <MdEdit size={16} />
                      </Button>
                    </div>
                  )}
                </div>

                {!dimensionLoading &&
                  dimensionFields?.map((field) => (
                    <div key={field?.id}>
                      <CommonInputFields
                        type="searchableDropdown"
                        name={field?.name}
                        label={field?.label}
                        control={control}
                        errors={errors}
                        placeholder={`Select ${field?.label}`}
                        isClearable
                        optionMaxWidth="300px"
                        floatingLabel
                        noBottomMargin
                        options={getOptions(
                          field?.id,
                          watch(`dimension_${field?.parentId}`)
                        )}
                        onChangeHandler={(value) =>
                          dimensionChangeHandler(field, value)
                        }
                      />
                    </div>
                  ))}
              </div>

              {dimensionLoading && (
                <InputLoaderSkeleton
                  count={dimensionFields?.length || 4}
                  lg={3}
                  xl={2}
                />
              )}

              {rangeError && (
                <p className="text-danger mb-2 mt-2">{rangeError}</p>
              )}

              <div className="d-flex justify-content-end gap-2 mt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleClear}>
                  Clear
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isLoading}>
                  Apply
                </Button>
              </div>
            </form>
          </div>
        </Collapse>
      </div>

      <CommonModal
        show={showCustomModal}
        onClose={handleCustomCancel}
        title="Custom Date Range"
        showCloseButton>
        <Row className="g-3">
          <Col xs={12} sm={6}>
            <CommonInputFields
              type="datePicker"
              name="customFrom"
              label="From Date"
              control={control}
              errors={errors}
              floatingLabel
              noBottomMargin
              canEdit
            />
          </Col>
          <Col xs={12} sm={6}>
            <CommonInputFields
              type="datePicker"
              name="customTo"
              label="To Date"
              control={control}
              errors={errors}
              floatingLabel
              noBottomMargin
              canEdit
            />
          </Col>
        </Row>
        {modalError && <p className="text-danger mt-2 mb-0">{modalError}</p>}
        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button variant="secondary" size="sm" onClick={handleCustomCancel}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleCustomApply}>
            Apply
          </Button>
        </div>
      </CommonModal>
    </div>
  );
};

export default DashboardFilters;

