import React, { Fragment, useEffect, useRef, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../common/CommonCardHeader';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import SearchModal from '../common/SearchModal';
import CommonInputFields from '../common/CommonInputFields';
import usePost from '../../hooks/use-post.hook';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { ReportType } from '../../utils/constants';
import ReportBuilderTableBody from './ReportBuilderTableBody';

const ReportBuilder = () => {
  const { control: testControl, watch: testWatch } = useForm({
    defaultValues: { reportType: 1 }
  });

  const { data, isLoading, isError, error, refetch } = useGET(
    `${API.GetFinancialReportMappedData}?reportType=${testWatch('reportType')}`,
    {},
    !!testWatch('reportType')
  );

  const { data: availableOperations } = useGET(
    API.GetDropdownForArithmeticOperation
  );
  const { data: availableForMapWith } = useGET(API.GetDropdownForMapWith);
  const availableForMapWithOptions =
    availableForMapWith?.data?.map((item) => ({
      ...item
    })) || [];
  const { data: availableCaptions } = useGET(
    `${API.frc_dropdown_for_captions__api}?reportType=${testWatch('reportType')}`,
    {},
    !!testWatch('reportType')
  );
  const availableCaptionsOptions = availableCaptions?.data?.map((item) => ({
    ...item,
    name: `${item?.name} (${item?.code})`
  }));

  const [showModal, setShowModal] = useState(false);
  const [clearBtnToggle, setClearBtnToggle] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [curCaption, setCurCaption] = useState({});
  const [deletedRows, setDeletedRows] = useState([]);

  const {
    // register,
    reset,
    control,
    handleSubmit,
    setValue,
    getValues,
    unregister,
    watch
    // formState: { errors }
  } = useForm({
    // defaultValues: {
    //   captionCoAMaps: [{ id: 0, financialReportCaptionId: 0, chartOfAccountId: 0 }]
    // }
  });

  const handleCloseModal = () => {
    setShowModal(false);
  };

  //success response
  const onSuccess = (message) => {
    setDeletedRows([]);
    setClearBtnToggle((prev) => !prev);
    notifySuccess(message);

    refetch();
    reset();
    // closeBtn();
  };

  //Add caption
  const AddMap = API.AddFinancialReportMappedData;
  const { mutate, isLoading: addInProgress } = usePost(AddMap, onSuccess);

  const getItemFromParentGlTable = (data, item) => {
    // console.log(data);
    // console.log(curParentGLCodeName);
    const [rowIndex, itemId, fieldIndex] = curParentGLCodeName
      .split('.')
      .map(Number);

    if (data?.accountNo) {
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.accParent`,
        data?.accountNo
      );
      setValue(`${rowIndex}.${itemId}.${fieldIndex}.accName`, data?.accName);
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.chartOfAccountId`,
        data?.id
      );
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.financialReportCaptionId`,
        item?.id
      );
    }
  };

  const prepareDataToSubmit = (inputData) => {
    const addedItems = [];

    Object.keys(inputData).forEach((key) => {
      const nestedArray = inputData[key];

      if (Array.isArray(nestedArray)) {
        nestedArray.forEach((item) => {
          if (Array.isArray(item)) {
            item.forEach((nestedItem) => {
              const {
                financialReportCaptionId = null,
                mappedFinancialReportCaptionId = null,
                mapWith = null,
                chartOfAccountId = null,
                arithmeticOperation = null
              } = nestedItem;

              if (
                financialReportCaptionId &&
                mapWith &&
                arithmeticOperation &&
                ((chartOfAccountId && !mappedFinancialReportCaptionId) ||
                  (!chartOfAccountId && mappedFinancialReportCaptionId))
              ) {
                addedItems.push({
                  mappedFinancialReportCaptionId:
                    mappedFinancialReportCaptionId > 0
                      ? mappedFinancialReportCaptionId
                      : null,
                  financialReportCaptionId,
                  chartOfAccountId:
                    chartOfAccountId > 0 ? chartOfAccountId : null,
                  mapWith,
                  arithmeticOperation
                });
              }
            });
          }
        });
      }
    });

    return {
      addedItems: addedItems,
      deletedItems: deletedRows?.length > 0 ? deletedRows : []
    };
  };

  // const prepareDataToSubmit = (inputData) => {
  //   console.log(inputData)
  //   const addedItems = [];

  //   Object.keys(inputData).forEach((key) => {
  //     inputData[key]?.forEach((item) => {
  //       // Ensure that the item exists and is an array with at least one element
  //       if (item && Array.isArray(item) && item[0]) {
  //         const {
  //           mappedFinancialReportCaptionId = null,
  //           financialReportCaptionId = null,
  //           chartOfAccountId = null,
  //           mapWith = null,
  //           arithmeticOperation = null
  //         } = item[0];

  //         // Add item only if conditions are met
  //         if (
  //           financialReportCaptionId &&
  //           mapWith &&
  //           arithmeticOperation &&
  //           ((chartOfAccountId && !mappedFinancialReportCaptionId) ||
  //             (!chartOfAccountId && mappedFinancialReportCaptionId))
  //         ) {
  //           addedItems.push({
  //             mappedFinancialReportCaptionId,
  //             financialReportCaptionId,
  //             chartOfAccountId,
  //             mapWith,
  //             arithmeticOperation
  //           });
  //         }
  //       }
  //     });
  //   });

  //   return {
  //     addedItems: addedItems,
  //     deletedItems: deletedRows?.length > 0 ? deletedRows : []
  //   };
  // };

  //   const prepareDataToSubmit = (inputData) => {
  //     const addedItems = [];

  //     Object.keys(inputData).forEach((key) => {
  //       inputData[key]?.forEach((item) => {
  //         // Ensure that the item exists and is an array with at least one element
  //         if (item && Array.isArray(item) && item[0]) {
  //           const {
  //             mappedFinancialReportCaptionId = null,
  //             financialReportCaptionId = null,
  //             chartOfAccountId = null,
  //             mapWith = null,
  //             arithmeticOperation = null
  //           } = item[0];
  //           //   const { financialReportCaptionId, chartOfAccountId } = item[0];

  //           // Only add the item if both financialReportCaptionId and chartOfAccountId are present
  //           if (financialReportCaptionId && mapWith && arithmeticOperation) {
  //             addedItems.push({
  //               mappedFinancialReportCaptionId,
  //               financialReportCaptionId,
  //               chartOfAccountId,
  //               mapWith,
  //               arithmeticOperation
  //             });
  //           }
  //         }
  //       });
  //     });

  //     return {
  //       addedItems,
  //       deletedItems: deletedRows?.length > 0 ? deletedRows : []
  //     };
  //   };

  const onSubmit = (data) => {
    const formData = prepareDataToSubmit(data);
    console.log(formData);

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('Can not submit empty data!');
      return;
    } else mutate(formData);
  };

  const handleReportChange = (data) => {
    // console.log(data);

    setDeletedRows([]);
    reset();
  };

  const currentRef = useRef(null);

  return (
    <>
      <PageTitle motherMenu={`Reports`} activeMenu={`Builder`} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Report Builder configuration'}
              disabledFilter
              disabledAdd
              enableExport={false}
            />
            <div className="card-body">
              <div className="row">
                <div className="col-6">
                  <CommonInputFields
                    label={'Report Type'}
                    type={'searchableDropdown'}
                    options={[
                      {
                        id: ReportType.Balance,
                        name: 'Balance Sheet Report'
                      },
                      {
                        id: ReportType.Income,
                        name: 'Income Statement Report'
                      },
                      {
                        id: ReportType.CashFlow,
                        name: 'Cash Flow Report'
                      }
                    ]}
                    name={`reportType`}
                    control={testControl}
                    onChangeHandler={handleReportChange}
                  />
                </div>
              </div>
            </div>

            <div className="row">
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div
                      className="table-responsive"
                      //   style={tableContainerStyle}
                      // className="position-relative"
                    >
                      <table
                        className="table table-responsive"
                        // style={tableStyle}
                      >
                        <thead className="text-center thead-primary">
                          <tr>
                            <th>Level</th>
                            <th>Mappings</th>
                          </tr>
                        </thead>

                        <ReportBuilderTableBody
                          financialReportCaptions={data?.data}
                          control={control}
                          setValue={setValue}
                          setShowModal={setShowModal}
                          setCurParentGLCodeName={setCurParentGLCodeName}
                          setCurCaption={setCurCaption}
                          getValues={getValues}
                          unregister={unregister}
                          deletedRows={deletedRows}
                          setDeletedRows={setDeletedRows}
                          triggerClear={clearBtnToggle}
                          watch={watch}
                          // currentReportType={testWatch('reportType')}
                          // currentRef={currentRef}
                          // setLatestRef={(data) => {
                          //   currentRef.current = data;
                          //   console.log(data);
                          // }}
                          availableOperations={availableOperations?.data || []}
                          availableForMapWithOptions={
                            availableForMapWithOptions || []
                          }
                          availableCaptionsOptions={
                            availableCaptionsOptions || []
                          }
                          tableLoading={false}
                        />
                      </table>
                    </div>

                    <div
                      className="d-flex align-items-center justify-content-center gap-3"
                      style={{
                        position: 'fixed',
                        bottom: '4rem',
                        right: '2rem',
                        zIndex: 9999,
                        backgroundColor: '#fff',
                        padding: '0.625rem 2rem',
                        borderRadius: '0.625rem',
                        boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                        border: '1px solid var(--primary)'
                      }}>
                      <Button
                        type="button"
                        variant="danger"
                        onClick={() => {
                          reset();
                          setClearBtnToggle((prev) => !prev);
                        }}
                        // disabled={isLoading}
                      >
                        Clear
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        // disabled={isLoading}
                      >
                        Submit
                      </Button>
                    </div>
                  </form>

                  {/* modal */}
                  <SearchModal
                    show={showModal}
                    onClose={handleCloseModal}
                    size={'lg'}
                    criteria={'c'}
                    getItemFromParentGlTable={(data) =>
                      getItemFromParentGlTable(data, curCaption)
                    }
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

export default ReportBuilder;

