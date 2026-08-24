import { OverlayTrigger, Popover } from 'react-bootstrap';
import useCompanyBranding from '../hooks/useCompanyBranding';

const SUPPORT_MESSAGE = 'Support available 24x7 at @+8801313-767716';

const supportPopover = (
  <Popover id="usb-matrix-support-popover">
    <Popover.Body>{SUPPORT_MESSAGE}</Popover.Body>
  </Popover>
);

export const UsbMatrixBrand = ({ className = '' }) => {
  const { companyName } = useCompanyBranding();

  return (
    <OverlayTrigger
      trigger={['hover', 'focus']}
      placement="top"
      overlay={supportPopover}>
      <span tabIndex={0} className={`usb-matrix-brand ${className}`}>
        {companyName || 'USB-Matrix'} {new Date().getFullYear()}
      </span>
    </OverlayTrigger>
  );
};

/**
 * Single source for the app copyright line.
 * variant="auth"   — centered notice used on Login / SetupAuthenticator /
 *                    ChangeDefaultPassword
 * variant="footer" — in-app footer line
 */
const CopyrightNotice = ({ variant = 'auth' }) =>
  variant === 'footer' ? (
    <p>
      {/* Copyright © Designed &amp; Developed by <UsbMatrixBrand /> */}
      Copyright © Designed &amp; Developed by USB-Matrix.
    </p>
  ) : (
    <div className="col-lg-12 text-center copyright-notice">
      <span>
        {/* © Copyright by <UsbMatrixBrand className="text-primary fw-bold" />. All */}
        © Copyright by USB-Matrix. All rights reserved.
      </span>
    </div>
  );

export default CopyrightNotice;
