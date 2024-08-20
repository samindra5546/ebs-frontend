import React, { Fragment, useEffect, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import SearchModal from '../../components/common/SearchModal';
import { useForm, useFieldArray } from 'react-hook-form';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import { BiSearch } from 'react-icons/bi';
import { API } from '../../api/endpoints';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { Button } from 'react-bootstrap';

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
            cashFlowCaptions: [],
            captionAndChartOfAccountMaps: [
              {
                id: 1,
                cashFlowCaptionId: 14,
                chartOfAccountId: 34,
                chartOfAccount: {
                  id: 34,
                  accountNo: '1001110000004',
                  accName: 'Workstation'
                }
              },
              {
                id: 2,
                cashFlowCaptionId: 14,
                chartOfAccountId: 258,
                chartOfAccount: {
                  id: 258,
                  accountNo: '10011100022',
                  accName: 'Test 55'
                }
              }
            ]
          },
          {
            id: 15,
            caption: 'Amortization Expense',
            level: 3,
            parentId: 8,
            order: 2,
            isActive: true,
            cashFlowCaptions: [],
            captionAndChartOfAccountMaps: [
              {
                id: 1,
                cashFlowCaptionId: 15,
                chartOfAccountId: 8888,

                chartOfAccount: {
                  id: 8888,
                  accountNo: '100111000000023',
                  accName: 'Electronics'
                }
              },
              {
                id: 2,
                cashFlowCaptionId: 15,
                chartOfAccountId: 479,
                chartOfAccount: {
                  id: 479,
                  accountNo: '100111000000022',
                  accName: 'Computer & Laptop'
                }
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
            cashFlowCaptions: []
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

const CashFlowTable = ({
  cashFlowCaptions,
  // register,
  // errors,
  control,
  setValue,
  isParentGl,
  setShowModal,
  setCurParentGLCodeName,
  setCurCaption,
  getValues,
  unregister,
  deletedRows,
  setDeletedRows
  // fields,
  // append,
  // remove
}) => {
  const [rows, setRows] = useState({
    // 0: [{ captionId: 0, chartOfAccountId: 0 }]
  });

  const appendField = (rowIndex) => {
    setRows((prev) => ({
      ...prev,
      [rowIndex]: [
        ...(prev[rowIndex] || []),
        { id: 0, cashFlowCaptionId: 0, chartOfAccountId: 0 }
      ]
    }));
  };

  const removeFromForm = (rowIndex, objectIndex) => {
    const values = getValues(`${rowIndex}`); // Get the array at the specified rowIndex

    if (values && values[objectIndex]) {
      // Unregister all fields for the specific object
      const fieldsToUnregister = Object.keys(values[objectIndex]).map(
        (fieldName) => `${rowIndex}.${objectIndex}.${fieldName}`
      );

      fieldsToUnregister.forEach((field) => {
        unregister(field);
      });

      // Remove the object from the form data array
      const updatedArray = values.filter((_, idx) => idx !== objectIndex);

      // Update the form data array with the new state
      setValue(`${rowIndex}`, updatedArray);

      // Adjust the field names of the remaining items
      updatedArray.forEach((item, idx) => {
        Object.keys(item).forEach((fieldName) => {
          setValue(`${rowIndex}.${idx}.${fieldName}`, item[fieldName]);
        });
      });
    }
  };

  const removeField = (rowIndex, fieldIndex) => {
    // Remove the form data for the specific field
    removeFromForm(rowIndex, fieldIndex);

    // Update the UI state to reflect the removed item
    setRows((prev) => {
      const updatedRow = prev[rowIndex].filter((_, i) => i !== fieldIndex);
      return {
        ...prev,
        [rowIndex]: updatedRow
      };
    });
  };

  const handleDeleteArr = (id, cashFlowCaptionId, chartOfAccountId) => {
    setDeletedRows((prev) => [
      ...prev,
      ...[{ id, cashFlowCaptionId, chartOfAccountId }]
    ]);
  };

  // useEffect(() => {
  //   console.log(deletedRows);
  // }, [deletedRows]);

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
            <td>
              <div className="d-flex align-items-center justify-content-end gap-2">
                <span>{item?.caption}</span>

                <Button
                  type="button"
                  style={{
                    padding: 0
                  }}
                  variant="none"
                  onClick={() => appendField(index)}>
                  <MdAddCircle
                    style={{
                      fontSize: '25px',
                      color: 'green'
                    }}
                  />
                </Button>
              </div>
            </td>

            <td colSpan={2}>
              {item?.captionAndChartOfAccountMaps?.length > 0 &&
                item?.captionAndChartOfAccountMaps
                  ?.filter((mapItem) => {
                    return !deletedRows?.some(
                      (deletedItem) =>
                        mapItem.id === deletedItem.id &&
                        mapItem.cashFlowCaptionId ===
                          deletedItem.cashFlowCaptionId &&
                        mapItem.chartOfAccountId ===
                          deletedItem.chartOfAccountId
                    );
                  })
                  ?.map((map, mapIndex) => (
                    <div
                      key={mapIndex}
                      className="d-flex gap-3 mt-2 justify-content-evenly">
                      <div>
                        <input
                          type="text"
                          className="form-control"
                          id="val-accountNo"
                          name="val-accountNo"
                          autoComplete={'val-accountNo'}
                          disabled
                          value={map?.chartOfAccount?.accountNo}
                        />
                      </div>
                      <div className="ps-3 d-flex align-items-center gap-4">
                        <input
                          type="text"
                          className="form-control"
                          id="val-accName"
                          name="val-accName"
                          autoComplete={'val-accName'}
                          disabled
                          value={map?.chartOfAccount?.accName}
                        />
                        <Button
                          onClick={() =>
                            handleDeleteArr(
                              map?.id,
                              map?.cashFlowCaptionId,
                              map?.chartOfAccountId
                            )
                          }
                          style={{ padding: 0 }}
                          variant="none">
                          <MdRemoveCircle
                            style={{ fontSize: '25px', color: 'red' }}
                          />
                        </Button>
                      </div>
                    </div>
                  ))}

              {rows[index]?.map((_, fieldIndex) => (
                <div
                  className="d-flex gap-3 mt-2 justify-content-evenly"
                  key={fieldIndex}>
                  <div className="position-relative">
                    <CommonInputFields
                      type={'autocomplete'}
                      placeholder={
                        isParentGl ? 'Enter GL Code' : 'Enter Sub Ledger Code'
                      }
                      name={`${index}.${fieldIndex}.accParent`}
                      control={control}
                      asyncOptionsUrl={
                        (isParentGl
                          ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                          : API.GlCode) + `?isActive=true&glCode=`
                      }
                      getSelectedValue={(data) => {
                        if (isParentGl) {
                          //ignore this part
                          setValue(
                            `${index}.${fieldIndex}.accName`,
                            data?.accName
                          );
                          setValue(
                            `${index}.${fieldIndex}.chartOfParentAccountId`,
                            data?.id
                          );
                        } else {
                          // console.log(data);
                          setValue(
                            `${index}.${fieldIndex}.accParent`,
                            data?.accountNo
                          );
                          setValue(
                            `${index}.${fieldIndex}.accName`,
                            data?.accName
                          );
                          setValue(
                            `${index}.${fieldIndex}.chartOfAccountId`,
                            data?.id
                          );
                          setValue(
                            `${index}.${fieldIndex}.cashFlowCaptionId`,
                            item?.id
                          );
                        }
                      }}
                      inputDisable={true}
                      dataLabel={'accountNo'}
                      dataValue={'accountNo'}
                      style={{ marginBottom: '-12px' }}
                    />
                    <Button
                      className="position-absolute top-0 p-2"
                      variant="outline-primary"
                      style={{ right: 0 }}
                      onClick={() => {
                        setShowModal(true);
                        setCurCaption(item);
                        setCurParentGLCodeName(
                          `${index}.${fieldIndex}.accParent`
                        );
                      }}>
                      <BiSearch size={25} />
                    </Button>
                  </div>

                  <div className="ps-3 d-flex align-items-center gap-4">
                    <CommonInputFields
                      type={'text'}
                      name={`${index}.${fieldIndex}.accName`}
                      control={control}
                      placeholder={isParentGl ? 'GL Name' : 'Sub Ledger Name'}
                      disabled
                      style={{ marginBottom: '-12px' }}
                    />

                    <Button
                      onClick={() => removeField(index, fieldIndex)}
                      style={{ padding: 0 }}
                      variant="none">
                      <MdRemoveCircle
                        style={{ fontSize: '25px', color: 'red' }}
                      />
                    </Button>
                  </div>
                </div>
              ))}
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
  const [curCaption, setCurCaption] = useState({});
  const [deletedRows, setDeletedRows] = useState([]);

  const { CFS_COA_MAP, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  const {
    // register,
    reset,
    control,
    handleSubmit,
    setValue,
    getValues,
    unregister
    // formState: { errors }
  } = useForm({
    // defaultValues: {
    //   captionCoAMaps: [{ id: 0, cashFlowCaptionId: 0, chartOfAccountId: 0 }]
    // }
  });

  const handleCloseModal = () => {
    setShowModal(false);
  };

  // const { fields, append, remove } = useFieldArray({
  //   control,
  //   name: 'captionCoAMaps'
  // });

  const getItemFromParentGlTable = (data, item) => {
    // console.log(data);
    // console.log(curParentGLCodeName);
    const [rowIndex, fieldIndex] = curParentGLCodeName.split('.').map(Number);

    if (data?.accountNo) {
      setValue(`${rowIndex}.${fieldIndex}.accParent`, data?.accountNo);
      setValue(`${rowIndex}.${fieldIndex}.accName`, data?.accName);
      setValue(`${rowIndex}.${fieldIndex}.chartOfAccountId`, data?.id);
      setValue(`${rowIndex}.${fieldIndex}.cashFlowCaptionId`, item?.id);
    }
  };

  const prepareDataToSubmit = (inputData) => {
    const addedItems = [];

    Object.keys(inputData).forEach((key) => {
      inputData[key].forEach((item) => {
        const { cashFlowCaptionId, chartOfAccountId } = item;

        // Check if both cashFlowCaptionId and chartOfAccountId are valid
        if (cashFlowCaptionId && chartOfAccountId) {
          addedItems.push({
            cashFlowCaptionId: cashFlowCaptionId,
            chartOfAccountId: chartOfAccountId
          });
        }
      });
    });

    return {
      addedItems,
      deletedItems: deletedRows?.length > 0 ? deletedRows : []
    };
  };

  function onSubmit(data) {
    console.log(prepareDataToSubmit(data));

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
                        <thead style={tHeadStyle} className="text-center">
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
                          <CashFlowTable
                            cashFlowCaptions={cashFlowCaptions}
                            // register={register}
                            // errors={errors}
                            control={control}
                            setValue={setValue}
                            setShowModal={setShowModal}
                            setCurParentGLCodeName={setCurParentGLCodeName}
                            setCurCaption={setCurCaption}
                            getValues={getValues}
                            unregister={unregister}
                            deletedRows={deletedRows}
                            setDeletedRows={setDeletedRows}
                            // fields={fields}
                            // append={append}
                            // remove={remove}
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
                        onClick={() => reset()}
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

export default CFScoaMap;

