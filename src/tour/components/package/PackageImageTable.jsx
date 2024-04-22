import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { AppCardTitle } from '../../../shared/components/card/CardTitle';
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
    <div className="card mb-0">
      <div className="card-header">
        <AppCardTitle
          text={sectionTitle ? sectionTitle : 'Package Image Upload'}
          hasSeparator
        />
      </div>
      <div className="card-body">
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
    </div>
  );
}

export default PackageImageTable;

