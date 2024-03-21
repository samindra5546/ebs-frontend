import React, { Fragment } from 'react'
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle'
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';

import { useForm } from 'react-hook-form';
import { Button, Table } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';
import ParticularFormTable from '../../components/ota-integration/table/ParticularFormTable';

function ParticularWiseGLCreateAndMap() {
  const { PARTICULAR_WISE_GL_CREATE_AND_MAP, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  // other content
  const tableHeadings = [
    { id: 0, className: 'text-white', label: 'Particular Name' },
    { id: 1, className: 'text-white', label: 'Parent GL Name' },
    { id: 2, className: 'text-white', label: 'Parent GL Code' },
    { id: 3, className: 'text-white', label: 'Parent GL Type' },
    { id: 4, className: 'text-white', label: 'GL Name' },
  ];

  const {
    register,
    reset,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm();

  function onSubmit() {
    //
  }

  return (
    <Fragment>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={PARTICULAR_WISE_GL_CREATE_AND_MAP} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Particular Wise GL Create & Map'}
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
                    <Table
                      responsive
                      className="primary-table-bordered table-bordered table-hover">
                      <thead className="thead-primary">
                        <tr>
                          {tableHeadings.map((th) => (<th key={th.id} className={th.className}>{th.label}</th>))}
                        </tr>
                      </thead>

                      <tbody>
                        <ParticularFormTable/>
                        {/* <ServiceTable
                            serviceData={serviceData?.data?.data}
                            register={register}
                            errors={errors}
                            control={control}
                            setValue={setValue}
                            setShowModal={setShowModal}
                            setCurParentGLCodeName={setCurParentGLCodeName}
                            isParticularLoading={ParticularLoading}
                            isParentGl={currentTab === SUPPLIER_TAB_NAME}
                            currentTab={currentTab}
                            setSupplier={setSelectedSupplierID}
                          /> */}
                      </tbody>
                    </Table>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <Button
                        type="submit"
                        variant="primary"
                        className="mt-2"
                        // disabled={isLoading}
                        >
                        {FORM_TEXTS.SUBMIT}
                      </Button>
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        // onClick={resetFormHandler}
                        // disabled={isLoading}
                        >
                        {FORM_TEXTS.CLEAR}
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
    </Fragment>
  )
}

export default ParticularWiseGLCreateAndMap