import React, { useMemo } from 'react';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { useForm } from 'react-hook-form';
import CommonInputFields from '../common/CommonInputFields';
import useDimensionOptions from './useDimensionOptions';
import { Col, Row } from 'react-bootstrap';

const DimensionHierarchyFields = () => {
  const {
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    formState: { errors }
  } = useForm({});

  // get all available dimensions from api
  const {
    data: { data: availableDimensions = [] } = {},
    isLoading: dimensionLoading
  } = useGET(API.CompanyDimensions_DD);

  // order the rendering sequence
  const orderedDimensions = useMemo(() => {
    const map = {};

    availableDimensions.forEach((item) => {
      map[item.id] = {
        ...item,
        children: []
      };
    });

    let root = null;

    availableDimensions.forEach((item) => {
      if (!item.parentId) {
        root = map[item.id];
      } else {
        map[item.parentId]?.children?.push(map[item.id]);
      }
    });

    const result = [];

    const traverse = (node, level = 1) => {
      result.push({
        ...node,
        level
      });

      node?.children?.forEach((child) => traverse(child, level + 1));
    };

    traverse(root);

    return result;
  }, [availableDimensions]);

  // build the fields
  const dimensionFields = useMemo(() => {
    // return availableDimensions.map((dimension, index) => {
    return orderedDimensions.map((dimension, index) => {
      return {
        id: dimension?.id,
        parentId: dimension?.parentId,
        label: dimension?.name,
        name: `dimension_${dimension?.id}`,
        type: 'searchableDropdown'
      };
    });
  }, [availableDimensions]);

  const { getOptions, clearChildren } = useDimensionOptions({
    dimensions: availableDimensions,
    watch,
    setValue
  });

  const getSelectedValue = (selectedData, field) => {
    clearChildren(field?.id);
  };

  const onSubmit = (data) => {
    console.log(data);

    const payload = {};
    Object.entries(data).forEach(([fieldName, value]) => {
      const dimensionId = fieldName?.replace('dimension_', '');
      payload[dimensionId] = value ?? null;
    });

    console.log(payload);
  };

  return (
    <div className="card p-3">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          {dimensionFields?.map((item) => (
            <Col key={item?.name} md={3}>
              <CommonInputFields
                label={item?.label}
                name={item?.name}
                placeholder={item?.placeholder}
                required={item?.isRequired}
                disabled={item?.isDisabled}
                type={item?.type}
                control={control}
                errors={errors}
                floatingLabel
                {...(item?.type === 'searchableDropdown' && {
                  options: getOptions(item),
                  onChangeHandler: (selected) =>
                    getSelectedValue(selected, item),
                  isClearable: true
                })}
              />
            </Col>
          ))}
        </Row>
        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          <button
            type="reset"
            className="btn btn-danger mt-2"
            onClick={() => reset()}>
            CLS
          </button>

          <button type="submit" className="btn btn-success mt-2">
            Done
          </button>
        </div>
      </form>
    </div>
  );
};

export default DimensionHierarchyFields;
