// --- third-party packages ---
import React from 'react';
import { MdArrowForward } from 'react-icons/md';

// --- local ---
import {
  approvalRuleOf,
  ruleSentence,
  ruleShortLabel,
  sortBySequence,
  THRESHOLD_TYPE,
  userDisplayName
} from './approvalRules';
import styles from './approvalChain.module.css';

// One chip per user. Approvers are numbered steps joined by arrows, each with
// its amount rule in words ("Any amount", "500 – 10,000", "Above 100,000");
// a step with an amount rule has a dashed border because it can be skipped.
// Notifiers have no order or rule - just their names.
const ApprovalChain = ({ users, isApprover }) => {
  const sorted = sortBySequence(users);

  if (!isApprover)
    return (
      <ul className={styles.chain} aria-label="Notified users">
        {sorted.map((user) => (
          <li key={user.id ?? user.userId} className={styles.step}>
            <span className={`${styles.chip} ${styles.chipPlain}`}>
              <span className={styles.name}>{userDisplayName(user)}</span>
            </span>
          </li>
        ))}
      </ul>
    );

  return (
    <ol className={styles.chain} aria-label="Approval sequence">
      {sorted.map((user, i) => {
        const rule = approvalRuleOf(user);
        const isAlways = rule.type === THRESHOLD_TYPE.ALWAYS;
        return (
          <li key={user.id ?? user.userId} className={styles.step}>
            {i > 0 && (
              <MdArrowForward
                size={14}
                className={styles.arrow}
                aria-hidden="true"
              />
            )}
            <span
              className={`${styles.chip} ${isAlways ? '' : styles.chipConditional}`}
              title={`Step ${i + 1}: ${userDisplayName(user)} - ${ruleSentence(rule)}`}>
              <span className={styles.stepNo}>{i + 1}</span>
              <span className={styles.name}>{userDisplayName(user)}</span>
              <span
                className={`${styles.rule} ${isAlways ? styles.ruleAlways : styles.ruleConditional}`}>
                {ruleShortLabel(rule)}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default ApprovalChain;
