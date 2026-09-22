// --- @accounting module ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';

// --- local ---
import { FEEDER_DETAIL_ROWS, mapReconGlsToRows } from './feederConfig';

/**
 * Read-only feeder details, opened from the list's View action.
 *
 * Rendered straight from the clicked GetAll row - no fetch and no `isLoading`,
 * unlike `EmployeeViewModal`. The feeder surface has no by-id Get, and the list
 * row already carries everything shown here (`feederCode`, `feederName` and the
 * `feederMaps` array). If a by-id Get is added later it slots in exactly as
 * Employee's does: fetch in the page, pass the record and an `isLoading` flag.
 */
const FeederViewModal = ({ feeder = {}, onClose }) => {
  const reconGlRows = mapReconGlsToRows(feeder);

  return (
    <CommonModal
      show={true}
      size="lg"
      onClose={onClose}
      title="Feeder Details"
      showCloseButton>
      <SectionTitle>Feeder Information</SectionTitle>
      <div className="row g-2">
        {FEEDER_DETAIL_ROWS.map((row) => (
          <div className="col-12 col-sm-6" key={row?.key}>
            <div className="d-flex gap-2">
              <span className="fw-bold">{row?.label}:</span>
              <span className="text-break">{feeder?.[row?.key] || 'N/A'}</span>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle className="mt-4">Recon GL Map</SectionTitle>
      <div className="table-responsive">
        <table className="table table-sm table-hover mb-0">
          <thead className="text-center thead-primary">
            <tr>
              <th className="p-2 text-wrap w-25">Recon GL No</th>
              <th className="p-2 w-75">Recon GL Name</th>
            </tr>
          </thead>

          <tbody>
            {reconGlRows.length > 0 ? (
              reconGlRows.map((row, index) => (
                <tr key={`${row?.no}-${index}`}>
                  <td>{row?.no}</td>
                  <td>{row?.name}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="text-danger text-center">
                  No Information Found!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </CommonModal>
  );
};

export default FeederViewModal;
