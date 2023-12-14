import React from 'react';
import { useFieldArray } from 'react-hook-form';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { ImageItem } from './ImageItem';

function PackageImageTable({ isEditMode, control, setValue, name = 'image' }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name
  });
  console.log(
    '🚀 ~ file: PackageImageTable.jsx:12 ~ PackageImageTable ~ fields:',
    fields
  );

  const handleRemove = (index) => {
    remove(index);
  };

  const { rollbackPageByRecords } = useTourUrlPagination();

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch
  } = useTourQuery(
    [`image_position_dropdown`],
    `/locations/position/dropDown`,

    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalElements);
      }
    }
  );

  return (
    <div>
      <h3>Package Image Upload</h3>
      <hr />
      {fields?.map((item, index) => {
        return (
          <ImageItem
            key={item.id}
            name={name}
            control={control}
            index={index}
            handleRemove={handleRemove}
            append={append}
            setValue={setValue}
            allImagePosition={allImagePosition}
            fieldsLength={fields?.length}
            isEditMode={isEditMode}
          />
        );
      })}
    </div>
  );
}

export default PackageImageTable;

