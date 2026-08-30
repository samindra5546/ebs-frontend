import { useRef, useState } from 'react';
import { OverlayTrigger, Popover } from 'react-bootstrap';
import { MdSupportAgent } from 'react-icons/md';
import useCompanyBranding from '../hooks/useCompanyBranding';

const DEFAULT_COMPANY_NAME = 'USB-Matrix';
const SUPPORT_PHONE = '+8801313-767716';

const CopyrightNotice = ({ dynamic = false }) => {
  const { companyName } = useCompanyBranding();
  const [showSupport, setShowSupport] = useState(false);
  const hideTimer = useRef(null);

  const open = () => {
    clearTimeout(hideTimer.current);
    setShowSupport(true);
  };

  const close = () => {
    hideTimer.current = setTimeout(() => setShowSupport(false), 250);
  };

  const displayName =
    dynamic && companyName ? companyName : DEFAULT_COMPANY_NAME;

  const supportPopover = (
    <Popover
      id="usb-matrix-support-popover"
      className="usb-support-popover"
      onMouseEnter={open}
      onMouseLeave={close}>
      <Popover.Body>
        <span className="usb-support-popover__icon">
          <MdSupportAgent size="1.5em" />
        </span>
        <span className="usb-support-popover__details">
          <span className="usb-support-popover__label">
            {'24x7 Support'}
            <span className="usb-support-popover__status-dot" />
          </span>
          <span className="usb-support-popover__phone">{SUPPORT_PHONE}</span>
        </span>
      </Popover.Body>
    </Popover>
  );

  return (
    <div className="col-lg-12 copyright-notice">
      <span className="copyright-notice__text">
        Copyright © {new Date().getFullYear()}{' '}
        <OverlayTrigger placement="top" show={showSupport} overlay={supportPopover}>
          <span
            tabIndex={0}
            className="usb-matrix-brand"
            onMouseEnter={open}
            onMouseLeave={close}
            onFocus={open}
            onBlur={close}>
            {displayName}
          </span>
        </OverlayTrigger>
        . All rights reserved.
      </span>
    </div>
  );
};

export default CopyrightNotice;
