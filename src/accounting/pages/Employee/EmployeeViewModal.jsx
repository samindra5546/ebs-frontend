import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import SectionTitle from '@/common/components/SectionTitle';
import { formatDatewithMonth } from '@/utilities/dateFormatter';
import { EMPLOYEE_DETAIL_ROWS, mapReconGlsToRows } from './employeeConfig';

const renderValue = (employee, { key, isDate, isStatus }) => {
  const value = employee?.[key];

  if (isStatus) return value ? 'Active' : 'Inactive';
  if (isDate) return value ? formatDatewithMonth(value) : 'N/A';

  return value || 'N/A';
};

const EmployeeViewModal = ({ employee = {}, isLoading, onClose }) => {
  const reconGlRows = mapReconGlsToRows(employee);

  return (
    <CommonModal
      show={true}
      size="lg"
      onClose={onClose}
      title="Employee Details"
      showCloseButton>
      {isLoading ? (
        <Loading />
      ) : (
        <>
          <SectionTitle>Employee Information</SectionTitle>
          <div className="row g-2">
            {EMPLOYEE_DETAIL_ROWS.map((row) => (
              <div className="col-12 col-sm-6" key={row?.key}>
                <div className="d-flex gap-2">
                  <span className="fw-bold">{row?.label}:</span>
                  <span className="text-break">
                    {renderValue(employee, row)}
                  </span>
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
        </>
      )}
    </CommonModal>
  );
};

export default EmployeeViewModal;
