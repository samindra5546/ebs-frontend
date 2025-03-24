import React, { Fragment, useState } from 'react';
import CommonModal from '../common/CommonModal';
import styles from './PreviewFiles.module.css';

export default function PreviewInvoiceAttachments({
  files,
  setDeletedIds,
  deletedIds,
  hideDeleteBtn = false
}) {
  const [openModal, setOpenModal] = useState(false);
  const [modalFileSrc, setModalFileSrc] = useState('');

  const validImageFileType = ['.png', '.gif', '.jpeg', '.jpg', '.svg'];

  const openModalHandler = (fileUrl) => {
    setOpenModal(true);
    setModalFileSrc(fileUrl);
  };

  const closeModalHandler = () => {
    setOpenModal(false);
    setModalFileSrc('');
  };

  const _files = files?.filter((file) => {
    if (deletedIds?.includes(file?.id)) {
      return null;
    } else {
      return file;
    }
  });

  return (
    <>
      {files?.length > 0 && (
        <>
          <div className="mt-3">Uploaded Files</div>
          <div
            className="d-flex gap-3 overflow-auto"
            style={{ flexWrap: 'wrap' }}>
            {_files?.length > 0
              ? _files?.map((file) => (
                  <div
                    key={file?.id}
                    id="preview-img-container"
                    className="pdf-loading position-relative">
                    {
                      <FilePreview
                        isValidFileType={validImageFileType?.some((ext) =>
                          file?.filePath?.endsWith(ext)
                        )}
                        openModalHandler={openModalHandler}
                        filePath={file?.filePath}
                        baseUrl={file?.baseUrl}
                        createdDate={file?.createdDate}
                        name={file?.fileName}
                      />
                    }

                    <button
                      type="button"
                      className={`${styles['delete-btn']} position-absolute bg-white ${hideDeleteBtn ? 'd-none' : ''}`}
                      onClick={() => setDeletedIds(file?.id)}>
                      <i
                        type={'button'}
                        className="material-icons material-icons--ad"
                        style={{ fontSize: '18px' }}>
                        close
                      </i>
                    </button>
                  </div>
                ))
              : null}

            {openModal && (
              <CommonModal
                onClose={closeModalHandler}
                show={openModal}
                size={'xl'}>
                <div className={styles['modal-view']}>
                  <button
                    type="button"
                    className={styles['close-btn']}
                    onClick={closeModalHandler}>
                    X
                  </button>

                  {modalFileSrc?.endsWith('.pdf') ? (
                    <embed
                      className={styles[`modal-pdf`]}
                      src={modalFileSrc}
                      type="application/pdf"
                    />
                  ) : (
                    <img
                      className={styles[`modal-img`]}
                      src={modalFileSrc}
                      alt={'img'}
                    />
                  )}
                </div>
              </CommonModal>
            )}
          </div>
        </>
      )}
    </>
  );
}

function FilePreview({
  isValidFileType,
  baseUrl,
  filePath,
  createdDate,
  openModalHandler,
  name = ''
}) {
  if (isValidFileType) {
    return (
      <button
        type="button"
        className={`${styles['file-preview-style']} img-fluid p-1`}
        onClick={() => openModalHandler(`${baseUrl}/${filePath}`)}>
        <img
          className="w-100 rounded h-100 img-fluid"
          src={`${baseUrl}/${filePath}`}
          alt={createdDate}
        />
      </button>
    );
  }

  const downloadFile = (url, fileName) => {
    fetch(url)
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .catch((err) => console.error('File download failed:', err));
  };

  return (
    <Fragment>
      {/* <a
        className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center`}
        href={`${baseUrl}/${filePath}`}
        target="_blank"
        rel="noreferrer">
        There is no preview available. <br />
        Click To Download.
      </a> */}

      <a
        className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center mt-3`}
        href="#"
        onClick={() => {
          return downloadFile(
            `${baseUrl}/${filePath}`,
            name || 'downloaded_file'
          );
        }}>
        No preview available <br />
        Click To Download
      </a>
      {name && (
        <span
          title={name}
          style={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100px', // Set a fixed width for truncation
            position: 'relative',
            cursor: 'pointer',
            backgroundColor: 'transparent',
            transition: 'background-color 0.2s ease-in-out'
          }}>
          {name?.length > 18 ? `${name?.slice(0, 18)} . . .` : name}
        </span>
      )}
    </Fragment>
  );
}

