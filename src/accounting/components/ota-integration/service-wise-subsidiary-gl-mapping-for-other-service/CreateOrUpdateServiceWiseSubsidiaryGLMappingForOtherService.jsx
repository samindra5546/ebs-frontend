import React, { Fragment, useEffect, useState } from 'react'
import CommonInputFields, { CustomFieldLayout } from '../../common/CommonInputFields';
import { Controller } from 'react-hook-form';
import { InputGroup } from 'react-bootstrap';
import { Form } from 'react-bootstrap';
import { allowOnlyIntegerNumber } from './../../../utils/commonFunc';
import { API } from './../../../api/endpoints';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Col } from 'react-bootstrap';

//icons
import { BiSearch } from "react-icons/bi";
import SearchModal from '../../common/SearchModal';
import { FORM_TEXTS } from './../../../utils/formText';
import useGET from './../../../hooks/use-get.hook';


function ServiceTable({ serviceData, register, errors, control, setValue, setShowModal, setCurParentGLCodeName }) {
  if (!serviceData && !serviceData?.length > 0)
    return (
      <tr>
        <td colSpan={3} className='text-danger'>Sorry No Service Data Found!</td>
      </tr>
    )

  let currentServiceId = null;

  return serviceData?.map((data, index) => (
    <Fragment key={data?.id ?? index}>
      {(data?.serviceId !== currentServiceId) && <tr>
        <td>{`service id: ${data?.serviceId}`}</td>
      </tr>
      }

      <tr key={data.id ?? index}>
        <td className='px-3'>
          <input {...register(`${index}.particularId`)}
            type='hidden'
            value={data?.voucherParticularCode} />

          <span style={{ fontSize: '16px', lineHeight: '24px' }}>{data?.voucherParticularName}: </span>
        </td>

        <td className='px-3'>
          <div className="position-relative">
            <CommonInputFields
              errors={errors}
              type={"autocomplete"}
              placeholder={"Enter GL Code"}
              name={`${index}.accParent`}
              control={control}
              asyncOptionsUrl={API.ChartOfParentAccountGetByGLCodeAndTypeId +
                `?isActive=true&glCode=`}
              getSelectedValue={(data) => {
                setValue(`${index}.accParent`, data?.accountNo)
              }}
              onKeyPress={allowOnlyIntegerNumber}
              inputDisable={true}
              dataLabel={'accountNo'}
              dataValue={'accountNo'}
            />
            <Button
              className="position-absolute top-0 p-2"
              variant="outline-primary"
              style={{ right: 0 }}
            >
              <BiSearch
                size={25}
                onClick={() => {
                  setShowModal(true);
                  setCurParentGLCodeName(`${index}.accParent`)
                }}
              />
            </Button>
          </div>
        </td>

        <td className='px-3'>
          <CommonInputFields
            errors={errors}
            type={"text"}
            name={`${index}.accName`}
            control={control}
            placeholder={'Enter GL Name'}
          />
        </td>
      </tr>

      {currentServiceId = data?.serviceId}
    </Fragment>
  ))
}


const CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService = ({
  fieldList
}) => {
  const [showModal, setShowModal] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [currentTab, setCurrentTab] = useState('tab1');
  const [currentServiceId, setCurrentServiceId] = useState("ServiceId=6"); // 6, 7, 8, 9 , 10, 11

  const {
    register,
    reset,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm();

  // get service data
  const { data: serviceData, isLoading, refetch } = useGET(API.GET_VOUCHER_WISE_PARTICULAR_MAP_API + currentServiceId + "&pageSize=50&pageNumber=1")

  function toggleServiceIdTab(tabId) {
    reset();

    if (tabId !== 'tab1') {
      setCurrentTab('tab2');
      setCurrentServiceId('ServiceId=7&ServiceId=8&ServiceId=9&ServiceId=10&ServiceId=11')
    } else {
      setCurrentTab('tab1')
      setCurrentServiceId("ServiceId=6")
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

  console.log('cur service id: ', currentServiceId);
  console.log('cur tab : ', currentTab);

  // styles
  const tableContainerStyle = {
    height: '100%',
    maxHeight: '600px',
    overflow: 'auto'
  }

  const tableStyle = {
    // borderCollapse: 'separate',
    // borderSpacing: '0 5px',
  }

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
    overflow: 'auto',

  }

  return (
    <div className="row">
      <div className="card-body">
        <div className="form-validation">
          <form
            className="form-valide"
            action="#"
            method="post"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div style={tableContainerStyle} className='position-relative'>
              {/* <div className='position-absolute top-0' style={{height: 5, background: 'white', zIndex: 22, isolation: 'isolate'}}>d</div> */}
              <div style={{

                position: 'sticky',
                top: 0,
                zIndex: 10,
                isolation: 'isolate',
                overflow: 'hidden',
                background: 'white',
                transform: 'translate(2px, 3px)'
              }}>
                <Button
                  variant={`${currentTab === 'tab1' ? 'primary' : 'dark'}`}
                  className={'rounded-0'}
                  onClick={() => toggleServiceIdTab('tab1')}
                  style={{ borderRadius: '12px 12px 0px 0px !important' }}
                >
                  Tab 1
                </Button>

                <Button
                  variant={`${currentTab === 'tab1' ? 'dark' : 'primary'}`}
                  className={'rounded-0'}
                  onClick={() => toggleServiceIdTab('tab2')}
                >
                  Tab 2
                </Button>
              </div>

              <table className='talbe table-responsive table-striped border-2 w-100' style={tableStyle}>
                <thead style={tHeadStyle}>
                  <tr>
                    <th className='table-primary p-2 text-white'>Service Name</th>
                    <th className='table-primary p-2 text-white'>GL Code</th>
                    <th className='table-primary p-2 text-white'>GL Name</th>
                  </tr>
                </thead>

                <tbody style={tBodyStyle} valign='middle'>
                  <tr>
                    <td colSpan={3} style={{ opacity: '0' }}>.</td>
                  </tr>
                  <ServiceTable serviceData={serviceData?.data?.data ?? []} register={register} errors={errors} control={control} setValue={setValue} setShowModal={setShowModal} setCurParentGLCodeName={setCurParentGLCodeName} />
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
            size={"lg"}
            criteria={"p"}
            getItemFromParentGlTable={getItemFromParentGlTable}
            status={true}
          />
        </div>
      </div>
    </div>
  )
}

export default CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService