import React from 'react';
import { useFieldArray } from 'react-hook-form';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { ImageItem } from './ImageItem';

function PackageImageTable({
  isEditMode,
  control,
  setValue,
  name = 'image',
  trigger = () => {},
  sectionTitle = ''
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name
  });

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
      <h3 className="px-2">
        {sectionTitle ? sectionTitle : 'Package Image Upload'}
      </h3>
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
            trigger={trigger}
          />
        );
      })}
    </div>
  );
}

export default PackageImageTable;

