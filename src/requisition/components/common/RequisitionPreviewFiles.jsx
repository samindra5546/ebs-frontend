import React from 'react';
import PreviewFiles from '@accounting/components/ui/PreviewFiles';
import requisitionAPI from '@/requisition/helpers/requisitionAPI';
import { REQUISITION_BASE_URL } from '@/constants/ServerEndpoints';

/**
 * `PreviewFiles` pointed at the REQUISITION service.
 *
 * Requisition runs as its own service on its own port and keeps its
 * attachments in a protected bucket, so they can only be read back through
 * that service's own `/api/File/Download?key=<filePath>` - the accounting
 * host's copy of the route does not serve requisition keys (it 404s), and the
 * raw bucket URL the API returns 403s.
 *
 * A wrapper rather than two props at each call site: `fileBaseUrl` and
 * `axiosInstance` must always agree about which service they mean, and there
 * are three requisition consumers (view, approval, creation). It also keeps
 * the accounting-side component from having to import anything requisition.
 */
export default function RequisitionPreviewFiles(props) {
  return (
    <PreviewFiles
      {...props}
      fileBaseUrl={REQUISITION_BASE_URL}
      axiosInstance={requisitionAPI}
    />
  );
}
