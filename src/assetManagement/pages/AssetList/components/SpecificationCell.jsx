// --- third-party packages ---
import React, { useState } from 'react';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';

const MAX_CHARS = 100;

// Shows the first MAX_CHARS characters of a long specification with a "View more"
// link that opens the full text in a modal. Shorter text renders as is.
const SpecificationCell = ({ text, title = 'Specification' }) => {
  const [showModal, setShowModal] = useState(false);
  const content = text ? String(text) : '';
  if (!content) return '-';

  if (content.length <= MAX_CHARS) return content;

  return (
    <>
      <span style={{ whiteSpace: 'normal' }}>
        {content.slice(0, MAX_CHARS).trimEnd()}…{' '}
        <button
          type="button"
          className="btn btn-link p-0 align-baseline"
          onClick={() => setShowModal(true)}>
          View more
        </button>
      </span>
      <CommonModal
        show={showModal}
        onClose={() => setShowModal(false)}
        title={title}
        size="lg"
        showCloseButton
        closeOnEscape>
        <div
          className="text-break pe-2"
          style={{
            whiteSpace: 'pre-line',
            minHeight: '12rem',
            maxHeight: '60vh',
            overflowY: 'auto',
            overflowX: 'hidden'
          }}>
          {content}
        </div>
      </CommonModal>
    </>
  );
};

export default SpecificationCell;
