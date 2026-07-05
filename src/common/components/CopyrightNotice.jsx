import { OverlayTrigger, Popover } from 'react-bootstrap';

const SUPPORT_MESSAGE = 'Support available 24x7 at @+8801313-767716';

const supportPopover = (
  <Popover id="usb-matrix-support-popover">
    <Popover.Body>{SUPPORT_MESSAGE}</Popover.Body>
  </Popover>
);

export const UsbMatrixBrand = ({ className = '' }) => (
  <OverlayTrigger
    trigger={['hover', 'focus']}
    placement="top"
    overlay={supportPopover}>
    <span tabIndex={0} className={`usb-matrix-brand ${className}`}>
      USB-Matrix {new Date().getFullYear()}
    </span>
  </OverlayTrigger>
);

/**
 * Single source for the app copyright line.
 * variant="auth"   — centered notice used on Login / SetupAuthenticator /
 *                    ChangeDefaultPassword
 * variant="footer" — in-app footer line
 */
const CopyrightNotice = ({ variant = 'auth' }) =>
  variant === 'footer' ? (
    <p>
      Copyright © Designed &amp; Developed by <UsbMatrixBrand />
    </p>
  ) : (
    <div className="col-lg-12 text-center copyright-notice">
      <span>
        © Copyright by{' '}
        <UsbMatrixBrand className="text-primary fw-bold" />
        . All rights reserved.
      </span>
    </div>
  );

export default CopyrightNotice;
