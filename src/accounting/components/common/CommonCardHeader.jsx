import React from 'react';
import { AiOutlineClose, AiOutlineFilter } from 'react-icons/ai';
import { MdAdd, MdDownload } from 'react-icons/md';
import CommonTooltip from './CommonTooltip';
import LoadingButton from './LoadingButton';
import { BsListUl } from 'react-icons/bs';

const CommonCardHeader = ({
  title,
  searchlayout,
  setSearchLayout,
  addbtn,
  handleAdd,
  handleClose,
  refetch = () => null,
  enableExport,
  disabledAdd,
  disabledFilter,
  handleExport,
  excelIsLoading,
  showCardBadge,
  badgeContent,
  showList = false,
  showListAction
}) => {
  return (
    <div
      className="px-4 py-3 rounded d-flex justify-content-between gap-2 align-items-center"
      style={{
        // background: 'transparent',
        // paddingTop: '20px',
        // marginTop: '15px',
        borderBottom: '1px solid #D3D3D3',
        // borderColor: '',
      }}>
      <div className="col-lg-4">
        <h4 className="card-title">{title}</h4>
      </div>

      <div className="col-lg-8 d-flex gap-4 justify-content-end">
        <div className="d-inline-flex  text-center gap-2">
          {showCardBadge && (
            <div className="badge border border-2 h-100">
              {badgeContent && (
                <span className="text-secondary text-end common-badge-text">
                  {badgeContent}
                </span>
              )}
            </div>
          )}

          {enableExport && (
            <LoadingButton
              text="Download"
              onClick={handleExport}
              isLoading={excelIsLoading}>
              <MdDownload
                className="p-0 font-bold common-action-icon"
                size={24}
                color="#f0f0f0"
              />
            </LoadingButton>
          )}
          {!disabledFilter && (
            <>
              {addbtn ? (
                ''
              ) : !searchlayout ? (
                <CommonTooltip text="Filter">
                  <button
                    type="button"
                    className="btn btn-success d-inline-flex text-center p-2"
                    onClick={() => {
                      setSearchLayout(true);
                    }}
                    disabled={addbtn ? true : false}>
                    <AiOutlineFilter
                      className="p-0 font-bold common-action-icon"
                      color="#f0f0f0"
                    />
                  </button>
                </CommonTooltip>
              ) : (
                <CommonTooltip text="Close">
                  <button
                    type="button"
                    className="btn btn-danger d-inline-flex text-center p-1"
                    onClick={() => {
                      setSearchLayout(false);
                      refetch();
                    }}>
                    <AiOutlineClose
                      className="p-0 font-bold common-action-icon"
                      size={26}
                      color="#f0f0f0"
                    />
                  </button>
                </CommonTooltip>
              )}
            </>
          )}

          {addbtn ? (
            <CommonTooltip text="Close" placement="top">
              <button
                type="button"
                className="btn btn-danger d-inline-flex text-center p-1"
                onClick={() => handleClose()}>
                <AiOutlineClose
                  className="p-0 font-bold common-action-icon"
                  size={26}
                  color="#FFFFFF"
                />
              </button>
            </CommonTooltip>
          ) : (
            !disabledAdd &&
            !searchlayout && (
              <CommonTooltip text="Add" placement="top">
                <button
                  type="button"
                  className="btn btn-success d-inline-flex text-center p-1"
                  onClick={() => handleAdd()}
                  disabled={searchlayout ? true : false}>
                  <MdAdd
                    className="p-0 font-bold common-action-icon"
                    size={26}
                    color="#f0f0f0"
                  />
                </button>
              </CommonTooltip>
            )
          )}

          {showList && (
            <CommonTooltip text="List" placement="top">
              <button
                type="button"
                className="btn btn-success d-inline-flex text-center p-1"
                onClick={() => showListAction && showListAction()}>
                <BsListUl
                  className="p-0 font-bold common-action-icon"
                  size={26}
                  color="#FFFFFF"
                />
              </button>
            </CommonTooltip>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommonCardHeader;

