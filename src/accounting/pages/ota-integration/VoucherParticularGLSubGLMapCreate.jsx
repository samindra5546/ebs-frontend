import React, { Fragment, useState } from 'react';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import CommonInputFields from '../../components/common/CommonInputFields';
import { BiSearch } from 'react-icons/bi';
import { Button } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';
import SearchModal from '../../components/common/SearchModal';
import useGET from '../../hooks/use-get.hook';
import { useForm } from 'react-hook-form';
import { API } from '../../api/endpoints';
import { allowOnlyIntegerNumber } from '../../utils/commonFunc';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useNavigate } from 'react-router-dom';

const ServiceTable = ({
  serviceData,
  register,
  errors,
  control,
  setValue,
  setShowModal,
  setCurParentGLCodeName,
  isParticularLoading
}) => {
  if (!serviceData || serviceData.length === 0)
    return isParticularLoading ? (
      <TableNoDataFound title="Loading ..." messageType="primary" />
    ) : (
      <TableNoDataFound />
    );

  const groupWiseServiceData = serviceData.reduce((result, currentItem) => {
    const { voucherParticularName, serviceName } = currentItem || {};

    if (!result[serviceName]) {
      result[serviceName] = [];
    }

    if (result[serviceName]?.some((item) => item === voucherParticularName)) {
      return result;
    }

    result[serviceName].push(voucherParticularName);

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
                  {...register(`${index}.${i}.particularId`)}
                  type="hidden"
                  value={serviceData?.[i]?.voucherParticularCode}
                />
                {item}
              </td>

              <td className="px-3">
                <div className="position-relative">
                  <CommonInputFields
                    errors={errors}
                    type={'autocomplete'}
                    placeholder={'Enter GL Code'}
                    name={`${index}.${i}.accParent`}
                    control={control}
                    asyncOptionsUrl={
                      API.ChartOfParentAccountGetByGLCodeAndTypeId +
                      `?isActive=true&glCode=`
                    }
                    getSelectedValue={(data) => {
                      setValue(`${index}.${i}.accParent`, data?.accountNo);
                    }}
                    onKeyPress={allowOnlyIntegerNumber}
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
                  placeholder={'Enter GL Name'}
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

// tab names
const COMMON_TAB_NAME = 'tab-common';
const SUPPLIER_TAB_NAME = 'tab-supplier';
const FLIGHT_TAB_NAME = 'tab-flight';
const OTHER_TAB_NAME = 'tab-other';

const ParticularType = {
  Common: 1,
  Supplier: 2,
  NonSupplier: 3
};

// service id
const FLIGHT_SERVICE_ID = 'ServiceId=1';
const OTHER_SERVICE_ID =
  'ServiceId=2&ServiceId=3&ServiceId=4&ServiceId=5&ServiceId=6&ServiceId=7&ServiceId=8';

const VoucherParticularGLSubGLMapCreate = () => {
  const navigate = useNavigate();
  const { COMP_COM_GL, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  const [showModal, setShowModal] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [currentTab, setCurrentTab] = useState(COMMON_TAB_NAME);
  const [currentParticularID, setCurrentParticularID] = useState(
    ParticularType.Common
  );
  const [currentServiceId, setCurrentServiceId] = useState(
    `${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`
  );

  const tabList = [
    { id: 3, code: COMMON_TAB_NAME, name: 'Companies Common GL' },
    { id: 4, code: SUPPLIER_TAB_NAME, name: 'Supplier Wise Parent GL' },
    { id: 5, code: FLIGHT_TAB_NAME, name: 'Sub GL For Flight Services' },
    { id: 6, code: OTHER_TAB_NAME, name: 'Sub GL For Other Services' }
  ];

  const {
    register,
    reset,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm();

  // get service data
  const {
    data: serviceData,
    isLoading: ParticularLoading,
    refetch
  } = useGET(
    API.VOUCHER_TYPE_PARTICULAR_LIST +
      `?ParticularType=${currentParticularID}&${currentServiceId}&IsDistinctValue=true`
  );

  const toggleServiceIdTab = (tabId) => {
    reset();
    setCurrentTab(tabId);

    switch (tabId) {
      case COMMON_TAB_NAME:
        setCurrentServiceId(`${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`);
        setCurrentParticularID(ParticularType.Common);
        break;
      case SUPPLIER_TAB_NAME:
        setCurrentServiceId(`${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`);
        setCurrentParticularID(ParticularType.Supplier);
        break;
      case FLIGHT_TAB_NAME:
        setCurrentServiceId(FLIGHT_SERVICE_ID);
        setCurrentParticularID(ParticularType.Supplier);
        break;
      case OTHER_TAB_NAME:
        setCurrentServiceId(OTHER_SERVICE_ID);
        setCurrentParticularID(ParticularType.NonSupplier);
        break;
      default:
        return;
    }
  };

  function onSubmit(data) {
    console.log(data);
  }

  function getItemFromParentGlTable(data) {
    data?.accountNo && setValue(curParentGLCodeName, data?.accountNo);
  }

  function handleCloseModal() {
    setShowModal(false);
  }

  function resetFormHandler() {
    reset();
  }

  // styles
  const tableContainerStyle = {
    // height: '100%',
    // maxHeight: '600px',
    // overflow: 'auto'
  };

  const tableStyle = {
    // borderCollapse: 'separate',
    // borderSpacing: '0 5px',
  };

  const tHeadStyle = {
    position: 'sticky',
    top: 40,
    zIndex: 10,
    isolation: 'isolate',
    background: '#9568ff',
    color: 'white',
    borderRadius: '12px'
  };

  const tBodyStyle = {
    height: '100%',
    maxHeight: '450px',
    overflow: 'auto'
  };

  const tabContainerStyle = {
    position: 'sticky',
    display: 'flex',
    top: 0,
    zIndex: 10,
    isolation: 'isolate',
    overflow: 'hidden',
    background: 'white',
    transform: 'translate(2px, 3px)'
  };

  const tabStyle = (tabId) => {
    return {
      padding: '10px 15px',
      backgroundColor: tabId === currentTab ? '#c7ebfc' : '#fff',
      color: '#495057',
      fontWeight: 600,
      fontSize: '15px',
      border: tabId === currentTab ? '1px solid #dee2e6' : '1px solid #fff',
      borderRadius: '12px 12px 0px 0px',
      transition: 'all .3s ease-in-out',
      cursor: 'pointer'
    };
  };

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={COMP_COM_GL}
        isBack
        subMenus={['Create']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Supplierwise Particular With GL Map'}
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
                      style={tableContainerStyle}
                      className="position-relative">
                      <div style={tabContainerStyle}>
                        {tabList?.map((tab) => (
                          <div
                            key={tab.id}
                            onClick={() => toggleServiceIdTab(tab.code)}
                            style={tabStyle(tab.code)}>
                            {tab.name}
                          </div>
                        ))}
                      </div>

                      <table
                        className="table-hover table-responsive table-striped border-2 w-100"
                        style={tableStyle}>
                        <thead style={tHeadStyle}>
                          <tr>
                            <th className="table-primary p-2 text-white">
                              Particular Name
                            </th>
                            {currentTab === SUPPLIER_TAB_NAME ? (
                              <>
                                <th className="table-primary p-2 text-white">
                                  GL Code
                                </th>
                                <th className="table-primary p-2 text-white">
                                  GL Name
                                </th>
                              </>
                            ) : (
                              <>
                                <th className="table-primary p-2 text-white">
                                  Sub GL Code
                                </th>
                                <th className="table-primary p-2 text-white">
                                  Sub GL Name
                                </th>
                              </>
                            )}
                          </tr>
                        </thead>

                        <tbody style={tBodyStyle} valign="middle">
                          <ServiceTable
                            serviceData={serviceData?.data?.data}
                            register={register}
                            errors={errors}
                            control={control}
                            setValue={setValue}
                            setShowModal={setShowModal}
                            setCurParentGLCodeName={setCurParentGLCodeName}
                            isParticularLoading={ParticularLoading}
                          />
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <Button type="submit" variant="primary" className="mt-2">
                        {FORM_TEXTS.SUBMIT}
                      </Button>
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        onClick={resetFormHandler}>
                        {FORM_TEXTS.CLEAR}
                      </button>
                    </div>
                  </form>

                  {/* modal */}
                  <SearchModal
                    show={showModal}
                    onClose={handleCloseModal}
                    size={'lg'}
                    criteria={'p'}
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

export default VoucherParticularGLSubGLMapCreate;

