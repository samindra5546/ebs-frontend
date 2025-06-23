import React, { useEffect, useState, Fragment } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button
} from 'react-bootstrap';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { BiSearch } from 'react-icons/bi';
import CommonInputFields from '../common/CommonInputFields';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import { API } from '../../api/endpoints';

const ReportBuilderTableBody = ({
  financialReportCaptions,
  control,
  setValue,
  isParentGl,
  setShowModal,
  setCurParentGLCodeName,
  setCurCaption,
  getValues,
  unregister,
  deletedRows,
  setDeletedRows,
  triggerClear,
  watch,
  // currentReportType = null,
//   currentRef = null,
//   setLatestRef = () => null,
  availableOperations = [],
  availableForMapWithOptions = [],
  availableCaptionsOptions = [],
  tableLoading = false
}) => {
  const [rows, setRows] = useState({});

  const appendField = (rowIndex, item) => {
    setRows((prev) => ({
      ...prev,
      [rowIndex]: {
        ...prev[rowIndex],
        [item?.id]: [
          ...(prev[rowIndex]?.[item?.id] || []),
          {
            id: 0,
            mappedFinancialReportCaptionId: 0,
            financialReportCaptionId: 0,
            chartOfAccountId: 0,
            mapWith: 0,
            arithmeticOperation: 0
          }
        ]
      }
    }));
    // setLatestRef(`${item?.id}`);
  };

  const removeFromForm = (rowIndex, objectIndex, itemId) => {
    const values = getValues(`${rowIndex}`); // Get the array at the specified rowIndex
    // console.log(`rowIndex: ${rowIndex}`);
    // console.log(`fieldIndex: ${objectIndex}`);

    // console.log(values);
    // console.log(values[itemId][objectIndex]);

    if (values && values[itemId][objectIndex]) {
      // Unregister all fields for the specific object
      const fieldsToUnregister = Object.keys(values[itemId][objectIndex]).map(
        (fieldName) => `${rowIndex}.${objectIndex}.${fieldName}`
      );

      fieldsToUnregister.forEach((field) => {
        unregister(field);
      });

      // Remove the object from the form data array
      const updatedArray = values[itemId]?.filter(
        (_, idx) => idx !== objectIndex
      );

      // If the array is empty after removal, set the value to an empty array
      if (updatedArray.length === 0) {
        setValue(`${rowIndex}.${itemId}`, []);
      } else {
        // Update the form data array with the new state
        setValue(`${rowIndex}.${itemId}`, updatedArray);

        // Adjust the field names of the remaining items
        updatedArray.forEach((item, idx) => {
          Object.keys(item).forEach((fieldName) => {
            setValue(
              `${rowIndex}.${itemId}.${idx}.${fieldName}`,
              item[fieldName]
            );
          });
        });
      }

      // // Update the form data array with the new state
      // setValue(`${rowIndex}`, updatedArray);

      // // Adjust the field names of the remaining items
      // updatedArray.forEach((item, idx) => {
      //   Object.keys(item).forEach((fieldName) => {
      //     setValue(`${rowIndex}.${idx}.${fieldName}`, item[fieldName]);
      //   });
      // });
    }
  };

  const removeField = (rowIndex, fieldIndex, itemId) => {
    // console.log(`rowIndex: ${rowIndex}`);
    // console.log(`fieldIndex: ${fieldIndex}`);
    // console.log(`itemId: ${itemId}`);

    // Remove the form data for the specific field
    removeFromForm(rowIndex, fieldIndex, itemId);

    // Update the UI state to reflect the removed item
    setRows((prev) => {
      // Get the array corresponding to the specific itemId
      const updatedRow = prev[rowIndex]?.[itemId]?.filter(
        (_, i) => i !== fieldIndex
      );

      // Return the updated state
      return {
        ...prev,
        [rowIndex]: {
          ...prev[rowIndex],
          [itemId]: updatedRow
        }
      };
    });
  };

  const handleDeleteArr = (item) => {
    const dataFormat = {
      id: item?.id,
      financialReportCaptionId: item?.captionId,
      mappedFinancialReportCaptionId:
        item?.mappedCaptionId > 0 ? item?.captionInfo?.id : null,
      mapWith: item?.mapWith ?? null,
      chartOfAccountId: item?.chartOfAccountId ?? null,
      arithmeticOperation: item?.arithmeticOperation ?? null
    };

    setDeletedRows((prev) => [...prev, ...[{ ...dataFormat }]]);
  };

  useEffect(() => {
    setRows({});
  }, [triggerClear]);

  //   useEffect(() => {
  //     if (currentRef.current) {
  //       console.log(currentRef?.current);
  //       currentRef?.current?.scrollIntoView({
  //         behavior: 'smooth',
  //         block: 'start'
  //       });
  //     }
  //   }, [currentRef]);

  const renderTableRows = (items) => {
    return items?.map((item, index) => {
      const tableData = (
        <Accordion>
          {/* <Accordion ref={currentRef}> */}
          <AccordionItem>
            <AccordionHeader>
              {`${item?.caption} (${item?.code})`}
            </AccordionHeader>
            <AccordionBody>
              <div className="d-flex gap-2 flex-column">
                <div
                  className="d-flex gap-3 align-items-center"
                  style={{ paddingLeft: `${item?.level * 2}rem` }}>
                  <span
                    style={{
                      border: '1px solid var(--primary)',
                      borderRadius: '0.625rem',
                      padding: '0.375rem 0.75rem',
                      fontWeight: 'bold'
                    }}>
                    {`${item?.caption} (${item?.code})`}
                  </span>

                  <Button
                    type="button"
                    style={{
                      padding: 0
                    }}
                    variant="none"
                    onClick={() => appendField(index, item)}>
                    <MdAddCircle
                      style={{
                        fontSize: '25px',
                        color: 'green'
                      }}
                    />
                  </Button>
                </div>

                <div
                  style={{
                    paddingLeft: `${item?.level * 2}rem`
                  }}>
                  {item?.captionMaps?.length > 0 &&
                    item?.captionMaps
                      ?.filter((mapItem) => {
                        return !deletedRows?.some(
                          (deletedItem) => mapItem.id === deletedItem.id
                        );
                      })
                      ?.map((map, mapIndex) => (
                        <div
                          key={
                            mapIndex + Math.random().toString(36).substr(2, 9)
                          }
                          className="d-flex gap-1 mt-2">
                          <div>
                            <input
                              type="text"
                              className="form-control"
                              style={{ maxWidth: '220px' }}
                              id="val-mapWithName"
                              name="val-mapWithName"
                              autoComplete={'val-mapWithName'}
                              disabled
                              value={map?.mapWithName ?? ''}
                            />
                          </div>

                          <div>
                            <input
                              type="text"
                              className="form-control"
                              style={{ maxWidth: '100px' }}
                              id="val-arithmeticOperationName"
                              name="val-arithmeticOperationName"
                              autoComplete={'val-arithmeticOperationName'}
                              disabled
                              value={map?.arithmeticOperationName}
                            />
                          </div>

                          {map?.mappedCaptionId && (
                            <div>
                              <input
                                type="text"
                                className="form-control"
                                style={{ minWidth: '400px' }}
                                id="val-captionName"
                                name="val-captionName"
                                disabled
                                value={`${map?.captionInfo?.captionName} (${map?.captionInfo?.code})`}
                              />
                            </div>
                          )}

                          {map?.chartOfAccountId && (
                            <>
                              <div>
                                <input
                                  type="text"
                                  className="form-control"
                                  style={{ maxWidth: '100px' }}
                                  id="val-accountNo"
                                  name="val-accountNo"
                                  autoComplete={'val-accountNo'}
                                  disabled
                                  value={map?.chartOfAccount?.accountNo}
                                />
                              </div>

                              <div>
                                <input
                                  type="text"
                                  className="form-control"
                                  style={{ minWidth: '400px' }}
                                  id="val-accName"
                                  name="val-accName"
                                  autoComplete={'val-accName'}
                                  disabled
                                  value={map?.chartOfAccount?.accName}
                                />
                              </div>
                            </>
                          )}

                          <Button
                            onClick={() => handleDeleteArr(map)}
                            style={{ padding: 0 }}
                            variant="none">
                            <MdRemoveCircle
                              style={{ fontSize: '25px', color: 'red' }}
                            />
                          </Button>
                          {/* </div> */}
                        </div>
                      ))}

                  {rows[index]?.[item.id]?.map((_, fieldIndex) => (
                    <div
                      className="d-flex gap-1 mt-2"
                      key={
                        fieldIndex + Math.random().toString(36).substr(2, 9)
                      }>
                      <div>
                        <CommonInputFields
                          label={'Map With'}
                          floatingLabel={true}
                          type={'searchableDropdown'}
                          options={availableForMapWithOptions}
                          name={`${index}.${item.id}.${fieldIndex}.mapWith`}
                          control={control}
                          noBottomMargin
                          onChangeHandler={(data) => {
                            setValue(
                              `${index}.${item.id}.${fieldIndex}.financialReportCaptionId`,
                              item?.id
                            );
                            setValue(
                              `${index}.${item.id}.${fieldIndex}.code`,
                              data?.code
                            );
                            setValue(
                              `${index}.${item.id}.${fieldIndex}.arithmeticOperation`,
                              null
                            );
                            setValue(
                              `${index}.${item.id}.${fieldIndex}.mappedFinancialReportCaptionId`,
                              null
                            );

                            setValue(
                              `${index}.${item.id}.${fieldIndex}.accParent`,
                              null
                            );
                            setValue(
                              `${index}.${item.id}.${fieldIndex}.accName`,
                              null
                            );
                            setValue(
                              `${index}.${item.id}.${fieldIndex}.chartOfParentAccountId`,
                              null
                            );
                            setValue(
                              `${index}.${item.id}.${fieldIndex}.chartOfAccountId`,
                              null
                            );
                          }}
                        />
                      </div>
                      <div>
                        <CommonInputFields
                          label={'Operation'}
                          floatingLabel={true}
                          type={'searchableDropdown'}
                          options={availableOperations}
                          name={`${index}.${item.id}.${fieldIndex}.arithmeticOperation`}
                          control={control}
                          noBottomMargin
                        />
                      </div>

                      {watch(`${index}.${item.id}.${fieldIndex}.code`) ===
                      'COA' ? (
                        <>
                          <div className="position-relative">
                            <CommonInputFields
                              label={'COA'}
                              floatingLabel={true}
                              type={'autocomplete'}
                              placeholder={
                                isParentGl
                                  ? 'Enter GL Code'
                                  : 'Enter Sub Ledger Code'
                              }
                              name={`${index}.${item.id}.${fieldIndex}.accParent`}
                              control={control}
                              asyncOptionsUrl={
                                (isParentGl
                                  ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                  : API.GlCode) + `?isActive=true&glCode=`
                              }
                              getSelectedValue={(data) => {
                                if (isParentGl) {
                                  setValue(
                                    `${index}.${item.id}.${fieldIndex}.accName`,
                                    data?.accName
                                  );
                                  setValue(
                                    `${index}.${item.id}.${fieldIndex}.chartOfParentAccountId`,
                                    data?.id
                                  );
                                } else {
                                  setValue(
                                    `${index}.${item.id}.${fieldIndex}.accParent`,
                                    data?.accountNo
                                  );
                                  setValue(
                                    `${index}.${item.id}.${fieldIndex}.accName`,
                                    data?.accName
                                  );
                                  setValue(
                                    `${index}.${item.id}.${fieldIndex}.chartOfAccountId`,
                                    data?.id
                                  );
                                  // setValue(
                                  //   `${index}.${item.id}.${fieldIndex}.financialReportCaptionId`,
                                  //   item?.id
                                  // );
                                }
                              }}
                              inputDisable={true}
                              dataLabel={'accountNo'}
                              dataValue={'accountNo'}
                              noBottomMargin
                            />

                            <Button
                              className="position-absolute p-2"
                              variant="outline-primary"
                              style={{ right: 0, top: '2rem' }}
                              onClick={() => {
                                setShowModal(true);
                                setCurCaption(item);
                                setCurParentGLCodeName(
                                  `${index}.${item.id}.${fieldIndex}.accParent`
                                );
                              }}>
                              <BiSearch size={25} />
                            </Button>
                          </div>
                          <div>
                            <CommonInputFields
                              label={'Account'}
                              floatingLabel={true}
                              type={'text'}
                              name={`${index}.${item.id}.${fieldIndex}.accName`}
                              control={control}
                              placeholder={
                                isParentGl ? 'GL Name' : 'Sub Ledger Name'
                              }
                              disabled
                              noBottomMargin
                            />
                          </div>
                        </>
                      ) : (
                        <div style={{ minWidth: '400px' }}>
                          <CommonInputFields
                            label={'Caption'}
                            floatingLabel={true}
                            type={'searchableDropdown'}
                            options={availableCaptionsOptions}
                            name={`${index}.${item.id}.${fieldIndex}.mappedFinancialReportCaptionId`}
                            control={control}
                            noBottomMargin
                            optionMaxWidth="400px"
                          />
                        </div>
                      )}

                      <div className="align-self-end">
                        <Button
                          onClick={() =>
                            removeField(index, fieldIndex, item?.id)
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
                </div>
              </div>
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      );

      return (
        <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
          {item?.level === 1 && (
            <tr>
              <td style={{ backgroundColor: '#6c757d', color: '#fff' }}>
                <strong className="fs-4">Level 1</strong>
              </td>
              <td className="py-3 text-wrap">{tableData}</td>
            </tr>
          )}

          {item?.level === 2 && (
            <tr>
              <td style={{ backgroundColor: '#adb5bd', color: '#fff' }}>
                <strong className="fs-4" style={{ paddingLeft: '2rem' }}>
                  Level 2
                </strong>
              </td>
              <td className="py-3 text-wrap">{tableData}</td>
            </tr>
          )}

          {item?.level === 3 && (
            <tr>
              <td style={{ backgroundColor: '#e9ecef', color: '#fff' }}>
                <strong className="fs-4" style={{ paddingLeft: '4rem' }}>
                  {' '}
                  Level 3
                </strong>
              </td>
              <td className="py-3 text-wrap">{tableData}</td>
            </tr>
          )}

          {item?.level === 4 && (
            <tr>
              <td style={{ backgroundColor: '#918383', color: '#fff' }}>
                <strong className="fs-4" style={{ paddingLeft: '4rem' }}>
                  {' '}
                  Level 4
                </strong>
              </td>
              <td className="py-3 text-wrap">{tableData}</td>
            </tr>
          )}

          {item?.financialReportCaptions?.length > 0 &&
            renderTableRows(item?.financialReportCaptions)}
        </Fragment>
      );
    });
  };

  return tableLoading ? (
    <TableLoaderSkeleton rowCount={10} />
  ) : (
    <tbody
      // style={tBodyStyle}
      valign="middle">
      {renderTableRows(financialReportCaptions)}
    </tbody>
  );
};

export default ReportBuilderTableBody;

