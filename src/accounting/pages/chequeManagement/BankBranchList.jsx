import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';

const BankBranchList = () => {
    const { BANK_BRANCH_LIST, MOTHER_MENU, BANK_INFO, BANK_BRANCH } =
    BREADCRUMB_TEXT.chequeManagement;
  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={BANK_BRANCH} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_BRANCH_LIST}
            //   handleAdd={handleAddBtn}
              //   handleClose={handleCloseBtn}
            //   setSearchLayout={setSearchLayout}
            //   searchlayout={searchLayout}
              //   showfilter
              //   addbtn={addbtn}
            //   handleExport={handleExport}
            //   enableExport
            //   excelIsLoading={excelLoading}
            />
            

            {/*...................... Filter Component  ......................*/}
            {/* {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                // refetch={refetch}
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

export default BankBranchList;
