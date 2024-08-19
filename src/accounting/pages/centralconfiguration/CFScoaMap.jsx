import React, { Fragment, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { Button } from 'react-bootstrap';
import SearchModal from '../../components/common/SearchModal';
import { useForm } from 'react-hook-form';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import { BiSearch } from 'react-icons/bi';
import { API } from '../../api/endpoints';

const cashFlowCaptions = [
  {
    id: 1,
    caption: 'Cash Flows from Operating Activities',
    level: 1,
    parentId: null,
    order: 1,
    isActive: true,
    cashFlowCaptions: [
      {
        id: 7,
        caption: 'Net Income',
        level: 2,
        parentId: 1,
        order: 1,
        isActive: true,
        cashFlowCaptions: []
      },
      {
        id: 8,
        caption: 'Adjustments for Non-Cash Items',
        level: 2,
        parentId: 1,
        order: 2,
        isActive: true,
        cashFlowCaptions: [
          {
            id: 14,
            caption: 'Depreciation Expense',
            level: 3,
            parentId: 8,
            order: 1,
            isActive: true,
            cashFlowCaptions: []
          },
          {
            id: 15,
            caption: 'Amortization Expense',
            level: 3,
            parentId: 8,
            order: 2,
            isActive: true,
            cashFlowCaptions: [],
            chartofAccounts: [
              {
                Id: 4,
                AccountNo: '100111000000022',
                AccName: 'Computer & Laptop'
              }
            ]
          },
          {
            id: 16,
            caption: '(Gain)/Loss on Sale of Assets',
            level: 3,
            parentId: 8,
            order: 3,
            isActive: true,
            cashFlowCaptions: [],
            chartofAccounts: [
              {
                Id: 4,
                AccountNo: '100121000000011',
                AccName: 'Trade Receivable'
              },
              {
                Id: 10,
                AccountNo: '100111000000059',
                AccName: 'Lese Hold Assets'
              }
            ]
          }
        ]
      },
      {
        id: 9,
        caption: 'Changes in Working Capital',
        level: 2,
        parentId: 1,
        order: 3,
        isActive: true,
        cashFlowCaptions: []
      },
      {
        id: 10,
        caption: 'Other Adjustments',
        level: 2,
        parentId: 1,
        order: 4,
        isActive: true,
        cashFlowCaptions: []
      },
      {
        id: 11,
        caption: 'Net Cash Provided by Operating Activities',
        level: 2,
        parentId: 1,
        order: 5,
        isActive: true,
        cashFlowCaptions: []
      }
    ]
  },
  {
    id: 2,
    caption: 'Cash Flows from Investing Activities',
    level: 1,
    parentId: null,
    order: 2,
    isActive: true,
    cashFlowCaptions: [
      {
        id: 12,
        caption: 'Net Cash Used in Investing Activities',
        level: 2,
        parentId: 2,
        order: 1,
        isActive: true,
        cashFlowCaptions: []
      }
    ]
  }
];

const ServiceTable = ({
  serviceData,
  register,
  errors,
  control,
  setValue,
  setShowModal,
  setCurParentGLCodeName,
  isParticularLoading,
  isParentGl,
  currentTab,
  setSupplier
}) => {
  if (!serviceData || serviceData.length === 0)
    return isParticularLoading ? (
      <TableNoDataFound title="Loading ..." messageType="primary" colSpan={4} />
    ) : (
      <TableNoDataFound colSpan={4} />
    );

  const groupWiseServiceData = serviceData?.reduce((result, currentItem) => {
    const {
      voucherParticularName,
      serviceName,
      voucherParticularCode,
      voucherParticularId
    } = currentItem || {};

    if (!result[serviceName]) {
      result[serviceName] = [];
    }

    if (
      result[serviceName]?.some(
        (item) => item.voucherParticularName === voucherParticularName
      )
    ) {
      return result;
    }

    result[serviceName].push({
      ...currentItem,
      displayName:
        voucherParticularName +
        '(' +
        voucherParticularCode +
        '-ID: ' +
        voucherParticularId +
        ')'
    });

    return result;
  }, {});

  const groupWiseServiceDataList = Object.keys(groupWiseServiceData ?? {});
  const groupWiseServiceDataLength = groupWiseServiceDataList?.length ?? 0;

  // render group-wise services
  const _dataRow = groupWiseServiceDataList?.map((service, index) => {
    const serviceName = service;

    const _parentServiceList = groupWiseServiceData?.[service];
    const _parentServiceListLength =
      groupWiseServiceData?.[service]?.length ?? 0;

    return (
      <Fragment key={service}>
        <tr key={service}>
          <td
            className="px-3 text-xl"
            style={{ paddingTop: index === 0 ? '10px' : '0px' }}>
            <h5>Service: {serviceName}</h5>
          </td>
        </tr>

        {_parentServiceListLength > 0 &&
          _parentServiceList?.map((item, i) => (
            <tr key={i}>
              <td className="px-3">
                <input
                  {...register(`${index}.${i}.voucherParticularId`)}
                  type="hidden"
                  value={item.id}
                  //   value={item.voucherParticularId}
                />
                {item.name}
                {/* {item.displayName} */}
              </td>

              <td className="px-3">
                <div className="position-relative">
                  <CommonInputFields
                    errors={errors}
                    type={'autocomplete'}
                    placeholder={
                      isParentGl ? 'Enter GL Code' : 'Enter Sub Ledger Code'
                    }
                    name={`${index}.${i}.accParent`}
                    control={control}
                    asyncOptionsUrl={
                      (isParentGl
                        ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                        : API.GlCode) + `?isActive=true&glCode=`
                    }
                    getSelectedValue={(data) => {
                      // console.log(data);

                      if (isParentGl) {
                        // setValue(`${index}.voucherParticularId`, voucher?.voucherParticularId);
                        setValue(`${index}.${i}.accName`, data?.accName);
                        setValue(
                          `${index}.${i}.chartOfParentAccountId`,
                          data?.id
                        );
                        setValue(`${index}.${i}.supplierId`, 0);
                        setValue(`${index}.${i}.isDefault`, true);
                      } else {
                        //   setValue(`${index}.${i}.accParent`, data?.accountNo);

                        setValue(`${index}.${i}.chartOfAccountId`, data?.id);
                        // setValue(`${index}.accountNo`, obj?.accountNo);
                        // setValue(`${index}.voucherParticularId`, voucher?.voucherParticularId);
                        setValue(`${index}.${i}.accName`, data?.accName);
                        setValue(
                          `${index}.${i}.chartOfParentAccountId`,
                          data?.chartOfParentAccountId
                        );
                        setValue(`${index}.${i}.supplierId`, 0);
                        setValue(`${index}.${i}.isDefault`, true);
                      }
                    }}
                    // onKeyPress={allowOnlyIntegerNumber}
                    inputDisable={true}
                    dataLabel={'accountNo'}
                    dataValue={'accountNo'}
                  />
                  <Button
                    className="position-absolute top-0 p-2"
                    variant="outline-primary"
                    style={{ right: 0 }}>
                    <BiSearch
                      size={25}
                      onClick={() => {
                        setShowModal(true);
                        setCurParentGLCodeName(`${index}.${i}.accParent`);
                      }}
                    />
                  </Button>
                </div>
              </td>

              <td className="px-3">
                <CommonInputFields
                  errors={errors}
                  type={'text'}
                  name={`${index}.${i}.accName`}
                  control={control}
                  placeholder={isParentGl ? 'GL Name' : 'Sub Ledger Name'}
                  disabled
                />
              </td>
            </tr>
          ))}

        {(index + 1 !== groupWiseServiceDataLength ||
          groupWiseServiceDataLength < 1) && (
          <tr>
            <td colSpan={3} style={{ opacity: '0' }}>
              .
            </td>
          </tr>
        )}
      </Fragment>
    );
  });

  return _dataRow;
};

const CashFlowTable = ({
  cashFlowCaptions,
  register,
  errors,
  control,
  setValue,
  isParentGl,
  setShowModal
}) => {
  const renderTableRows = (items) => {
    return items.map((item, index) => (
      <React.Fragment key={item?.id}>
        {item?.level === 1 && (
          <tr>
            <td className="p-3">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        )}
        {item?.level === 2 && (
          <tr>
            <td></td>
            <td className="py-3">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td></td>
          </tr>
        )}
        {item?.level === 3 && (
          <tr>
            <td></td>
            <td className="px-3"> {item?.caption}</td>
            <td className="">
              <div className="position-relative">
                <CommonInputFields
                  // errors={errors}
                  type={'autocomplete'}
                  placeholder={
                    isParentGl ? 'Enter GL Code' : 'Enter Sub Ledger Code'
                  }
                  name={`${index}.${item.id}.accParent`}
                  control={control}
                  asyncOptionsUrl={
                    (isParentGl
                      ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                      : API.GlCode) + `?isActive=true&glCode=`
                  }
                  getSelectedValue={(data) => {
                    if (isParentGl) {
                      setValue(`${index}.${item.id}.accName`, data?.accName);
                      setValue(
                        `${index}.${item.id}.chartOfParentAccountId`,
                        data?.id
                      );
                      setValue(`${index}.${item.id}.supplierId`, 0);
                      setValue(`${index}.${item.id}.isDefault`, true);
                    } else {
                      setValue(
                        `${index}.${item.id}.chartOfAccountId`,
                        data?.id
                      );
                      setValue(`${index}.${item.id}.accName`, data?.accName);
                      setValue(
                        `${index}.${item.id}.chartOfParentAccountId`,
                        data?.chartOfParentAccountId
                      );
                      setValue(`${index}.${item.id}.supplierId`, 0);
                      setValue(`${index}.${item.id}.isDefault`, true);
                    }
                  }}
                  inputDisable={true}
                  dataLabel={'accountNo'}
                  dataValue={'accountNo'}
                  style={{marginBottom : '-12px'}}
                />
                <Button
                  className="position-absolute top-0 p-2"
                  variant="outline-primary"
                  style={{ right: 0 }}>
                  <BiSearch
                    size={25}
                    onClick={() => {
                      setShowModal(true);
                      setCurParentGLCodeName(`${index}.${item.id}.accParent`);
                    }}
                  />
                </Button>
              </div>
            </td>

            <td className="px-3">
              <CommonInputFields
                // errors={errors}
                type={'text'}
                name={`${index}.${item.id}.accName`}
                control={control}
                placeholder={isParentGl ? 'GL Name' : 'Sub Ledger Name'}
                disabled
                style={{marginBottom : '-12px'}}
              />
            </td>
          </tr>
        )}
        {item?.cashFlowCaptions?.length > 0 &&
          renderTableRows(item?.cashFlowCaptions)}
      </React.Fragment>
    ));
  };

  return (
    // <table border="1" cellPadding="8" cellSpacing="0">
    //   <thead>
    //     <tr>
    //       <th>Heading</th>
    //       <th>Details</th>
    //     </tr>
    //   </thead>
    //   <tbody>{renderTableRows(cashFlowCaptions)}</tbody>
    // </table>

    <>{renderTableRows(cashFlowCaptions)}</>
  );
};

const CFScoaMap = () => {
  const tHeadStyle = {
    // position: 'sticky',
    // top: 40,
    // zIndex: 10,
    // isolation: 'isolate',
    background: '#9568ff',
    color: 'white'
    // borderRadius: '12px'
  };

  const [showModal, setShowModal] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');

  const { CFS_COA_MAP, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  const {
    register,
    reset,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm();

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (data) => {
    console.log(data);
    // const [rowIndex, fieldIndex] = curParentGLCodeName.split('.').map(Number);

    // if (data?.accountNo) {
    //   setValue(`${rowIndex}.${fieldIndex}.accParent`, data?.accountNo);
    //   setValue(`${rowIndex}.${fieldIndex}.accName`, data?.accName);
    //   setValue(
    //     `${rowIndex}.${fieldIndex}.chartOfParentAccountId`,
    //     data?.chartOfParentAccountId || 0
    //   );
    //   setValue(
    //     `${rowIndex}.${fieldIndex}.chartOfAccountId`,
    //     data?.chartOfAccountId || 0
    //   );
    //   setValue(`${rowIndex}.${fieldIndex}.isDefault`, false);
    // }
  };

  function onSubmit(data) {
    console.log(data);
    // const dataArray = Object.values(data).flat();
    // let toSubmit = filterAndTransformData(dataArray);

    // if (toSubmit.length === 0) {
    //   notifyWarning('Can not submit empty data!');
    //   return;
    // } else mutate(toSubmit);
  }

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={CFS_COA_MAP}
        // isBack
        // subMenus={['Create']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Cash Flow Statement - Chart of Account Map'}
              disabledFilter
              disabledAdd
              enableExport={false}
            />
            <div className="row">
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div
                      //   style={tableContainerStyle}
                      className="position-relative">
                      <table
                        className="table table-responsive table-striped w-100"
                        // style={tableStyle}
                      >
                        <thead style={tHeadStyle} className='text-center'>
                          <tr>
                            <th className="p-2 text-white">Particular</th>

                            <th className="p-2 text-white">Details</th>
                            <th className="p-2 text-white">Sub Ledger Code</th>
                            <th className="p-2 text-white">Sub Ledger Name</th>
                          </tr>
                        </thead>

                        <tbody
                          // style={tBodyStyle}
                          valign="middle">
                          {/* <ServiceTable
                            // serviceData={
                            //   currentTab === B2B_APP
                            //     ? filterServiceData(serviceData?.data?.data)
                            //     : serviceData?.data?.data
                            // }
                            register={register}
                            errors={errors}
                            control={control}
                            setValue={setValue}
                            setShowModal={setShowModal}
                            setCurParentGLCodeName={setCurParentGLCodeName}
                            // isParticularLoading={ParticularLoading}
                            // isParentGl={currentTab === SUPPLIER_TAB_NAME}
                            // currentTab={currentTab}
                            // setSupplier={setSelectedSupplierID}
                          /> */}
                          <CashFlowTable
                            cashFlowCaptions={cashFlowCaptions}
                            register={register}
                            errors={errors}
                            control={control}
                            setValue={setValue}
                            setShowModal={setShowModal}
                          />
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <Button
                        type="submit"
                        variant="primary"
                        className="mt-2"
                        // disabled={isLoading}
                      >
                        Submit
                      </Button>
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        // onClick={resetFormHandler}
                        // disabled={isLoading}
                      >
                        Clear
                      </button>
                    </div>
                  </form>

                  {/* modal */}
                  <SearchModal
                    show={showModal}
                    onClose={handleCloseModal}
                    size={'lg'}
                    criteria={'c'}
                    getItemFromParentGlTable={getItemFromParentGlTable}
                    status={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CFScoaMap;

