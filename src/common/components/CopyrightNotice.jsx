import { OverlayTrigger, Popover } from 'react-bootstrap';
import { MdSupportAgent } from 'react-icons/md';
import useCompanyBranding from '../hooks/useCompanyBranding';

const DEFAULT_COMPANY_NAME = 'USB-Matrix';
const SUPPORT_PHONE = '+8801313-767716';

const supportPopover = (
  <Popover id="usb-matrix-support-popover" className="usb-support-popover">
    <Popover.Body>
      <span className="usb-support-popover__icon">
        <MdSupportAgent size="1.5em" />
      </span>
      <span className="usb-support-popover__details">
        <span className="usb-support-popover__label">
          24x7 Support
          <span className="usb-support-popover__status-dot" />
        </span>
        <span className="usb-support-popover__phone">{SUPPORT_PHONE}</span>
      </span>
    </Popover.Body>
  </Popover>
);

const CopyrightNotice = ({ dynamic = false }) => {
  const { companyName } = useCompanyBranding();
  const displayName =
    dynamic && companyName ? companyName : DEFAULT_COMPANY_NAME;

  return (
    <div className="col-lg-12 copyright-notice">
      <span className="copyright-notice__text">
        Copyright © {new Date().getFullYear()}{' '}
        <OverlayTrigger
          trigger={['hover', 'focus']}
          placement="top"
          overlay={supportPopover}>
          <span tabIndex={0} className="usb-matrix-brand">
            {displayName}
          </span>
        </OverlayTrigger>
        . All rights reserved.
      </span>
    </div>
  );
};

export default CopyrightNotice;
