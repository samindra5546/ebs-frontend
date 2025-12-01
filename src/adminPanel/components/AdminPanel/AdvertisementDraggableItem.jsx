import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import Loader from '../../../flight/components/SharedLayouts/Loader';

const AdvertisementDraggableItem = ({
  index,
  advertisementItem,
  advertisementId,
  advertisementUpdateHandler,
  advertisementDeleteHandler,
  advertisementDeleteLoading,
  advertisementFromParent
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: advertisementItem.id,
    transition: {
      duration: 150, // milliseconds
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    }
  });

  const attributeListeners = { ...attributes, ...listeners };
  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    transition,
    color: isOver ? 'blue' : undefined
  };

  return (
    <tr style={style} ref={setNodeRef}>
      <td className="text-center" {...attributeListeners}>
        <RxDragHandleHorizontal className="d-block mx-auto fs-2" />
      </td>
      <td className="text-center sticky-col-left" {...attributeListeners}>
        {index + 1}
      </td>

      <td {...attributeListeners}>
        <div className="">
          <img
            src={advertisementItem?.imageUrl ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        </div>
      </td>
      <td {...attributeListeners}>{advertisementItem?.name}</td>
      <td>
        {advertisementItem?.action ? (
          <a
            href={advertisementItem?.action}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        )}
      </td>
      <td>
        {advertisementItem?.externalLink ? (
          <a
            href={advertisementItem?.externalLink}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        )}
      </td>

      <td {...attributeListeners}>
        {advertisementItem?.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )}
      </td>
      <td className="sticky-col-right">
        <div className="d-flex gap-1 justify-content-center ">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => advertisementUpdateHandler(advertisementItem.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={advertisementFromParent === advertisementItem?.id}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {advertisementDeleteLoading && advertisementItem?.id === advertisementId ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  advertisementDeleteHandler(advertisementItem?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      </td>
    </tr>
  );
};

export default AdvertisementDraggableItem;
