// --- third-party packages ---
import React from 'react';
import { MdBadge } from 'react-icons/md';

// --- local ---
import styles from './RoleBadge.module.css';

/**
 * A user's role as an outlined pill. Outlined on purpose: the filled
 * `.odoo-badge` pills mean a status (Active / Inactive), and a role must not
 * read as one. Renders nothing without a role name.
 */
const RoleBadge = ({ roleName, testId = 'user-role-badge' }) =>
  roleName ? (
    <span className={styles.badge} data-testid={testId} title="Role">
      <MdBadge className={styles.icon} aria-hidden="true" />
      {roleName}
    </span>
  ) : null;

export default RoleBadge;
