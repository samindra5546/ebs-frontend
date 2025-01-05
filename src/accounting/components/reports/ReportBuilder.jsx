import React, { Fragment } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../common/CommonCardHeader';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import { MdAddCircle } from 'react-icons/md';

const NestedFieldArray = ({ control, register, parentFieldIndex }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `fields.${parentFieldIndex}.props`
  });

  return (
    <fieldset>
      <legend> ---------------- Child Set ---------------- </legend>
      {fields.map((field, index) => (
        <fieldset key={field.id}>
          <legend>Child: {index}</legend>
          <label>Value:</label>
          <input
            {...register(`fields.${parentFieldIndex}.props.${index}.value`)}
          />
          <button type="button" onClick={() => remove(index)}>
            Remove (<i>Child Set</i>)
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        onClick={() =>
          append({
            value: ''
          })
        }>
        Append (<i>Child Set</i>)
      </button>
    </fieldset>
  );
};

const TableRowRenderer = ({ rowData }) => {
  return (
    rowData?.length > 0 &&
    rowData?.map((item, index) => (
      <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
        {item?.level === 1 && (
          <tr>
            <td className="p-3 text-wrap">{item?.caption}</td>
            <td></td>
            <td></td>
          </tr>
        )}
        {item?.level === 2 && (
          <tr>
            <td></td>
            <td className="p-3 text-wrap">
              <span>{item?.caption}</span>
              <Button
                type="button"
                style={{
                  padding: 0
                }}
                variant="none"
                onClick={() => {
                  console.log(`at index -> ${index}`);
                  // appendField(index, item)
                }}>
                <MdAddCircle
                  style={{
                    fontSize: '25px',
                    color: 'green'
                  }}
                />
              </Button>
            </td>
            <td></td>
          </tr>
        )}
        {item?.level === 3 && (
          <tr>
            <td></td>
            <td></td>
            <td className="p-3 text-wrap">
              <span>{item?.caption}</span>
              <Button
                type="button"
                style={{
                  padding: 0
                }}
                variant="none"
                onClick={() => {
                  console.log(`at index -> ${index}`);
                  // appendField(index, item)
                }}>
                <MdAddCircle
                  style={{
                    fontSize: '25px',
                    color: 'green'
                  }}
                />
              </Button>
            </td>
          </tr>
        )}
        {item?.financialReportCaptions?.length > 0 && (
          <TableRowRenderer rowData={item?.financialReportCaptions} />
        )}
      </Fragment>
    ))
  );
};

const ReportBuilder = () => {
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetFinancialReportMappedData
  );

  const { data: AllOperators } = useGET(API.GetDropdownForArithmeticOperation);
  const { data: AllMapWithOptions } = useGET(API.GetDropdownForMapWith);

  const {
    register,
    reset,
    control,
    handleSubmit,
    setValue,
    getValues,
    unregister
    // formState: { errors }
  } = useForm({
    defaultValues: {
      fields: [
        {
          props: [{ value: '' }],
          options: ['']
        }
      ]
    }
  });

  const onSubmit = (data) => {
    console.log(data);
  };

  const handleFormReset = () => {
    reset();
  };

  const { fields, append, remove } = useFieldArray({ control, name: 'fields' });

  return (
    <>
      <PageTitle
        motherMenu={`Reports`}
        activeMenu={`Report Builder`}
        // isBack
        // subMenus={['Create']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Builder'}
              disabledFilter
              disabledAdd
              enableExport={false}
            />
            <div className="row">
              <div className="card-body">
                <div className="form-validation">
                  {/* <form onSubmit={handleSubmit(onSubmit)}>
                    <fieldset>
                      <legend>Parent field array</legend>
                      {fields.map((field, index) => (
                        <fieldset key={field.id}>
                          <legend>
                            ---------------- Parent {index} ----------------
                          </legend>
                          <label>Options</label>
                          <select
                            {...register(`fields.${index}.options`)}
                            multiple>
                            <option value="" disabled>
                              Select an option
                            </option>
                            <option value="first">First</option>
                            <option value="second">Second</option>
                            <option value="third">Third</option>
                          </select>
                          <NestedFieldArray
                            control={control}
                            register={register}
                            parentFieldIndex={index}
                          />
                          <button type="button" onClick={() => remove(index)}>
                            Remove (<i>Parent</i>)
                          </button>
                        </fieldset>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          append({
                            props: [{ value: '' }],
                            options: ['']
                          })
                        }>
                        Append (<i>Parent</i>)
                      </button>
                    </fieldset>
                    <button className="btn btn-primary mt-2">Submit</button>
                    <button
                      className="btn btn-danger mt-2 mx-2"
                      type="button"
                      onClick={handleFormReset}>
                      Reset
                    </button>
                  </form> */}

                  {/* style={{
                        maxWidth: '300px',
                        wordWrap: 'break-word',
                        whiteSpace: 'normal'
                      }} */}

                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div>
                      <table
                        className="table table-responsive table-striped"
                        // style={tableStyle}
                      >
                        <thead className="text-center thead-primary">
                          <tr>
                            <th
                              className="p-2 text-white"
                              style={{ width: '20%' }}>
                              Level 1
                            </th>
                            <th className="p-2 text-white">Level 1</th>
                            <th className="p-2 text-white text-wrap">
                              Level 3
                            </th>
                          </tr>
                        </thead>
                        <tbody valign="middle">
                          <TableRowRenderer rowData={data?.data} />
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
                        onClick={() => {
                          reset();
                          setClearBtnToggle((prev) => !prev);
                        }}
                        // disabled={isLoading}
                      >
                        Clear
                      </button>
                    </div>
                  </form>

                  {/* <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'c'}
                  getItemFromParentGlTable={(data) =>
                    getItemFromParentGlTable(data, curCaption)
                  }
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

export default ReportBuilder;

