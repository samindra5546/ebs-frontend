// --- third-party packages ---
import { Fragment } from 'react';

// --- @reconciliation module ---
import { BUCKET_CODE } from '@reconciliation/Utils/bankReconLines';
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

/**
 * Chip colours - green for a condition that agrees / exists, red for one that
 * differs / is missing, grey for "no rule". Tints over the card with
 * `--text-main` text, so both themes read.
 */
const TONE_STYLE = {
  agree: {
    border: '1px solid var(--success)',
    backgroundColor: 'color-mix(in srgb, var(--success) 15%, var(--card-bg))'
  },
  differ: {
    border: '1px solid var(--danger)',
    backgroundColor: 'color-mix(in srgb, var(--danger) 15%, var(--card-bg))'
  },
  neutral: {
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--table-row-muted-bg)'
  }
};

const CHIP_STYLE = {
  display: 'inline-block',
  padding: '0.05rem 0.5rem',
  borderRadius: '1rem',
  fontWeight: 600,
  color: 'var(--text-main)',
  whiteSpace: 'nowrap'
};

const agree = (label) => ({ label, tone: 'agree' });
const differ = (label) => ({ label, tone: 'differ' });
const neutral = (label) => ({ label, tone: 'neutral' });
const anyOf = (...terms) => ({ anyOf: terms });

/**
 * How the matcher puts a line in each bucket (user, 2026-10-14). Terms are
 * joined by "+"; an `anyOf` group reads "( a OR b )". Keyed by the Buckets
 * enum CODE. The hardcoded tabs (Carried Items, Reconciliation Summary) have
 * no rule and no entry.
 */
const BUCKET_RULES = {
  [BUCKET_CODE.MATCH]: {
    terms: [
      agree('Reference same'),
      agree('Amount same'),
      agree('Direction same')
    ],
    meaning: 'All three agree.'
  },
  [BUCKET_CODE.MISMATCHED]: {
    terms: [
      agree('Reference same'),
      anyOf(differ('Amount differs'), differ('Direction differs'))
    ],
    meaning: 'The reference was found, but the rest did not line up.'
  },
  [BUCKET_CODE.BANK_SIDE_FINDING]: {
    terms: [agree('Bank line exists'), differ('Reference not in the GL')],
    meaning: 'The bank shows it; our books do not.'
  },
  [BUCKET_CODE.GL_SIDE_FINDING]: {
    terms: [
      agree('GL entry exists'),
      differ('Reference not on the bank statement'),
      agree('Entry date within the period')
    ],
    meaning: 'Our books show it; the bank has not yet.'
  },
  [BUCKET_CODE.AWAITING]: {
    terms: [neutral('No matching rule')],
    meaning:
      'The matcher never puts a line here - a person moves it from Findings - Bank Side with Mark Awaiting.'
  }
};

const Chip = ({ term }) => (
  <span style={{ ...CHIP_STYLE, ...TONE_STYLE[term.tone] }}>{term.label}</span>
);

const Joiner = ({ children }) => (
  <span className="text-muted fw-bold">{children}</span>
);

/**
 * "How lines get here" above a bucket tab: the matcher's rule for that bucket
 * as chips, then what it means. Renders nothing for a code without a rule.
 */
const BucketRuleNote = ({ code }) => {
  const rule = BUCKET_RULES[code];
  if (!rule) return null;

  return (
    <div
      className="rounded py-2 px-3 fs-12 mb-3"
      style={noteStyle('info')}
      data-testid="bank-bucket-rule"
      data-bucket={code}>
      <div className="d-flex flex-wrap align-items-center gap-2">
        <span className="fw-bold">How lines get here:</span>
        {rule.terms.map((term, index) => (
          <Fragment key={term.label ?? `group-${index}`}>
            {index > 0 && <Joiner>+</Joiner>}
            {term.anyOf ? (
              <span className="d-inline-flex flex-wrap align-items-center gap-1">
                <Joiner>(</Joiner>
                {term.anyOf.map((option, optionIndex) => (
                  <Fragment key={option.label}>
                    {optionIndex > 0 && <Joiner>OR</Joiner>}
                    <Chip term={option} />
                  </Fragment>
                ))}
                <Joiner>)</Joiner>
              </span>
            ) : (
              <Chip term={term} />
            )}
          </Fragment>
        ))}
      </div>
      <div className="mt-1">&rarr; {rule.meaning}</div>
    </div>
  );
};

export default BucketRuleNote;
