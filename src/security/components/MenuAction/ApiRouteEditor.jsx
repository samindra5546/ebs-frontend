// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { MdClose, MdSearch } from 'react-icons/md';

// --- local ---
import {
  buildRouteOwners,
  mergeRoutes,
  routeKey,
  splitRoutePrefix,
  splitRoutes
} from './apiRoutes';
import styles from './menuAction.module.css';

// The filter only earns its space once the list stops fitting at a glance.
const FILTER_FROM = 8;

const previewList = (routes, max = 3) =>
  routes.length > max
    ? `${routes.slice(0, max).join(', ')} and ${routes.length - max} more`
    : routes.join(', ');

const describeAdded = (added, skipped) => {
  const parts = [];

  if (added.length === 1) parts.push(`Added ${added[0]}`);
  if (added.length > 1) parts.push(`Added ${added.length} routes`);
  if (skipped.length) {
    parts.push(`Already in the list, skipped: ${previewList(skipped)}`);
  }

  return {
    tone: skipped.length ? 'warning' : 'success',
    text: parts.join(' · ')
  };
};

/**
 * The API routes of one menu action, edited as a list rather than one long
 * comma-separated string. Controlled: `value` is an array of routes and
 * `onChange` receives the next array - the form joins it back into the
 * string the backend stores.
 *
 * A route can only be in the list once (case-insensitive, see `routeKey`):
 * typing or pasting one that is already there is skipped and said so. A route
 * that another action of the same menu also grants is marked "Also in ...",
 * since that is the other way the same route ends up repeated.
 */
const ApiRouteEditor = ({
  value,
  onChange,
  inputRef,
  otherActions = [],
  notice = null,
  invalid = false,
  disabled = false
}) => {
  const routes = Array.isArray(value) ? value : [];

  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState('');
  const [feedback, setFeedback] = useState(null);
  // One-step undo for anything that removes or reorders routes.
  const [undoRoutes, setUndoRoutes] = useState(null);

  const owners = useMemo(() => buildRouteOwners(otherActions), [otherActions]);

  const addFrom = (text) => {
    const incoming = splitRoutes(text);
    if (!incoming.length) return;

    const { routes: next, added, skipped } = mergeRoutes(routes, incoming);
    if (added.length) onChange(next);
    setUndoRoutes(null);
    setFeedback(describeAdded(added, skipped));
  };

  const replaceWithUndo = (next, text) => {
    setUndoRoutes(routes);
    onChange(next);
    setFeedback({ tone: 'muted', text });
  };

  // Also runs on blur, so a route typed but never "added" is not silently
  // lost when the user goes straight for Save.
  const commitDraft = () => {
    if (!draft.trim()) return;
    addFrom(draft);
    setDraft('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
      // Enter would otherwise submit the whole form.
      event.preventDefault();
      commitDraft();
    }
  };

  // A single route pastes into the box like any text. A list goes straight
  // into the table - a single-line input would strip its line breaks and
  // glue the routes together.
  const handlePaste = (event) => {
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (splitRoutes(pasted).length < 2) return;

    event.preventDefault();
    addFrom(pasted);
  };

  const removeAt = (index) =>
    replaceWithUndo(
      routes.filter((_, i) => i !== index),
      `Removed ${routes[index]}`
    );

  const sortRoutes = () =>
    replaceWithUndo(
      [...routes].sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: 'base' })
      ),
      'Sorted A-Z'
    );

  const clearAll = () =>
    replaceWithUndo([], `Removed all ${routes.length} routes`);

  const undo = () => {
    onChange(undoRoutes);
    setUndoRoutes(null);
    setFeedback(null);
  };

  const showFilter = routes.length >= FILTER_FROM;
  // A filter typed while the box was visible must not keep hiding rows
  // after enough removals hide the box itself.
  const activeFilter = showFilter ? filter.trim().toLowerCase() : '';
  const visibleRows = routes
    .map((route, index) => ({ route, index }))
    .filter(
      ({ route }) => !activeFilter || route.toLowerCase().includes(activeFilter)
    );

  return (
    <div className={styles.editor} data-testid="menu-action-routes">
      {notice && <div className={styles.notice}>{notice}</div>}

      <div className="d-flex gap-2">
        <Form.Control
          ref={inputRef}
          value={draft}
          disabled={disabled}
          isInvalid={invalid}
          autoComplete="off"
          spellCheck={false}
          placeholder="Type a route and press Enter, or paste several at once"
          aria-label="Add API route"
          data-testid="menu-action-route-input"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={commitDraft}
        />
        <Button
          type="button"
          variant="primary"
          disabled={disabled || !draft.trim()}
          data-testid="menu-action-route-add"
          onClick={commitDraft}>
          Add
        </Button>
      </div>

      <div
        className={`${styles.message} ${styles[feedback?.tone] ?? ''}`}
        aria-live="polite"
        data-testid="menu-action-route-feedback">
        {feedback?.text && <span>{feedback.text}</span>}
        {feedback?.text && undoRoutes && (
          <button type="button" className={styles.linkButton} onClick={undo}>
            Undo
          </button>
        )}
      </div>

      {routes.length > 0 ? (
        <>
          <div className={styles.toolbar}>
            <span className={styles.count}>
              {routes.length} {routes.length === 1 ? 'route' : 'routes'}
            </span>

            {showFilter && (
              <div className={styles.filter}>
                <MdSearch className={styles.filterIcon} aria-hidden="true" />
                <Form.Control
                  size="sm"
                  type="search"
                  value={filter}
                  placeholder="Filter routes"
                  aria-label="Filter routes"
                  onChange={(event) => setFilter(event.target.value)}
                  onKeyDown={(event) =>
                    event.key === 'Enter' && event.preventDefault()
                  }
                />
              </div>
            )}

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.linkButton}
                disabled={disabled || routes.length < 2}
                onClick={sortRoutes}>
                Sort A-Z
              </button>
              <button
                type="button"
                className={`${styles.linkButton} ${styles.linkDanger}`}
                disabled={disabled}
                onClick={clearAll}>
                Clear all
              </button>
            </div>
          </div>

          <ol className={styles.list} data-testid="menu-action-route-list">
            {visibleRows.map(({ route, index }) => {
              const [prefix, rest] = splitRoutePrefix(route);
              const sharedWith = owners.get(routeKey(route));

              return (
                <li
                  key={routeKey(route)}
                  className={styles.row}
                  data-testid="menu-action-route">
                  <span className={styles.index}>{index + 1}</span>
                  <span className={styles.route}>
                    {prefix && <span className={styles.prefix}>{prefix}</span>}
                    {rest}
                  </span>
                  {sharedWith && (
                    <span
                      className={styles.shared}
                      title={`Also granted by: ${sharedWith.join(', ')}`}>
                      Also in {sharedWith.join(', ')}
                    </span>
                  )}
                  <button
                    type="button"
                    className={styles.remove}
                    title="Remove"
                    aria-label={`Remove ${route}`}
                    disabled={disabled}
                    onClick={() => removeAt(index)}>
                    <MdClose size="1.1em" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
            {visibleRows.length === 0 && (
              <li className={styles.empty}>
                No route matches {`"${filter}"`}.
              </li>
            )}
          </ol>
        </>
      ) : (
        <div className={styles.empty}>
          No routes yet. Type one above and press Enter, or paste a whole list.
        </div>
      )}
    </div>
  );
};

export default ApiRouteEditor;
