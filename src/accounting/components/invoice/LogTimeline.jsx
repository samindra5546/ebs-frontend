import React from 'react';
import {
  BsPlusCircle,
  BsPencilSquare,
  BsTrash,
  BsXOctagon,
  BsCheckCircle,
  BsEye
} from 'react-icons/bs';
import { MdLocalPostOffice } from 'react-icons/md';
import { formatDateWithTime12H } from '../../utilities/acc_dateFormatter';
import useGET from '../../hooks/use-get.hook';
import { Accordion, Placeholder } from 'react-bootstrap';

import './LogTimeline.css';

// Single-item accordion, so the key is a constant rather than an index.
const ACTIVITY_LOG_KEY = 'activity-log';

const ACTION_CONFIG = {
  Created: { color: '#1abc9c', Icon: BsPlusCircle },
  Modified: { color: '#3498db', Icon: BsPencilSquare },
  Deleted: { color: '#e74c3c', Icon: BsTrash },
  Rejected: { color: '#e74c3c', Icon: BsXOctagon },
  Posted: { color: '#e67e22', Icon: MdLocalPostOffice },
  Reviewed: { color: '#9b59b6', Icon: BsEye },
  Approved: { color: '#2ecc71', Icon: BsCheckCircle }
};

export default function LogTimeline({ direction = 'vertical', url = '' }) {
  const isHorizontal = direction === 'horizontal';
  const isSmallScreen = window.innerWidth <= 900;

  const { data, isLoading } = useGET(`${url}`, null, !!url, true);
  const apiResponse = data?.data?.data || [];
  const logs = isHorizontal
    ? [...apiResponse].sort((a, b) => a?.id - b?.id)
    : apiResponse;

  // Loaded with no entries: render nothing at all rather than an accordion the
  // user can pointlessly toggle open to find empty. Same visible result as the
  // empty <div> this used to render.
  if (!isLoading && !logs?.length) return null;

  return (
    // Collapsed on mount (no defaultActiveKey) - the log is reference material,
    // not the reason anyone opens these screens, and it was pushing content
    // down. Matches PreviewInvoiceAttachments, which sits alongside it.
    // Uncontrolled on purpose: whatever the user does with it sticks.
    <Accordion className="log-timeline-accordion">
      <Accordion.Item eventKey={ACTIVITY_LOG_KEY}>
        {/* The heading used to be duplicated in both the loading and loaded
            branches below - it's the accordion's toggle now, so it lives here
            once and stays visible while the log is still loading. */}
        <Accordion.Header>
          <span className="fw-bolder fs-4">Activity Log</span>
        </Accordion.Header>

        <Accordion.Body>
          <div
            className={`flight-log-timeline ${isHorizontal && !isSmallScreen ? 'horizontal' : 'vertical'}`}>
            {isLoading ? (
              <>
                <Placeholder animation="glow">
                  <Placeholder xs={6} />
                </Placeholder>
                <Placeholder animation="glow">
                  <Placeholder xs={7} /> <Placeholder xs={4} />{' '}
                  <Placeholder xs={4} />
                  <Placeholder xs={6} /> <Placeholder xs={8} />
                </Placeholder>
              </>
            ) : (
              <ul className="timeline">
                {logs?.map((item, index) => {
                  const { color, Icon } = ACTION_CONFIG[item?.actionType] || {};

                  return (
                    <li
                      key={item?.id || index}
                      style={{ '--action-color': color }}>
                      <span className="action-icon">{Icon && <Icon />}</span>
                      <p className="log-header">
                        <strong>
                          {item?.actionType}:{' '}
                          {`\n${formatDateWithTime12H(item?.createdDate)}`}
                        </strong>
                      </p>
                      <div className="log-email">{item?.portalEmail}</div>

                      {item?.dataSource && `\nData Source: ${item?.dataSource}`}
                      {item?.sourceURL && `\nSource URL: ${item?.sourceURL}`}
                      {item?.userIPAddress &&
                        `\nUser IP: ${item?.userIPAddress}`}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}
