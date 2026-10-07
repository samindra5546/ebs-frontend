// --- third-party packages ---
import { Fragment, useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdExpandLess, MdExpandMore, MdSearch } from 'react-icons/md';

// --- local ---
import { ENVIRONMENT, ENVIRONMENT_LABEL } from '../releaseModel';
import styles from '../releasedVersions.module.css';
import ReleaseHistory from './ReleaseHistory';
import StatusPill, { STATUS_META, STATUS_ORDER } from './StatusPill';
import VersionCell from './VersionCell';

const ALL = 'all';

/** Why an environment cell is empty - never a bare dash with no reason. */
const emptyEnvironment = (row, environment, isEnvironmentReported) => {
  const label = ENVIRONMENT_LABEL[environment];
  const deployment = row.environments[environment];

  if (!isEnvironmentReported) {
    return {
      label: 'Not reported',
      hint: 'Server does not send deployments yet'
    };
  }
  if (!deployment) return { label: `No ${label} environment` };
  return { label: 'Untagged build', hint: deployment.branch };
};

const matchesSearch = (row, term) => {
  if (!term) return true;
  const haystack = [
    row.label,
    row.namespace,
    ...row.releases.flatMap((release) => [release.version, release.tagName])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(term);
};

/**
 * The stakeholder x environment grid - the manager's tracking sheet, kept
 * current from the repository instead of by hand. One row per stakeholder;
 * QA / UAT / Live cells show what each environment runs, and a row expands
 * into that stakeholder's full version history.
 */
const EnvironmentMatrix = ({
  stakeholders,
  statusCounts,
  isEnvironmentReported
}) => {
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(() => new Set());

  const term = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      stakeholders.filter(
        (row) =>
          (statusFilter === ALL || row.status === statusFilter) &&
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

  // Only statuses that actually occur get a pill - a row of zeros is noise.
  const filters = STATUS_ORDER.filter((status) => statusCounts[status] > 0);

  return (
    <section className={styles.panel} data-testid="release-matrix">
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>Deployment status</h2>
          <p className={styles.panelSubtitle}>
            What each stakeholder runs in QA, UAT and Live. QA lists every
            tagged version; UAT and Live show the version their branch is on.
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
          aria-pressed={statusFilter === ALL}
          onClick={() => setStatusFilter(ALL)}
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
              onClick={() => setStatusFilter(status)}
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
              <th scope="col">QA · latest tag</th>
              <th scope="col">UAT</th>
              <th scope="col">Live</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  No stakeholders match this filter.
                </td>
              </tr>
            )}

            {rows.map((row) => {
              const isOpen = expanded.has(row.key);
              const historyId = `release-history-${row.key}`;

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
                        release={row.latest}
                        empty={{ label: 'No tagged release' }}
                      />
                    </td>

                    {[ENVIRONMENT.UAT, ENVIRONMENT.LIVE].map((environment) => (
                      <td key={environment}>
                        <VersionCell
                          release={row.environments[environment]?.release}
                          behind={row.behind[environment]}
                          empty={emptyEnvironment(
                            row,
                            environment,
                            isEnvironmentReported
                          )}
                        />
                      </td>
                    ))}

                    <td>
                      <StatusPill status={row.status} />
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className={styles.historyRow}>
                      <td colSpan={5} id={historyId}>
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
