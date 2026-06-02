import React, { Fragment } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { Row, Col, Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import {
  MdAdd,
  MdCheck,
  MdClose,
  MdDelete,
  MdModeEditOutline
} from 'react-icons/md';

const DimensionSetup = () => {
  const { CONFIG_TITLE_TXT, DIM_TXT } = BREADCRUMB_TEXT.config;

  const { reset, control, handleSubmit, setValue, watch } = useForm({});

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'root'
  });

  const handleAddRoot = () => {
    append({
      parentId: null,
      name: '',
      code: '',
      isEditing: true
    });
  };

  const handleFormSubmit = (data) => {
    console.log('Form Data:', data);
  };

  const handleFormReset = () => {
    reset();
  };

  return (
    <>
      <AccPageTitle
        activeMenu={DIM_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={DIM_TXT}
      />

      <div className="card p-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <p>Dimension Types (use + on a row to add a child dimension)</p>
          <button
            type="button"
            onClick={handleAddRoot}
            className="btn btn-success btn-sm">
            + Root
          </button>
        </div>

        <form
          action="#"
          method="post"
          onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="table-responsive">
            <table className="table table-responsive table-borderless">
              <thead className="text-center thead-primary">
                <tr>
                  <th style={{ width: '5%' }}>SL</th>
                  <th style={{ width: '50%' }}>Dimension Name</th>
                  <th style={{ width: '30%' }}>Code</th>
                  <th style={{ width: '15%' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                <RenderTableRows
                  items={sampleAPIResponse?.data}
                  control={control}
                  watch={watch}
                  setValue={setValue}
                  handleFormSubmit={handleFormSubmit}
                  handleFormReset={handleFormReset}
                />
              </tbody>
            </table>
          </div>
        </form>
      </div>
    </>
  );
};

const RenderTableRows = ({
  items,
  control,
  watch,
  setValue,
  handleFormSubmit,
  handleFormReset
}) => {
  const handleAdd = () => {
    console.log('Add new item');
  };

  const handleUpdate = (item) => {
    console.log('Edit item:', item);
  };

  const handleDelete = (item) => {
    console.log('Delete item:', item);
  };

  const actionIcons = [
    {
      icon: <MdAdd size={20} />,
      handler: handleAdd,
      bgColor: 'success'
    },
    {
      icon: <MdModeEditOutline size={16} />,
      handler: handleUpdate,
      bgColor: 'warning'
    },
    {
      icon: <MdDelete size={16} />,
      handler: handleDelete,
      bgColor: 'danger'
    }
  ];

  const formActionIcons = [
    {
      icon: <MdCheck size={16} />,
      handler: handleFormSubmit,
      bgColor: 'success'
    },
    {
      icon: <MdClose size={16} />,
      handler: handleFormReset,
      bgColor: 'danger'
    }
  ];

  return (
    <>
      {items?.map((item, index) => (
        <Fragment key={item.id}>
          <tr>
            <td>{index + 1}</td>
            <td style={{ paddingLeft: `${item?.sequenceNo * 20}px` }}>
              {item?.name}
            </td>
            <td style={{ paddingLeft: `${item?.sequenceNo * 10}px` }}>
              {item?.code}
            </td>
            <td className="text-center">
              {actionIcons?.map((action, idx) => (
                //   {formActionIcons?.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    action?.handler(item);
                  }}
                  type="button"
                  className={`btn btn-xs sharp me-1 btn-outline-${action?.bgColor} p-0`}
                  disabled={
                    action?.disableHandler && action?.disableHandler(item)
                  }>
                  {typeof action?.icon === 'function'
                    ? action.icon(item)
                    : action?.icon}
                </button>
              ))}
            </td>
          </tr>

          {item?.children?.length > 0 && (
            <RenderTableRows
              items={item.children}
              control={control}
              watch={watch}
              setValue={setValue}
              handleFormSubmit={handleFormSubmit}
              handleFormReset={handleFormReset}
            />
          )}

          <tr>
            <td>1.1</td>
            <td>Name</td>
            <td>Code</td>
            <td>tick btn</td>
          </tr>
        </Fragment>
      ))}
    </>
  );
};

const sampleAPIResponse = {
  data: [
    {
      code: 'code-1',
      name: 'SBU',
      sequenceNo: 1,
      parentId: null,
      id: '9f826c6d-23b8-44e3-8aea-cc9c9d82e50e',
      isDeleted: false,
      createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      createdDate: '2026-05-21T15:26:10.514818',
      modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      modifiedDate: '2026-05-21T15:26:10.514852',
      createdByUser: null,
      updatedByUser: null,
      children: [
        {
          code: 'code-2',
          name: 'Department',
          sequenceNo: 2,
          parentId: '9f826c6d-23b8-44e3-8aea-cc9c9d82e50e',
          id: 'de17e081-6d52-4871-b576-290b2120a397',
          isDeleted: false,
          createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
          createdDate: '2026-05-21T15:26:52.576326',
          modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
          modifiedDate: '2026-05-21T15:26:52.576852',
          createdByUser: null,
          updatedByUser: null,
          children: [
            {
              code: 'code-3',
              name: 'City',
              sequenceNo: 3,
              parentId: 'de17e081-6d52-4871-b576-290b2120a397',
              id: '2978386c-7899-4652-8af5-f3e4680cdf9d',
              isDeleted: false,
              createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
              createdDate: '2026-05-21T15:27:30.210132',
              modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
              modifiedDate: '2026-05-21T15:27:30.210522',
              createdByUser: null,
              updatedByUser: null,
              children: []
            }
          ]
        }
      ]
    },
    {
      code: 'code-22',
      name: 'Project',
      sequenceNo: 1,
      parentId: null,
      id: '9f826c6d-23b8-44e3-8aea-cc9c9d82k90e',
      isDeleted: false,
      createdBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      createdDate: '2026-05-21T15:26:10.514818',
      modifiedBy: 'd6e7f8a9-b0c1-4d2e-3f4a-5b6c7d8e9f0a',
      modifiedDate: '2026-05-21T15:26:10.514852',
      createdByUser: null,
      updatedByUser: null,
      children: []
    }
  ]
};

export default DimensionSetup;
