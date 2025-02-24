import React, { useState } from 'react';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { getCurrentDate } from '../../../utilities/dateFormatter';
import { customerTransactionTypeOptions } from '../../utils/constants';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import CustomerOrSupplierBalance from './FilterComponents/CustomerOrSupplierBalance';

const CustomerWiseBalance = () => {
  const { REPORT_TITLE_TXT, CUSTOMER_BAL_TXT } = BREADCRUMB_TEXT.report;

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const titleText = 'Customer Wise Balance';

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: CustomersList } = useGET(API.CUSTOMER_DD);
  const CustomersDropDown = CustomersList?.data?.map((item) => ({
    label: `${item?.name} (${item?.code})`,
    value: item?.id
  }));

  const initialValues = {
    toDate: getCurrentDate(),
    accountId: [],
    glType: null
  };

  const fields = [
    {
      type: 'dropdown',
      placeholder: 'All',
      name: 'glType',
      label: 'GL Type',
      dataLabel: 'name',
      dataValue: 'id',
      options: customerTransactionTypeOptions
    },
    {
      type: 'multiselectDropdown',
      name: 'accountId',
      label: 'Customers',
      dataLabel: 'name',
      dataValue: 'id',
      options: CustomersDropDown,
      isRequired: true
    },

    {
      label: 'To Date',
      name: 'toDate',
      type: 'datePicker',
      isRequired: true
    }
  ];

  return (
    <>
      <PageTitle
        activeMenu={CUSTOMER_BAL_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={CUSTOMER_BAL_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{titleText} Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <CustomerOrSupplierBalance
                    fields={fields}
                    initialValues={initialValues}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">{titleText} Report</span>
                </AccordionHeader>
                <AccordionBody>
                  {/* <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                          <CommonTooltip text={'Excel'}>
                            <button
                              onClick={handleExport}
                              className={`btn btn-info shadow sharp me-1`}
                              disabled={excelLoading}>
                              <SiMicrosoftexcel className="fs-3" />
                            </button>
                          </CommonTooltip>
      
                          <CommonTooltip text={'All'}>
                            <button
                              onClick={
                                () =>
                                  generateTransactionMasterDetailsReport(
                                    data?.data,
                                    showInSinglePage
                                  )
                              }
                              className={`btn btn-success shadow sharp me-1`}
                              disabled={!data?.data?.length > 0}>
                              <BsFiletypePdf className="fs-3" />
                            </button>
                          </CommonTooltip>
      
                          <select
                            className="form-select"
                            style={{ maxWidth: '230px' }}
                            id="is-all-content-in-single-page"
                            name="is-all-content-in-single-page"
                            onChange={(e) => setShowInSinglePage(e?.target?.value)}
                            value={showInSinglePage}
                            disabled={!data?.data?.length > 0}>
                            <option value={'yes'}>One report per page</option>
                            <option value={'no'}>Multiple report per page</option>
                          </select>
                        </div> */}

                  <div className="card">
                    Table
                    {/* <TransactionReportsTable
                            data={transactionReportsData?.data}
                            dataLoading={transactionReportsLoading}
                            page={page}
                            setPage={setPage}
                            size={size}
                            setSize={setSize}
                          /> */}
                  </div>
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

export default CustomerWiseBalance;

