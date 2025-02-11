import { useFieldArray } from 'react-hook-form';
import { ImageTableRows } from './imageTableRows';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';

function ImageTable({ control, index: parentIndex }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `pointsOfInterests.${parentIndex}.pointsOfInterestContents`
  });

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch
  } = useGetQuery(
    [`/locations/position/dropDown`],
    `/locations/position/dropDown`
  );

  return (
    <div>
      <AppCardHeader className="mb-2" title="Upload Image" isRequired />

      <div className="px-3 mb-2">
        {fields?.map((item, index, arr) => {
          return (
            <ImageTableRows
              allImagePosition={allImagePosition}
              disableDelete={arr.length === 1}
              parentIndex={parentIndex}
              key={item?.id}
              index={index}
              control={control}
              remove={remove}
            />
          );
        })}
      </div>

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ background: '#EAE0FF' }}
          className="btn "
          onClick={() => {
            append({});
          }}>
          {fields?.length > 0 ? '+ Add More' : '+ Add Image'}
        </button>
      </div>
    </div>
  );
}

export { ImageTable };
