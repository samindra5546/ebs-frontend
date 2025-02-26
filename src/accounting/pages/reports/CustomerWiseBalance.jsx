import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { getCurrentDate } from '../../../utilities/dateFormatter';
import { postingKeyTypes } from '../../utils/constants';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import CustomerOrSupplierBalance from './FilterComponents/CustomerOrSupplierBalance';
import formatDate from '../../utils/formatDate';
import CommonTable from '../../components/common/CommonTable';
import amountFormatter from '../../utils/other-text';
import usePost from '../../hooks/use-post.hook';
import { useCallback } from 'react';
import { toast } from 'react-toastify';
import useLoadingToast from '../../utils/useLoadingToast';

const CustomerWiseBalance = () => {
  const { REPORT_TITLE_TXT, CUSTOMER_BAL_TXT } = BREADCRUMB_TEXT.report;
  const { isLoading, startLoading, stopLoading } = useLoadingToast();

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [tableColumn, setTableColumn] = useState([
    { label: 'Customer Number', key: 'customerNumber', value: '' },
    { label: 'Customer Name', key: 'customerName', value: '' },
    { label: 'Agency Code', key: 'agencyCode', value: '' }
  ]);
  const [pageTotal, setPageTotal] = useState([]);
  const [tableRows, setTableRows] = useState({
    data: [],
    totalPages: 1
  });

  const titleText = 'Customer Wise Balance';

  const handleAccordion0Toggle = () => {
    if (dataLoading) return;
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (dataLoading) return;
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: CustomersList } = useGET(API.CUSTOMER_DD);
  const CustomersDropDown = useMemo(() => {
    return (
      CustomersList?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [CustomersList]);

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?withRegular=true&spglTypeId=${postingKeyTypes.Customer}`
  );
  const TransactionTypeDropDown = useMemo(() => {
    return (
      spglDropDown?.data?.map((item) => ({
        label: `${item?.name} (${item?.indicator})`,
        value: item?.id
      })) ?? []
    );
  }, [spglDropDown]);

  const fields = useMemo(
    () => [
      {
        type: 'multiselectDropdown',
        name: 'indicatorIds',
        label: 'Transaction Type',
        dataLabel: 'name',
        dataValue: 'id',
        options: TransactionTypeDropDown
      },
      {
        label: 'To Date',
        name: 'toDate',
        type: 'datePicker',
        isRequired: true
      },
      {
        type: 'multiselectDropdown',
        name: 'accountIds',
        label: 'Customers',
        dataLabel: 'name',
        dataValue: 'id',
        options: CustomersDropDown,
        isRequired: true
      }
    ],
    [TransactionTypeDropDown, CustomersDropDown]
  );

  const onSuccess = (message, data) => {
    const apiData = data?.data;

    //------------------------------ page total calculation ------------------------------
    const dynamicPageTotal =
      apiData?.pageWiseBalance?.map((item) => {
        if (item?.indicator === 'F')
          return {
            label: 'Balance',
            key: 'balance',
            value: item?.balance,
            className: 'text-end'
          };
        else
          return {
            label: `SPGL ${item?.indicator} Balance`,
            key: `${item?.indicator}Balance`,
            value: item?.balance,
            className: 'text-end'
          };
      }) || [];
    const sortedPageTotal = [...dynamicPageTotal].sort((a, b) => {
      return a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0;
    });

    setPageTotal([...sortedPageTotal]);

    //------------------------------ Creating columns ------------------------------
    const fixedColumns = [
      { label: 'Customer Number', key: 'customerNumber', value: '' },
      { label: 'Customer Name', key: 'customerName', value: '' },
      { label: 'Agency Code', key: 'agencyCode', value: '' }
    ];
    const dynamicColumns =
      apiData?.grandTotalBalance?.map((item) => {
        if (item?.indicator === 'F')
          return {
            label: 'Balance',
            key: 'balance',
            value: item?.balance,
            className: 'text-end'
          };
        else
          return {
            label: `SPGL ${item?.indicator} Balance`,
            key: `${item?.indicator}Balance`,
            value: item?.balance,
            className: 'text-end'
          };
      }) || [];

    const sortedDynamicColumns = [...dynamicColumns].sort((a, b) => {
      return a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0;
    });

    setTableColumn([...fixedColumns, ...sortedDynamicColumns]);

    //------------------------------ Creating rows ------------------------------
    const dynamicRows = apiData?.accountWiseBalanceDetails?.map((item) => {
      const temp = {
        customerNumber: item?.accountNumber,
        customerName: item?.accountName,
        agencyCode: item?.code
      };

      if (item?.indicatorWiseBalances?.length > 0) {
        item.indicatorWiseBalances.forEach((itemBalance) => {
          if (itemBalance?.indicator === 'F') {
            temp.balance = displayAmount(itemBalance?.balance);
          } else {
            temp[`${itemBalance?.indicator}Balance`] = displayAmount(
              itemBalance?.balance
            );
          }
        });
      }
      return temp;
    });

    setTableRows({
      data: dynamicRows || [],
      totalPages: data?.totalPages || 1
    });

    stopLoading();
    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { mutate: filterPageWith, isLoading: dataLoading } = usePost(
    API.GetCustomerWiseBalance,
    onSuccess
  );

  const displayAmount = (amount) => {
    if (!amount || isNaN(amount) || parseFloat(amount) === 0) {
      return '-';
    }
    const formattedAmount = amountFormatter(Math.abs(amount));
    return amount > 0 ? formattedAmount : `(${formattedAmount})`;
  };

  const initialRender = useRef(true);

  const initialReqParam = useMemo(
    () => ({
      indicatorIds: TransactionTypeDropDown.map((item) => item.value),
      accountIds: CustomersDropDown.map((item) => item.value),
      toDate: formatDate(getCurrentDate()),
      pageSize: size,
      pageNumber: page
    }),
    [TransactionTypeDropDown, CustomersDropDown, size, page]
  );

  const initialValuesRef = useRef(initialReqParam);
  const [initialValues, setInitialValues] = useState(initialValuesRef.current);

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      return; // Skip the first effect call
    }

    // setIsAccordion0Open(false);
    // setIsAccordion1Open(true);

    const newValues = {
      indicatorIds: TransactionTypeDropDown.map((item) => item.value),
      accountIds: CustomersDropDown.map((item) => item.value),
      toDate: formatDate(getCurrentDate()),
      pageSize: size,
      pageNumber: page
    };

    if (
      JSON.stringify(initialValuesRef.current) !== JSON.stringify(newValues)
    ) {
      initialValuesRef.current = newValues;
      filterPageWith(newValues);
      startLoading('Loading large data, this may take a while!');
      setInitialValues(newValues);
    }
  }, [CustomersDropDown, size, page]);

  const setQuery = useCallback(
    (searchParam) => {
      filterPageWith({ ...searchParam, pageSize: size, pageNumber: page });
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    },
    [size, page]
  );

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
                    setQuery={setQuery}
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
                    <CommonTable
                      headings={tableColumn}
                      data={tableRows}
                      isLoading={dataLoading}
                      page={page}
                      setPage={setPage}
                      size={size}
                      setSize={setSize}>
                      {tableRows?.data?.length > 0 && (
                        <>
                          <tr>
                            <td className="text-end" colSpan="4">
                              Total :
                            </td>
                            {pageTotal?.map((heading, colIndex) =>
                              heading?.className === 'text-end' ? (
                                <td key={colIndex} className="text-end">
                                  {displayAmount(heading?.value)}
                                </td>
                              ) : null
                            )}
                          </tr>

                          <tr>
                            <td className="text-end" colSpan="4">
                              <strong>Grand Total :</strong>
                            </td>
                            {tableColumn?.map((heading, colIndex) =>
                              heading?.className === 'text-end' ? (
                                <td key={colIndex} className="text-end">
                                  <strong>
                                    {displayAmount(heading?.value)}
                                  </strong>
                                </td>
                              ) : null
                            )}
                          </tr>
                        </>
                      )}
                    </CommonTable>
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

