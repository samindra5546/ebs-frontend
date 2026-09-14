import { useContext } from 'react';
import { Accordion, Badge } from 'react-bootstrap';
import AccordionContext from 'react-bootstrap/AccordionContext';
import {
  MdAdd,
  MdCallSplit,
  MdLock,
  MdPerson,
  MdRemove,
  MdSchedule
} from 'react-icons/md';

import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';

import './releasedVersions.css';

import {
  isMergeCommit,
  releaseDate,
  releaseNotes,
  releaseVersionLabel
} from './releaseHelpers';

/**
 * One release, in the shape a standard release note takes: version and date at
 * the top, the notes as the body, and the commit it was cut from as the
 * footer.
 */
/**
 * Open/close indicator, rendered as a real icon.
 *
 * Reads the open state from AccordionContext rather than taking a prop, so it
 * stays correct however the item was toggled - clicking the header, or the
 * `defaultActiveKey` that opens each stream's newest release on arrival.
 */
const ToggleIcon = ({ eventKey }) => {
  const { activeEventKey } = useContext(AccordionContext);
  const isOpen = activeEventKey === eventKey;

  return isOpen ? (
    <MdRemove size={18} className="flex-shrink-0" />
  ) : (
    <MdAdd size={18} className="flex-shrink-0" />
  );
};

const ReleaseCard = ({ tag, isLatest = false }) => {
  const notes = releaseNotes(tag?.release?.description);
  const commit = tag?.commit;
  const date = releaseDate(tag);

  return (
    <Accordion
      // Each release is its own Accordion rather than all of them sharing one,
      // so opening a second release does not close the first.
      //
      // Every card starts CLOSED, including the newest. Auto-expanding the
      // latest was fine when the page was one stream, but tags are grouped per
      // namespace now - that would open one card per group, and the point of
      // the grouped list is to scan the version/date/author rows, which stay
      // visible while collapsed. Uncommenting the line below restores it.
      // defaultActiveKey={isLatest ? '0' : undefined}
      className="mb-3 release-accordion">
      <Accordion.Item eventKey="0">
        {/* Everything in here stays on screen while collapsed - version, when
            it shipped, and who cut it - so the list is scannable without
            opening anything. The notes and the commit go in the body. */}
        <Accordion.Header>
          <div className="d-flex flex-wrap align-items-center gap-2 gap-md-3 w-100 pe-2">
            {/* A span, not an <h5>: Accordion.Header already renders an <h2>
                wrapping a <button>, and nesting a heading inside a button is
                invalid and reads badly to a screen reader. */}
            <span className="fs-5 fw-bold">{releaseVersionLabel(tag)}</span>

            {isLatest && <Badge bg="success">Latest</Badge>}

            {tag?.protected && (
              <Badge
                bg="danger"
                className="d-inline-flex align-items-center gap-1">
                <MdLock size={12} />
                Protected
              </Badge>
            )}

            {date && (
              <span
                className="d-inline-flex align-items-center gap-1 text-muted"
                style={{ fontSize: '0.85rem' }}>
                <MdSchedule size={14} />
                {dateFormatter(date)}
              </span>
            )}

            {commit?.author_name && (
              <span
                className="d-inline-flex align-items-center gap-1 text-muted"
                style={{ fontSize: '0.85rem' }}>
                <MdPerson size={14} />
                {commit.author_name}
              </span>
            )}

            {/* ms-auto pushes it to the right edge, where the template's own
                indicator used to sit. */}
            <span className="ms-auto d-inline-flex align-items-center">
              <ToggleIcon eventKey="0" />
            </span>
          </div>
        </Accordion.Header>

        <Accordion.Body>
          {notes.length > 0 ? (
            <ul className="mb-0 ps-3">
              {notes.map((note, index) => (
                // The marker is set on the LI, not the UL: the template resets
                // `li { list-style-type: none }` directly, and a rule on the
                // element itself beats the value it would otherwise inherit
                // from its parent list.
                <li
                  key={index}
                  className="mb-1"
                  style={{ listStyleType: 'disc' }}>
                  {note}
                </li>
              ))}
            </ul>
          ) : (
            // A tag can legitimately carry no notes - say so rather than
            // rendering an empty body that reads as a loading failure.
            <p className="text-muted fst-italic mb-0">
              No release notes were written for this version.
            </p>
          )}

          {commit?.short_id && (
            // Was the Card.Footer before this became an accordion; kept as a
            // ruled-off strip so it still reads as metadata under the notes
            // rather than as another note.
            <div
              className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-2 border-top"
              style={{ fontSize: '0.82rem' }}>
              {isMergeCommit(commit) && (
                <span className="text-muted d-inline-flex align-items-center gap-1">
                  <MdCallSplit size={14} />
                  merge
                </span>
              )}

              {commit?.title && (
                <span className="text-muted text-truncate" title={commit.title}>
                  {commit.title}
                </span>
              )}
            </div>
          )}
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
};

export default ReleaseCard;
