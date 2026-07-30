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
import { Placeholder } from 'react-bootstrap';

import './LogTimeline.css';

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

  return (
    <div
      className={`flight-log-timeline ${isHorizontal && !isSmallScreen ? 'horizontal' : 'vertical'}`}>
      {isLoading ? (
        <>
          <div className="fw-bolder fs-4 mb-3"> Activity Log</div>
          <Placeholder animation="glow">
            <Placeholder xs={6} />
          </Placeholder>
          <Placeholder animation="glow">
            <Placeholder xs={7} /> <Placeholder xs={4} /> <Placeholder xs={4} />
            <Placeholder xs={6} /> <Placeholder xs={8} />
          </Placeholder>
        </>
      ) : (
        <>
          {logs?.length > 0 && (
            <>
              <span className="fw-bolder fs-4"> Activity Log</span>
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
            </>
          )}
        </>
      )}
    </div>
  );
}
