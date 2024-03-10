import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { allowOnlyIntegerNumber } from '../../utils/commonFunc';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { useForm } from 'react-hook-form';
import CommonInputFields from '../../components/common/CommonInputFields';

const CompaniesCommonGL = () => {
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
    console.log(data);
  };

  const {
    register,
    reset,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({ defaultValues: { id: 0, supplierId: 0 } });

  // Get particulars list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.VOUCHER_PARTICULAR_LIST +
      `?PageNumber=1&PageSize=100&ParticularType=${ParticularType.Common}`
  );

  //   console.log(data?.data?.data);

  return (
    <>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={COMP_COM_GL} />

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
                            data?.data?.data?.map((item) => (
                              <tr key={item?.id}>
                                <td className="px-3">
                                  <input
                                    {...register(`voucherParticularId`)}
                                    type="hidden"
                                    value={item.id}
                                  />
                                  {item.name}
                                </td>

                                <td className="px-3 pt-3">
                                  {/* <div className="position-relative"> */}
                                    <CommonInputFields
                                      errors={errors}
                                      type={'autocomplete'}
                                      placeholder={'Enter GL Code'}
                                      name={`chartOfAccountId`}
                                      control={control}
                                      asyncOptionsUrl={
                                        API.GlCode + `?isActive=true&glCode=`
                                      }
                                      getSelectedValue={(data) => {
                                        setValue(
                                          `chartOfAccountId`,
                                          data?.accountNo
                                        );
                                      }}
                                      onKeyPress={allowOnlyIntegerNumber}
                                      inputDisable={true}
                                      dataLabel={'accountNo'}
                                      dataValue={'accountNo'}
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
                                    name={`chartOfParentAccountId`}
                                    control={control}
                                    placeholder={'Enter GL Name'}
                                    disabled
                                  />
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <button type="submit" className="btn btn-primary mt-2">
                        Submit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        onClick={reset}>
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

export default CompaniesCommonGL;

