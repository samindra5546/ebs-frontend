// --- third-party packages ---
import { FiBookOpen, FiFileText, FiMessageSquare } from 'react-icons/fi';

// --- local ---
import styles from '../HomePage.module.css';

// Placeholder content - nothing here is wired up yet, so the items are plain
// text rather than links or buttons (nothing to focus, nothing to click).
const HELP_ITEMS = [
  {
    key: 'user-guide',
    Icon: FiBookOpen,
    tint: 'tile-tint-blue',
    title: 'User guide',
    text: 'How to use this module, step by step'
  },
  {
    key: 'support-ticket',
    Icon: FiMessageSquare,
    tint: 'tile-tint-green',
    title: 'Raise a support ticket',
    text: 'Report an issue or ask for a change'
  },
  {
    key: 'release-notes',
    Icon: FiFileText,
    tint: 'tile-tint-orange',
    title: 'Release notes',
    text: 'What is new in this system'
  }
];

const NeedHelp = () => (
  <section
    className={`${styles.card} ${styles.panel}`}
    aria-labelledby="landing-help-title"
    data-testid="landing-help">
    <h2 id="landing-help-title" className={styles.panelTitle}>
      Need help?
    </h2>
    <ul className={styles.plainList}>
      {HELP_ITEMS.map(({ key, Icon, tint, title, text }) => (
        <li key={key} className={styles.helpItem}>
          <span
            className={`odoo-app-tile-icon odoo-app-tile-icon--${tint} ${styles.roundIcon}`}
            aria-hidden="true">
            <Icon />
          </span>
          <span>
            <span className={`d-block ${styles.helpTitle}`}>{title}</span>
            <span className={`d-block ${styles.helpText}`}>{text}</span>
          </span>
        </li>
      ))}
    </ul>
  </section>
);

export default NeedHelp;
