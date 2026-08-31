import { Badge, Card } from 'react-bootstrap';
import { MdCallSplit, MdLock, MdPerson, MdSchedule } from 'react-icons/md';

import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';

import { isMergeCommit, releaseDate, releaseNotes } from './releaseHelpers';

/**
 * One release, in the shape a standard release note takes: version and date at
 * the top, the notes as the body, and the commit it was cut from as the
 * footer.
 */
const ReleaseCard = ({ tag, isLatest = false }) => {
  const notes = releaseNotes(tag?.release?.description);
  const commit = tag?.commit;
  const date = releaseDate(tag);

  return (
    // height:auto overrides the template's own `.card { height: calc(100% - 30px) }`
    // (_ui-card.scss), which exists so a ROW of cards comes out equal-height.
    // These cards are stacked inside another card's body, where that rule
    // resolves against the parent's height and stretches each one with a large
    // empty gap under its content.
    <Card className="mb-3" style={{ height: 'auto' }}>
      <Card.Body>
        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
          <h5 className="mb-0 fw-bold">
            {tag?.release?.tag_name || tag?.name || 'Untitled release'}
          </h5>

          {isLatest && <Badge bg="success">Latest</Badge>}

          {tag?.protected && (
            <Badge
              bg="secondary"
              className="d-inline-flex align-items-center gap-1">
              <MdLock size={12} />
              Protected
            </Badge>
          )}
        </div>

        <div
          className="d-flex flex-wrap align-items-center gap-3 text-muted mb-3"
          style={{ fontSize: '0.85rem' }}>
          {date && (
            <span className="d-inline-flex align-items-center gap-1">
              <MdSchedule size={14} />
              {dateFormatter(date)}
            </span>
          )}

          {commit?.author_name && (
            <span className="d-inline-flex align-items-center gap-1">
              <MdPerson size={14} />
              {commit.author_name}
            </span>
          )}
        </div>

        {notes.length > 0 ? (
          <ul className="mb-0 ps-3">
            {notes.map((note, index) => (
              // The marker is set on the LI, not the UL: the template resets
              // `li { list-style-type: none }` directly, and a rule on the
              // element itself beats the value it would otherwise inherit from
              // its parent list.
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
          // rendering an empty card body that reads as a loading failure.
          <p className="text-muted fst-italic mb-0">
            No release notes were written for this version.
          </p>
        )}
      </Card.Body>

      {commit?.short_id && (
        <Card.Footer
          className="d-flex flex-wrap align-items-center gap-2"
          style={{ fontSize: '0.82rem' }}>
          {isMergeCommit(commit) && (
            <span className="text-muted d-inline-flex align-items-center gap-1">
              <MdCallSplit size={14} />
              merge
            </span>
          )}

          {commit?.web_url ? (
            <a
              href={commit.web_url}
              target="_blank"
              // noreferrer alongside noopener: this points at the internal
              // GitLab host, and the referrer is not its business.
              rel="noopener noreferrer"
              className="font-monospace">
              {commit.short_id}
            </a>
          ) : (
            <code>{commit.short_id}</code>
          )}

          {commit?.title && (
            <span className="text-muted text-truncate" title={commit.title}>
              {commit.title}
            </span>
          )}
        </Card.Footer>
      )}
    </Card>
  );
};

export default ReleaseCard;
