import React from 'react'
import { AiOutlineClose, AiOutlineFilter } from 'react-icons/ai'
import { MdAdd, MdDownload } from 'react-icons/md'
import LoadingButton from './LoadingButton'

const CommonCardHeader = ({
  title,
  searchlayout,
  setSearchLayout,
  addbtn,
  handleAdd,
  handleClose,
  refetch,
  enableExport,
  disabledAdd,
  disabledFilter,
  handleExport,
  excelIsLoading,
}) => {
  return (
    <div
      className="px-4 py-2 rounded d-flex justify-content-between gap-2"
      style={{
        background: 'white',
        paddingTop: '20px',
        marginTop: '15px',
        borderBottom: '1px solid',
        borderColor: '#D3D3D3',
      }}
    >
      <div className="col-lg-4">
        <h4 className="card-title">{title}</h4>
      </div>

      <div className="col-lg-8 d-flex gap-4 justify-content-end">
        <div className="d-inline-flex  text-center gap-2">
          {enableExport && (
            <LoadingButton onClick={handleExport} isLoading={excelIsLoading}>
              <MdDownload className="p-1" size={25} color="#f0f0f0" />
              Export
            </LoadingButton>
          )}
          {!disabledFilter && (
            <>
              {!searchlayout ? (
                <button
                  type="button"
                  className="btn btn-primary d-inine-flex text-center p-2"
                  onClick={() => {
                    setSearchLayout(true)
                  }}
                  disabled={addbtn ? true : false}
                >
                  <AiOutlineFilter className="p-1" size={24} color="#f0f0f0" />
                  Filter
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger d-inine-flex text-center p-2"
                  onClick={() => {
                    setSearchLayout(false)
                    refetch()
                  }}
                >
                  <AiOutlineClose className="p-1" size={25} color="#f0f0f0" />
                  Close
                </button>
              )}
            </>
          )}
          {addbtn ? (
            <button
              type="button"
              className="btn btn-danger d-inine-flex text-center p-2"
              onClick={() => handleClose()}
            >
              <AiOutlineClose className="p-1" size={25} color="#f0f0f0" />
              Close
            </button>
          ) : (
            !disabledAdd && (
              <button
                type="button"
                className="btn btn-primary d-inine-flex text-center p-2"
                onClick={() => handleAdd()}
                disabled={searchlayout ? true : false}
              >
                <MdAdd className="p-1" size={24} color="#f0f0f0" />
                Add
              </button>
            )
          )}
        </div>
      </div>
    </div>
  )
}

export default CommonCardHeader
