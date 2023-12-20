import React, { useEffect, useState } from 'react'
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

const CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService = ({
  fieldList
}) => {
  const [showModal, setShowModal] = useState(false);

  const {
    register,
    reset,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValue: {
      voucherParticularName: ""
    }
  }
  );

  function onSubmit(data) {
    console.log('data: ', data);
  }

  function getItemFromParentGlTable(data, index) {
    console.log('data: ', data);
    data?.accountNo && setValue(`accParent.${index}`, data?.accountNo);
  }

  function handleCloseModal() {
    setShowModal(false);
  }

  const dataList = [

    {
      "id": 115,
      "voucherParticularCode": "9999",
      "voucherTypeCode": "0010",
      "voucherParticularName": "Item for Clarification",
      "voucherType": "Accounting For Refund",
      "operationName": "Tour Payment Refund",
      "isDebit": false,
      "isSupplierWise": false,
      "serviceId": 6
    },
    {
      "id": 73,
      "voucherParticularCode": "0025",
      "voucherTypeCode": "0010",
      "voucherParticularName": "Tour Package Sales",
      "voucherType": "Accounting For Refund",
      "operationName": "Tour Payment Refund",
      "isDebit": true,
      "isSupplierWise": false,
      "serviceId": 6
    },
    {
      "id": 72,
      "voucherParticularCode": "0007",
      "voucherTypeCode": "0010",
      "voucherParticularName": "Bank Reconciliation GL",
      "voucherType": "Accounting For Refund",
      "operationName": "Tour Payment Refund",
      "isDebit": false,
      "isSupplierWise": false,
      "serviceId": 6
    },
    {
      "id": 70,
      "voucherParticularCode": "0023",
      "voucherTypeCode": "0009",
      "voucherParticularName": "Other Service Sales",
      "voucherType": "Accounting For Payment",
      "operationName": "Tour Payment Receive",
      "isDebit": false,
      "isSupplierWise": false,
      "serviceId": 6
    },
  ]

  // useEffect(() => {
  //   setValue('particularId', )
  // },[])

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
            {
              dataList?.map((data, index) => (
                <div
                  key={data.id}
                  className="row mx-0 px-0 d-flex align-items-center justify-content-center"
                >
                  {/* particular name field */}
                  <Col xs={12} sm={4}>
                    {/* hidden element to pass id */}
                    <input {...register(`particularId.${index}`)}
                      type='hidden'
                      value={data?.voucherParticularCode} />

                    <CommonInputFields
                      errors={errors}
                      name={`voucherParticularName.${index}`}
                      control={control}
                      type={'text'}
                      disabled={true}
                      value={data?.voucherParticularName}
                    />
                  </Col>

                  {/* gl code field */}
                  <Col xs={12} sm={4}>
                    <div className="position-relative">
                      <CommonInputFields
                        label={"Parent GL Code"}
                        errors={errors}
                        type={"autocomplete"}
                        name={`accParent.${index}`}
                        control={control}
                        asyncOptionsUrl={API.ChartOfParentAccountGetByGLCodeAndTypeId +
                          `?isActive=true&glCode=`}
                        getSelectedValue={(data) => {
                          setValue(`accParent.${index}`, data?.accountNo)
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
                          }}
                        />
                      </Button>
                    </div>
                  </Col>

                  {/* gl name field */}
                  <Col xs={12} sm={4}>
                    <CommonInputFields
                      label={"GL Name"}
                      errors={errors}
                      type={"text"}
                      name={`accName.${index}`}
                      control={control}
                      placeholder={'Enter GL Name'}
                    />
                  </Col>
                </div>)
              )
            }

            <button type='submit'>
              submit
            </button>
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