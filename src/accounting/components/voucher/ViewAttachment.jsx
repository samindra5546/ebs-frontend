import React, { Fragment, useState } from 'react'
import styles from "./ViewAttachment.module.css"
import { BsEye } from 'react-icons/bs'
import CommonTooltip from '../common/CommonTooltip'
import CommonModal from '../common/CommonModal'

function ShowFile({ file, openModalHandler, setModalFileSrc, fileType }) {
  return (<div className='position-relative'
    onClick={() => {
      openModalHandler();
      setModalFileSrc(`${file?.baseUrl}/${file?.filePath}`)
    }}>
    {fileType === 'pdf'
      ? <embed
        className={`img-fluid ${styles['c-img-preview']}`}
        src={`${file?.baseUrl}/${file?.filePath}`}
        alt={file?.createdDate}
        type="application/pdf"
      />
      : <img
        className={`img-fluid ${styles['c-img-preview']}`}
        src={`${file?.baseUrl}/${file?.filePath}`}
        alt={file?.createdDate}
      />}

    <button
      type='button'
      className={`${styles['view-btn']}`}
      onClick={() => {
        openModalHandler();
        setModalFileSrc(`${file?.baseUrl}/${file?.filePath}`)
      }}
    >
      <CommonTooltip text={'View'}>
        <BsEye />
      </CommonTooltip>
    </button>
  </div>)
}

function ViewAttachment({ files }) {
  const [openModal, setOpenModal] = useState(false);
  const [modalFileSrc, setModalFileSrc] = useState('')

  const openModalHandler = () => setOpenModal(true);
  const closeModalHandler = () => setOpenModal(false);

  return (
    <Fragment>
      <div className='d-flex gap-4'>
        {files?.map((file, index) => (
          <ShowFile
            key={file?.id ?? index}
            file={file}
            fileType={file?.filePath?.endsWith('.pdf') ? 'pdf' : 'img'}
            openModalHandler={openModalHandler}
            setModalFileSrc={setModalFileSrc}
          />
        ))
        }
      </div>

      {openModal && <CommonModal onClose={closeModalHandler}
        show={openModal} size={'xl'}>
        <div className={styles['modal-view']}>
          <button
            className={styles['close-btn']}
            onClick={closeModalHandler}>
            X
          </button>

          {/* image */}
          <img
            className={styles[`modal-img`]}
            src={modalFileSrc}
            alt={'img'}
          />
        </div>
      </CommonModal>}
    </Fragment>
  )
}

export default ViewAttachment