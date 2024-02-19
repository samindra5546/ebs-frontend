import React from 'react'

import styles from "./PreviewFiles.module.css";

function PreviewFiles({ files, setDeletedIds, deletedIds, hideDeleteBtn = false }) {

  const _files = files?.filter((file) => {
    if ( deletedIds?.includes(file?.id)) {
      return null;
    } else {
      return file
    }
  });

  return (
    (files?.length > 0) && <div className="d-flex mt-3 gap-3 overflow-auto" style={{ flexWrap: 'wrap' }}>
      {_files?.length > 0
        ? _files?.map((file) => (
          <div
            key={file?.id}
            id="preview-img-container"
            className='pdf-loading position-relative'
          >

            {file?.filePath?.endsWith('.pdf')
              ? <embed
                className={`${styles['file-preview-style']} img-fluid`}
                src={`${file?.baseUrl}/${file?.filePath}`}
                alt={file?.createdDate}
                type="application/pdf"
              >
              </embed>
              : <img
                className={`${styles['file-preview-style']} img-fluid`}
                src={`${file?.baseUrl}/${file?.filePath}`}
                alt={file?.createdDate}
              >
              </img>}

            <button
              type='button'
              className={`${styles['delete-btn']} position-absolute bg-white ${hideDeleteBtn ? 'd-none' : ''}`}
              onClick={() => setDeletedIds(file?.id)}
              >

              <i
                type={'button'}
                className="material-icons material-icons--ad"
              >close</i>
            </button>
          </div>
        ))
        : null}
    </div>
  )
}

export default PreviewFiles