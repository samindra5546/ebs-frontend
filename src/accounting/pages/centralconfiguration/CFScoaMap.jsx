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

const captionList = [
  {
    name: 'Depreciation Expense',
    id: 1
  },
  {
    name: 'Amortization Expense',
    id: 2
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

const CFScoaMap = () => {
  const tHeadStyle = {
    position: 'sticky',
    top: 40,
    zIndex: 10,
    isolation: 'isolate',
    background: '#9568ff',
    color: 'white',
    borderRadius: '12px'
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
                        className="table-hover table-responsive table-striped border-2 w-100"
                        // style={tableStyle}
                      >
                        <thead style={tHeadStyle}>
                          <tr>
                            <th className="table-primary p-2 text-white">
                              Particular
                            </th>

                            <th className="table-primary p-2 text-white">
                              Details
                            </th>
                            <th className="table-primary p-2 text-white">
                              Sub Ledger Code
                            </th>
                            <th className="table-primary p-2 text-white">
                              Sub Ledger Name
                            </th>
                          </tr>
                        </thead>

                        <tbody
                          // style={tBodyStyle}
                          valign="middle">
                          <ServiceTable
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

