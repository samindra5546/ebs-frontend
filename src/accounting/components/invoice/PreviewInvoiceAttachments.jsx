import React, { useState } from 'react';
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
    files?.length > 0 && (
      <div
        className="d-flex mt-3 gap-3 overflow-auto"
        style={{ flexWrap: 'wrap' }}>
        {_files?.length > 0
          ? _files?.map((file) => (
              <div
                key={file?.id}
                id="preview-img-container"
                className="pdf-loading position-relative">
                {file?.filePath?.endsWith('.pdf') ? (
                  <button
                    type="button"
                    className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid fs-1 d-flex align-items-center justify-content-center text-danger`}
                    // src={`${file?.baseUrl}/${file?.filePath}`}
                    // alt={file?.createdDate}
                    // type="application/pdf"
                    onClick={() =>
                      openModalHandler(`${file?.baseUrl}/${file?.filePath}`)
                    }>
                    {' '}
                    .pdf
                  </button>
                ) : (
                  <FilePreview
                    isValidFileType={validImageFileType?.some((ext) =>
                      file?.filePath?.endsWith(ext)
                    )}
                    openModalHandler={openModalHandler}
                    filePath={file?.filePath}
                    baseUrl={file?.baseUrl}
                    createdDate={file?.createdDate}
                  />
                )}

                <button
                  type="button"
                  className={`${styles['delete-btn']} position-absolute bg-white ${hideDeleteBtn ? 'd-none' : ''}`}
                  onClick={() => setDeletedIds(file?.id)}>
                  <i
                    type={'button'}
                    className="material-icons material-icons--ad">
                    close
                  </i>
                </button>
              </div>
            ))
          : null}

        {openModal && (
          <CommonModal onClose={closeModalHandler} show={openModal} size={'xl'}>
            <div className={styles['modal-view']}>
              <button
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
    )
  );
}

function FilePreview({
  isValidFileType,
  baseUrl,
  filePath,
  createdDate,
  openModalHandler
}) {

  if (isValidFileType) {
    return (
      <button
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

  return (
    <a
      className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center`}
      href={`${baseUrl}/${filePath}`}>
      There is no preview available. <br />
      Click To Download.
    </a>
  );
}
