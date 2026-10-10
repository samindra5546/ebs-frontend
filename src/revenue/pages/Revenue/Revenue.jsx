// --- third-party packages ---
import { useState } from 'react';
import { MdUploadFile } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import FileDownloadButton from '@revenue/components/FileDownloadButton';
import StatusPill, { importStatusTone } from '@revenue/components/StatusPill';
import useGET from '@revenue/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';

const { TITLE_TEXT, DATA_UPLOAD_TITLE_TEXT, DATA_UPLOAD_LIST } =
  BREADCRUMB_TEXT.dataUpload;

const headings = [
  { label: 'File Name', key: 'fileName', className: 'text-center' },
  { label: 'Type', key: 'type', className: 'text-center' },
  {
    label: 'Status',
    key: 'status',
    className: 'text-center',
    render: (value) => (
      <StatusPill tone={importStatusTone(value)}>{value}</StatusPill>
    )
  },
  { label: 'Status Message', key: 'statusMessage', className: 'text-center' },
  {
    label: 'Upload Date',
    key: 'uploadDate',
    className: 'text-center',
    render: (value) => formatDateWithTime12H(value)
  },
  {
    label: 'Download',
    key: 'download',
    className: 'text-center',
    render: (_value, item) => (
      <FileDownloadButton fileKey={item?.s3Path} fileName={item?.fileName} />
    )
  }
];

const Revenue = () => {
  const navigate = useNavigate();
  const { hasViewPermission } = useAccessPermission();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // Server-paged, same envelope as the other paged lists (Fiscal Year, Asset
  // Allocation): the body is `{ statusCode, message, data: { totalRecords,
  // currentPageNumber, pageSize, totalPages, hasNextPage, hasPreviousPage,
  // data: [...] } }`. CommonTable is given the INNER `data` - the one holding
  // the rows and `totalPages` - and `data` itself is `undefined` while the next
  // page loads, hence the optional chaining at the call site.
  const { data, isFetching, refetch } = useGET(
    `${API.IMPORT_FILE_LIST}?PageNumber=${page}&PageSize=${size}`,
    null,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={DATA_UPLOAD_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={DATA_UPLOAD_LIST}
              refetch={refetch}
              // No filter panel or Add on this screen yet; without
              // `disabledAdd` the header renders an Add button whose
              // `handleAdd` is undefined and throws on click.
              disabledFilter={true}
              disabledAdd={true}
            />

            <div className="card-body">
              {hasViewPermission ? (
                <>
                  {/* Add Files is the one primary action, same rule as the
                      card header. Run lives on the Transaction Log page. */}
                  <div className="d-flex justify-content-end gap-2 mb-3">
                    <button
                      type="button"
                      // Absolute: these routes are mounted at `path: ''`, so a
                      // relative navigate would not resolve under /revenue.
                      onClick={() => navigate('/revenue/add-files')}
                      className="btn btn-primary odoo-btn d-inline-flex align-items-center gap-1">
                      <MdUploadFile size={18} />
                      Add Files
                    </button>
                  </div>

                  <CommonTable
                    headings={headings}
                    data={data?.data}
                    isLoading={isFetching}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                  />
                </>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Revenue;
