// --- third-party packages ---
import { Fragment, useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdExpandLess, MdExpandMore, MdSearch } from 'react-icons/md';

// --- local ---
import styles from '../releasedVersions.module.css';
import ReleaseHistory from './ReleaseHistory';
import StatusPill, { STATUS_META, STATUS_ORDER } from './StatusPill';
import VersionCell from './VersionCell';

export const ALL_STATUSES = 'all';

const NOT_REPORTED = {
  label: 'Not reported',
  hint: 'Server does not send deployments yet'
};

/** Why a cell is empty - never a bare dash with no reason. */
const emptyUat = (row, isEnvironmentReported) =>
  isEnvironmentReported
    ? { label: 'No release tag', hint: row.environments.uat?.branch }
    : NOT_REPORTED;

const emptyLive = (row, isEnvironmentReported) => {
  if (!isEnvironmentReported) return NOT_REPORTED;
  const live = row.environments.live;
  return live
    ? { label: 'Untagged build', hint: live.branch }
    : { label: 'No Live environment', hint: 'No deployment-prod branch' };
};

const matchesSearch = (row, term) => {
  if (!term) return true;
  const haystack = [
    row.label,
    row.environments.uat?.branch,
    row.environments.live?.branch,
    ...row.releases.flatMap((release) => [release.version, release.tagName])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(term);
};

/**
 * One row per stakeholder (= per `deployment-uat/*` branch) with what its UAT
 * and Live run - the manager's tracking sheet, kept current from the
 * repository instead of by hand. A row expands into that stakeholder's full
 * version history. The status filter is controlled by the page, which keeps
 * it in the URL so the dashboard can link straight to a filtered view.
 */
const EnvironmentMatrix = ({
  stakeholders,
  statusCounts,
  isEnvironmentReported,
  statusFilter,
  onStatusFilterChange
}) => {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(() => new Set());

  const term = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      stakeholders.filter(
        (row) =>
          (statusFilter === ALL_STATUSES || row.status === statusFilter) &&
          matchesSearch(row, term)
      ),
    [stakeholders, statusFilter, term]
  );

  const toggleRow = (key) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // Only statuses that occur get a pill - a row of zeros is noise - except
  // the active one, which a dashboard link can select even at zero.
  const filters = STATUS_ORDER.filter(
    (status) => statusCounts[status] > 0 || status === statusFilter
  );

  return (
    <section className={styles.panel} data-testid="release-matrix">
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>
            Stakeholders ({stakeholders.length})
          </h2>
          <p className={styles.panelSubtitle}>
            One per deployment-uat branch. UAT shows its newest release tag;
            Live shows the tag its deployment-prod branch carries.
          </p>
        </div>

        <label className={styles.searchBox}>
          <MdSearch aria-hidden="true" />
          <input
            type="search"
            className="form-control form-control-sm"
            placeholder="Stakeholder or version"
            aria-label="Search stakeholder or version"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="release-search"
          />
        </label>
      </div>

      <div
        className={styles.filterPills}
        role="group"
        aria-label="Filter by status">
        <button
          type="button"
          className={styles.filterPill}
          aria-pressed={statusFilter === ALL_STATUSES}
          onClick={() => onStatusFilterChange(ALL_STATUSES)}
          data-testid="release-status-filter-all">
          All
          <span className={styles.filterCount}>{stakeholders.length}</span>
        </button>
        {filters.map((status) => {
          const { label, Icon } = STATUS_META[status];
          return (
            <button
              key={status}
              type="button"
              className={styles.filterPill}
              aria-pressed={statusFilter === status}
              onClick={() => onStatusFilterChange(status)}
              data-testid={`release-status-filter-${status}`}>
              <Icon aria-hidden="true" />
              {label}
              <span className={styles.filterCount}>{statusCounts[status]}</span>
            </button>
          );
        })}
      </div>

      <div className={`odoo-table-wrap ${styles.matrixWrap}`}>
        <Table responsive className={styles.matrixTable}>
          <thead>
            <tr>
              <th scope="col">Stakeholder</th>
              <th scope="col">UAT</th>
              <th scope="col">Live</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center text-muted py-4">
                  No stakeholders match this filter.
                </td>
              </tr>
            )}

            {rows.map((row) => {
              const isOpen = expanded.has(row.key);
              const historyId = `release-history-${row.key}`;
              const { uat, live } = row.environments;

              return (
                <Fragment key={row.key}>
                  <tr data-testid={`release-row-${row.key}`}>
                    <td className={styles.stakeholderCell}>
                      <span className={styles.stakeholderName}>
                        {row.label}
                      </span>
                      {row.releases.length > 0 && (
                        <button
                          type="button"
                          className={styles.historyToggle}
                          aria-expanded={isOpen}
                          aria-controls={isOpen ? historyId : undefined}
                          onClick={() => toggleRow(row.key)}
                          data-testid="release-history-toggle">
                          {isOpen ? (
                            <MdExpandLess aria-hidden="true" />
                          ) : (
                            <MdExpandMore aria-hidden="true" />
                          )}
                          {row.releases.length}{' '}
                          {row.releases.length === 1 ? 'version' : 'versions'}
                        </button>
                      )}
                    </td>

                    <td>
                      <VersionCell
                        release={uat?.release}
                        environment={uat}
                        empty={emptyUat(row, isEnvironmentReported)}
                      />
                    </td>

                    <td>
                      <VersionCell
                        release={live?.release}
                        environment={live}
                        behind={live?.release ? row.liveBehind : 0}
                        empty={emptyLive(row, isEnvironmentReported)}
                      />
                    </td>

                    <td>
                      <StatusPill status={row.status} />
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className={styles.historyRow}>
                      <td colSpan={4} id={historyId}>
                        <ReleaseHistory stakeholder={row} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </Table>
      </div>
    </section>
  );
};

export default EnvironmentMatrix;
