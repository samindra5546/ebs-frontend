// --- local ---
import { formatAmount, formatCount } from '../utils/topUpDisplay';
import useTopUpEnum from '../hooks/use-top-up-enum.hook';

const TopUpUploadSummaryCard = ({ summary, className = 'mt-4' }) => {
  const { names: fileTypeNames } = useTopUpEnum('FileTypes', Boolean(summary));

  if (!summary) return null;

  const files = Array.isArray(summary?.files) ? summary.files : [];
  const warnings = files.flatMap((file) =>
    (Array.isArray(file?.warnings) ? file.warnings : [])
      .filter(Boolean)
      .map((warning) => `${file?.fileName}: ${warning}`)
  );

  return (
    <div
      className={`${className} p-3`}
      style={{
        border: '1px dashed var(--primary)',
        borderRadius: '0.65rem',
        backgroundColor: 'var(--rgba-primary-1)'
      }}>
      <div className="mb-3">
        <h5 className="mb-1">Upload Summary</h5>
        <div className="text-muted fs-12">
          {[
            summary?.runNo,
            `${files.length} file${files.length === 1 ? '' : 's'}`
          ]
            .filter(Boolean)
            .join(' · ')}
        </div>
      </div>

      {files.length > 0 && (
        <div
          className="table-responsive rounded"
          style={{ backgroundColor: 'var(--card-bg)' }}>
          <table className="table table-sm mb-0 fs-12">
            <thead>
              <tr>
                <th>File</th>
                <th>Type</th>
                <th>Bank / MFS</th>
                <th className="text-end">Rows Read</th>
                <th className="text-end">Skipped</th>
                <th className="text-end">Stored</th>
                <th className="text-end">Taking Part</th>
                <th className="text-end">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file, index) => (
                <tr key={`${file?.fileName}-${index}`}>
                  <td className="text-break">{file?.fileName}</td>
                  <td>{fileTypeNames.get(String(file?.fileType)) ?? '-'}</td>
                  <td>
                    {[file?.bankName, file?.bankAccountNo]
                      .filter(Boolean)
                      .join(' · ') || '-'}
                  </td>
                  <td className="text-end">
                    {formatCount(file?.totalRowsRead)}
                  </td>
                  <td className="text-end">
                    {formatCount(file?.totalRowsSkipped)}
                  </td>
                  <td className="text-end">
                    {formatCount(file?.totalLinesImported)}
                  </td>
                  <td className="text-end">
                    {formatCount(file?.depositLineCount)}
                  </td>
                  <td className="text-end text-nowrap">
                    {formatAmount(file?.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="mt-3">
          <div className="fw-bold text-warning mb-1">
            {warnings.length > 1 ? 'Warnings' : 'Warning'}
          </div>
          <ul className="mb-0 ps-3 fs-12">
            {warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TopUpUploadSummaryCard;
