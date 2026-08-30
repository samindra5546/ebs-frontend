import { OverlayTrigger, Popover } from 'react-bootstrap';
import useCompanyBranding from '../hooks/useCompanyBranding';

const DEFAULT_COMPANY_NAME = 'USB-Matrix';
const SUPPORT_MESSAGE = 'Support available 24x7 at @+8801313-767716';

const supportPopover = (
  <Popover id="usb-matrix-support-popover">
    <Popover.Body>{SUPPORT_MESSAGE}</Popover.Body>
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
