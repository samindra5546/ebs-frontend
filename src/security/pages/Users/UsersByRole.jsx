// --- third-party packages ---
import React, { useId, useMemo, useState } from 'react';
import { MdChevronRight, MdExpandMore } from 'react-icons/md';

// --- other modules ---
import CommonTable from '@accounting/components/common/CommonTable';

// --- local ---
import styles from './UsersByRole.module.css';

const NO_ROLE_KEY = 'no-role';
const NO_ROLE_LABEL = 'No role';

const byName = (a, b) =>
  (a?.userName ?? '').localeCompare(b?.userName ?? '', undefined, {
    sensitivity: 'base'
  });

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/**
 * Users grouped by role: roles A-Z with "No role" last, users A-Z inside
 * each. Keyed by roleId, so two roles that happen to share a name stay apart.
 */
export const groupUsersByRole = (users = []) => {
  const groups = new Map();
  users.forEach((user) => {
    const key = user?.roleId || user?.roleName || NO_ROLE_KEY;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: user?.roleName || NO_ROLE_LABEL,
        isNoRole: key === NO_ROLE_KEY,
        users: []
      });
    }
    groups.get(key).users.push(user);
  });

  return [...groups.values()]
    .map((group) => ({
      ...group,
      users: [...group.users].sort(byName),
      inactiveCount: group.users.filter((user) => !user?.isActive).length
    }))
    .sort(
      (a, b) =>
        Number(a.isNoRole) - Number(b.isNoRole) ||
        a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })
    );
};

const UsersByRole = ({
  users = [],
  totalRecords = 0,
  isLoading,
  headings,
  actionIcons,
  highlightedRow
}) => {
  const baseId = useId();
  const [collapsedKeys, setCollapsedKeys] = useState(() => new Set());

  const groups = useMemo(() => groupUsersByRole(users), [users]);

  // Nothing to group yet: the table's own skeleton / "no data" row.
  if (isLoading || !groups.length) {
    return (
      <CommonTable
        headings={headings}
        data={[]}
        isLoading={isLoading}
        actionIcons={actionIcons}
        page={0}
        size={0}
        testId="user-group-table"
      />
    );
  }

  const toggleGroup = (key) =>
    setCollapsedKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const isAllExpanded = collapsedKeys.size === 0;
  const isAllCollapsed = groups.every((group) => collapsedKeys.has(group.key));

  return (
    <div data-testid="user-role-groups">
      <div className={styles.summary} data-testid="user-role-summary">
        <span>
          {plural(users.length, 'user')} in {plural(groups.length, 'role')}
          {/* Only when the backend returned fewer rows than it counted. */}
          {totalRecords > users.length && (
            <span className={styles.partial}>
              {' '}
              (loaded {users.length} of {totalRecords})
            </span>
          )}
        </span>
        <span className={styles.summaryActions}>
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => setCollapsedKeys(new Set())}
            disabled={isAllExpanded}
            data-testid="user-role-expand-all">
            Expand all
          </button>
          <button
            type="button"
            className={styles.linkButton}
            onClick={() =>
              setCollapsedKeys(new Set(groups.map((group) => group.key)))
            }
            disabled={isAllCollapsed}
            data-testid="user-role-collapse-all">
            Collapse all
          </button>
        </span>
      </div>

      {groups.map((group, index) => {
        const isCollapsed = collapsedKeys.has(group.key);
        const bodyId = `${baseId}-role-${index}`;
        return (
          <section
            key={group.key}
            className={styles.group}
            data-testid="user-role-group"
            data-role-id={group.key}>
            <button
              type="button"
              className={styles.groupHeader}
              onClick={() => toggleGroup(group.key)}
              aria-expanded={!isCollapsed}
              aria-controls={bodyId}
              data-testid="user-role-group-toggle">
              {isCollapsed ? (
                <MdChevronRight className={styles.chevron} aria-hidden="true" />
              ) : (
                <MdExpandMore className={styles.chevron} aria-hidden="true" />
              )}
              <span
                className={`${styles.groupTitle}${group.isNoRole ? ` ${styles.groupTitleMuted}` : ''}`}>
                {group.label}
              </span>
              <span className={styles.count}>
                {plural(group.users.length, 'user')}
              </span>
              {group.inactiveCount > 0 && (
                <span className={styles.inactive}>
                  {group.inactiveCount} inactive
                </span>
              )}
            </button>

            {!isCollapsed && (
              <div id={bodyId} className={styles.groupBody}>
                <CommonTable
                  headings={headings}
                  data={group.users}
                  isLoading={false}
                  actionIcons={actionIcons}
                  // Unpaginated: every user of the role, SL from 1.
                  page={0}
                  size={0}
                  highlightedRow={highlightedRow}
                  testId="user-group-table"
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};

export default UsersByRole;
