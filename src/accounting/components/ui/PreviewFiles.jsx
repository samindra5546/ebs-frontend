import React, { Fragment, useState } from 'react';
import styles from './PreviewFiles.module.css';
import CommonModal from '../common/CommonModal';
import { isPreviewableImage } from '@/constants/allowedFileTypes';

export default function PreviewFiles({
  files,
  setDeletedIds,
  deletedIds,
  hideDeleteBtn = false
}) {
  const [openModal, setOpenModal] = useState(false);
  const [modalFileSrc, setModalFileSrc] = useState('');
  // Ids whose <img> failed to load. An attachment URL can be unreachable
  // (private bucket, expired link, moved object); without this the browser
  // paints its own broken-image glyph inside the 150x150 tile, which reads as
  // the component being broken. Falling back to the download tile at least
  // names the file and offers the link.
  const [failedIds, setFailedIds] = useState([]);

  const markFailed = (id) =>
    setFailedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));

  const fileUrl = (file) => `${file?.baseUrl}/${file?.filePath}`;

  // Some endpoints send `fileName`, others only `filePath` (e.g. requisition
  // attachments) - derive a label either way so no tile is left unlabelled.
  const displayName = (file) =>
    file?.fileName ||
    file?.filePath?.split('/')?.pop()?.split('?')?.[0] ||
    '';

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
                  <div
                    className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid fs-1 d-flex align-items-center justify-content-center text-danger`}
                    // src={`${file?.baseUrl}/${file?.filePath}`}
                    // alt={file?.createdDate}
                    // type="application/pdf"
                    onClick={() => openModalHandler(fileUrl(file))}>
                    {' '}
                    .pdf
                  </div>
                ) : // Was `endsWith('.png' || '.gif' || ...)` - `||` on
                // non-empty strings short-circuits to the FIRST one, so this
                // only ever tested for `.png` and every .jpg/.jpeg silently
                // fell through to the "no preview available" branch.
                isPreviewableImage(file?.filePath) &&
                  !failedIds.includes(file?.id) ? (
                  <img
                    className={`${styles['file-preview-style']} img-fluid`}
                    src={fileUrl(file)}
                    alt={displayName(file) || 'attachment'}
                    onError={() => markFailed(file?.id)}
                    onClick={() => openModalHandler(fileUrl(file))}></img>
                ) : (
                  <Fragment>
                    <a
                      className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center`}
                      href={fileUrl(file)}
                      target="_blank"
                      rel="noopener noreferrer">
                      There is no preview available. <br />
                      Click To Download.
                    </a>
                    {!!displayName(file) && (
                      <span
                        title={displayName(file)}
                        style={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '100px',
                          position: 'relative',
                          cursor: 'pointer',
                          backgroundColor: 'transparent',
                          transition: 'background-color 0.2s ease-in-out'
                        }}>
                        {displayName(file)?.length > 22
                          ? `${displayName(file)?.slice(0, 22)}...`
                          : displayName(file)}
                      </span>
                    )}
                  </Fragment>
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

