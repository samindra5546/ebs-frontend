import React, { Fragment, useEffect, useState } from 'react';
import CommonInputFields, {
  CustomFieldLayout
} from '../../common/CommonInputFields';
import { Controller } from 'react-hook-form';
import { InputGroup } from 'react-bootstrap';
import { Form } from 'react-bootstrap';
import { allowOnlyIntegerNumber } from './../../../utils/commonFunc';
import { API } from './../../../api/endpoints';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Col } from 'react-bootstrap';

//icons
import { BiSearch } from 'react-icons/bi';
import SearchModal from '../../common/SearchModal';
import { FORM_TEXTS } from './../../../utils/formText';
import useGET from './../../../hooks/use-get.hook';
import TableNoDataFound from '../../common/TableNoDataFound';

function ServiceTable({
  serviceData,
  register,
  errors,
  control,
  setValue,
  setShowModal,
  setCurParentGLCodeName
}) {
  if (!serviceData && !serviceData?.length > 0)
    return (
      <TableNoDataFound title='No data found with this service id'/>
    );

  const groupWiseServiceData = serviceData.reduce((result, currentItem) => {
    const { voucherParticularName, serviceName} = currentItem || {};

    if (!result[serviceName]) {
      result[serviceName] = [];
    }

    if (result[serviceName]?.some(item => item === voucherParticularName)) {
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
}

// tab names
const COMMON_TABL_NAME = "tab-common";
const CLIENT_TAB_NAME = "tab-client";
const FLIGHT_TAB_NAME = "tab-flight";
const OTHER_TAB_NAME = "tab-other";

// service id
const FLIGHT_SERVICE_ID = "ServiceId=1"
const OTHER_SERVICE_ID = 'ServiceId=2&ServiceId=3&ServiceId=4&ServiceId=5&ServiceId=6&ServiceId=8'

const CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService = ({
  fieldList
}) => {
  const [showModal, setShowModal] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [currentTab, setCurrentTab] = useState(COMMON_TABL_NAME);
  const [currentServiceId, setCurrentServiceId] = useState(null);

  const  tabList = [
    {id: 3, code: COMMON_TABL_NAME, name: "Companies Common GL"},
    {id: 4, code: CLIENT_TAB_NAME, name: "Client Wise Parent GL"},
    {id: 5, code: FLIGHT_TAB_NAME, name: "Sub GL For Flight Services"},
    {id: 6, code: OTHER_TAB_NAME, name: "Sub GL For Other Services"},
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
    isLoading,
    refetch
  } = useGET(
    API.GET_VOUCHER_WISE_PARTICULAR_MAP_API +
      currentServiceId +
      '&pageSize=50&pageNumber=1'
  );

  function toggleServiceIdTab(tabId) {
    reset();

    if (tabId === FLIGHT_TAB_NAME) {
      setCurrentTab(tabId);
      setCurrentServiceId(FLIGHT_SERVICE_ID);
    } else if (tabId === OTHER_TAB_NAME) {
      setCurrentTab(tabId);
      setCurrentServiceId(OTHER_SERVICE_ID);
    } else {
      setCurrentTab(tabId);
      setCurrentServiceId(null);
    }
  }

  function onSubmit(data) {
    console.log('data: ', data);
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
    height: '100%',
    maxHeight: '600px',
    overflow: 'auto'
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
  }

  const tabStyle = (tabId) => {
    return {
      padding: '10px 15px',
      backgroundColor: tabId === currentTab ? "#c7ebfc" : "#fff",
      color: "#495057",
      fontWeight: 600,
      fontSize: '15px',
      border: tabId === currentTab ? '1px solid #dee2e6' : "1px solid #fff",
      borderRadius: '12px 12px 0px 0px',
      transition: 'all .3s ease-in-out',
      cursor: 'pointer',
    }
  }


  return (
    <div className="row">
      <div className="card-body">
        <div className="form-validation">
          <form
            className="form-valide"
            action="#"
            method="post"
            onSubmit={handleSubmit(onSubmit)}>
            <div style={tableContainerStyle} className="position-relative">
              <div
                style={tabContainerStyle}>
                  
                {tabList?.map((tab) => (
                  <div
                    key={tab.id}
                    onClick={() => toggleServiceIdTab(tab.code)}
                    style={tabStyle(tab.code)}
                  >
                    {tab.name}
                  </div>
                ))}
              </div>

              <table
                className="talbe table-responsive table-striped border-2 w-100"
                style={tableStyle}>
                <thead style={tHeadStyle}>
                  <tr>
                    <th className="table-primary p-2 text-white">
                      Service Name
                    </th>
                    <th className="table-primary p-2 text-white">GL Code</th>
                    <th className="table-primary p-2 text-white">GL Name</th>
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
  );
};

export default CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService;
