import React from 'react';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const ChequeQueue = () => {
  const { CHEQUE_LIST, MOTHER_MENU, CHEQUE } = BREADCRUMB_TEXT.chequeManagement;

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={CHEQUE} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
            //   title={CHEQUE_LIST}
            //   handleAdd={handleAddBtn}
            //   handleClose={modalClose}
            //   setSearchLayout={setSearchLayout}
            //   searchlayout={searchLayout}
            // addbtn={addbtn}
            //   handleExport={handleExport}
            //   enableExport
            //   excelIsLoading={excelLoading}
            //   refetch={refetch}
            />
            {/*...................... Modal Form ......................*/}
            {/* {isAdd && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Add Bank Info</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-bankName">
                          Bank Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-bankName"
                            name="val-bankName"
                            placeholder="New Bank"
                            {...register('bankName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bankName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-bankShortName">
                          Bank Short Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-bankShortName"
                            name="val-bankShortName"
                            placeholder="Enter Bank Short Name"
                            {...register('bankShortName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bankShortName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={addBankInProgress || updateBankInProgress}>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={addBankInProgress || updateBankInProgress}>
                          Save
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </div>
              </CommonModal>
            )} */}

            {/*...................... Filter Component  ......................*/}
            {/* {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={data?.data}
                isLoading={isLoading}
                actionIcons={actionIcons}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
              />
            </div> */}
          </div>
        </div>
      </div>
    </>
  );
};

export default ChequeQueue;

