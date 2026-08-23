import { Col, Row } from 'react-bootstrap';

import CommonTable from '@accounting/components/common/CommonTable';

/**
 * The side-by-side bucket tables shared by the Role Wise and User Wise tabs.
 *
 * Both tabs render exactly the same thing - two tables split by whether a GL
 * came from the parent source or from the wider chart of accounts, with a
 * checkbox per row editing `hasAccess`. Only the bucket TITLES and which flag
 * does the splitting differ, and both of those are decided by the caller, which
 * passes the rows already bucketed.
 *
 * Kept at module level rather than nested in a tab: a component declared inside
 * another component's body is a new type on every render, so React unmounts and
 * remounts the whole subtree - which would blow away the in-table search box's
 * text on each keystroke.
 */

/**
 * Select-all is deliberately per bucket. The update endpoints keep the two
 * sources in separate id arrays, so one global select-all would grant access
 * across both at once and hide which source each grant came from.
 */
const buildHeadings = ({
  bucketRows,
  isEditMode,
  checkedGlIds,
  setCheckedGlIds
}) => {
  const bucketIds = (bucketRows ?? []).map((gl) => gl?.id).filter(Boolean);
  const allChecked =
    bucketIds.length > 0 && bucketIds.every((id) => checkedGlIds.has(id));

  const toggleBucket = () => {
    setCheckedGlIds((prev) => {
      const next = new Set(prev);
      bucketIds.forEach((id) => {
        if (allChecked) next.delete(id);
        else next.add(id);
      });
      return next;
    });
  };

  const toggleGl = (glId) => {
    setCheckedGlIds((prev) => {
      const next = new Set(prev);
      if (next.has(glId)) next.delete(glId);
      else next.add(glId);
      return next;
    });
  };

  return [
    {
      label: isEditMode ? (
        <input
          type="checkbox"
          className="form-check-input"
          checked={allChecked}
          onChange={toggleBucket}
          title="Select all in this table"
          aria-label="Select all GL accounts in this table"
        />
      ) : (
        ''
      ),
      key: 'id',
      className: 'text-center',
      style: { width: '3rem' },
      render: (_value, item) => (
        <input
          type="checkbox"
          className="form-check-input"
          // View mode lists only rows access is already granted for, so the
          // box is a status marker rather than a control.
          checked={isEditMode ? checkedGlIds.has(item?.id) : true}
          disabled={!isEditMode}
          onChange={() => toggleGl(item?.id)}
          aria-label={`Grant access to ${item?.name}`}
        />
      )
    },
    { label: 'GL Name', key: 'name' },
    { label: 'Account No', key: 'accountNo' },
    { label: 'Account Type', key: 'accTypeName', className: 'text-center' }
  ];
};

const AccessBucketTables = ({
  buckets = [],
  isEditMode = false,
  checkedGlIds = new Set(),
  setCheckedGlIds = () => null,
  isFetching = false
}) => {
  return (
    <Row className="g-3">
      {buckets.map((bucket) => {
        // View mode shows only what is already granted; edit mode shows the
        // whole bucket so access can be added as well as removed.
        const rows = isEditMode
          ? (bucket?.rows ?? [])
          : (bucket?.rows ?? []).filter((gl) => gl?.hasAccess);

        return (
          <Col lg={6} key={bucket?.key}>
            <div className="card h-100">
              <div className="card-header py-2">
                <h6 className="mb-0 fw-bold">
                  {bucket?.title}{' '}
                  <span className="text-muted fw-normal">({rows.length})</span>
                </h6>
              </div>
              <div className="card-body p-2">
                <CommonTable
                  headings={buildHeadings({
                    bucketRows: bucket?.rows ?? [],
                    isEditMode,
                    checkedGlIds,
                    setCheckedGlIds
                  })}
                  data={rows}
                  isLoading={isFetching}
                  disablePagination={true}
                  enableSearch={true}
                  page={1}
                  size={rows?.length || 1}
                />
              </div>
            </div>
          </Col>
        );
      })}
    </Row>
  );
};

export default AccessBucketTables;
