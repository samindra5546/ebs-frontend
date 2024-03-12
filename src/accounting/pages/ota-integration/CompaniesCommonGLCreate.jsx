import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { allowOnlyIntegerNumber } from '../../utils/commonFunc';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { useForm, useFieldArray } from 'react-hook-form';
import CommonInputFields, {
  CustomInput
} from '../../components/common/CommonInputFields';
import {
  notifyWarning,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import usePost from '../../hooks/use-post.hook';
import { useNavigate } from 'react-router-dom';

const CompaniesCommonGLCreate = () => {
  const navigate = useNavigate();
  const { COMP_COM_GL, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  // styles
  const tableContainerStyle = {
    height: '100%',
    maxHeight: '600px',
    overflow: 'auto'
  };

  const ParticularType = {
    Common: 1,
    Supplier: 2,
    NonSupplier: 3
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

  const onSubmit = (data) => {
    let payload = [];
    payload = data.dataSet
      .filter((item) => item.voucherParticularId > 0)
      .map(({ accountNo, accName, ...rest }) => rest);

    if (payload.length > 0) {
      //   console.log(payload);
      mutate(payload);
    } else notifyWarning('Can not submit empty data!');
  };

  const {
    // register,
    reset,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      dataSet: [
        {
          voucherParticularId: '',
          chartOfAccountId: '',
          supplierId: 0,
          chartOfParentAccountId: ''
        }
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'dataSet'
  });

  // Get particulars list
  const { data } = useGET(
    API.VOUCHER_PARTICULAR_LIST +
      `?PageNumber=1&PageSize=100&ParticularType=${ParticularType.Common}`
  );

  const getSelectedValueGlName = (obj, index, voucher) => {
    if (!obj) return;
    setValue(`${index}.chartOfAccountId`, obj?.id);
    // setValue(`${index}.accountNo`, obj?.accountNo);
    setValue(`${index}.voucherParticularId`, voucher?.id);
    setValue(`${index}.accName`, obj?.accName);
    setValue(`${index}.chartOfParentAccountId`, obj?.chartOfParentAccountId);
    setValue(`${index}.supplierId`, 0);
  };

  // const getSelectedValueGlName = (obj, index) => {
  //   if (!obj) return;
  //   setValue(`${index}.accountNo`, obj?.accountNo);
  //   setValue(`${index}.accName`, obj?.accName);
  //   setValue(`${index}.chartofAccountId`, obj?.id);
  //   setValue(`${index}.currentBalance`, obj?.currentBalance);
  //   setValue(`${index}.currentAccTypeId`, obj?.accTypeId);
  // };

  // console.log(data?.data?.data);

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    navigate(-1);
  };

  //Create Bank Branch
  const addEndPint = API.ADD_VOUCHER_PARTICULAR_GL_MAP_API;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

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
              title={'Voucher Particular With GL Map'}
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
                        className="table-responsive table-striped border-2 w-100"
                        // style={tableStyle}
                      >
                        <thead style={tHeadStyle}>
                          <tr>
                            <th className="table-primary p-2 text-white">
                              Particular Name
                            </th>
                            <th className="table-primary p-2 text-white">
                              GL Code
                            </th>
                            <th className="table-primary p-2 text-white">
                              GL Name
                            </th>
                          </tr>
                        </thead>

                        {/* insert the body from notepad */}
                        <tbody>
                          {data?.data?.data &&
                            data?.data?.data?.map((item, index) => (
                              <tr key={item?.id}>
                                <td className="px-3">{item.name}</td>

                                <td className="px-3 pt-3">
                                  {/* <div className="position-relative"> */}
                                  {/* <CommonInputFields
                                    errors={errors}
                                    type={'autocomplete'}
                                    placeholder={'Enter GL Code'}
                                    name={`dataSet.${index}.accountNo`}
                                    control={control}
                                    asyncOptionsUrl={
                                      API.GlCode + `?isActive=true&glCode=`
                                    }
                                    getSelectedValue={(obj) =>
                                      getSelectedValueGlName(
                                        obj,
                                        `dataSet.${index}`,
                                        item
                                      )
                                    }
                                    onKeyPress={allowOnlyIntegerNumber}
                                    inputDisable={true}
                                    dataLabel={'accountNo'}
                                    dataValue={'accountNo'}
                                  /> */}

                                  <CommonInputFields
                                    errors={errors}
                                    type={'autocomplete'}
                                    name={`dataSet.${index}.accountNo`}
                                    asyncOptionsUrl={
                                      API.GlCode + '?isActive=true&glCode='
                                    }
                                    dataLabel="accountNo"
                                    dataValue="accountNo"
                                    control={control}
                                    inputDisable={true}
                                    getSelectedValue={(obj) =>
                                      getSelectedValueGlName(
                                        obj,
                                        `dataSet.${index}`,
                                        item
                                      )
                                    }
                                  />

                                  {/* <Button
                                  className="position-absolute top-0 p-2"
                                  variant="outline-primary"
                                  style={{ right: 0 }}>
                                  <BiSearch
                                    size={25}
                                    onClick={() => {
                                      setShowModal(true);
                                      setCurParentGLCodeName(
                                        `${index}.${i}.accParent`
                                      );
                                    }}
                                  />
                                </Button> */}
                                  {/* </div> */}
                                </td>

                                <td className="px-3 pt-3">
                                  <CommonInputFields
                                    errors={errors}
                                    type={'text'}
                                    name={`dataSet.${index}.accName`}
                                    control={control}
                                    disabled={true}
                                  />
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <button
                        type="submit"
                        className="btn btn-primary mt-2"
                        disabled={isLoading}>
                        Submit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        onClick={reset}
                        disabled={isLoading}>
                        Clear
                      </button>
                    </div>
                  </form>

                  {/* modal */}
                  {/* <SearchModal
            show={showModal}
            onClose={handleCloseModal}
            size={'lg'}
            criteria={'p'}
            getItemFromParentGlTable={getItemFromParentGlTable}
            status={true}
          /> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompaniesCommonGLCreate;

