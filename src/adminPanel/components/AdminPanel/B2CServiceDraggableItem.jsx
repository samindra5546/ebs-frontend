import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import Loader from '../../../flight/components/SharedLayouts/Loader';

const B2CServiceDraggableItem = ({
  index,
  bannerItem,
  bannerId,
  bannerUpdateHandler,
  bannerDeleteHandler,
  bannerDeleteLoading,
  bannerIdFromParent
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
    id: bannerItem.id,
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
            src={bannerItem?.imageUrl ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        </div>
      </td>
      <td {...attributeListeners}>{bannerItem?.name}</td>
      <td>
        {bannerItem?.action ? (
          <a
            href={bannerItem?.action}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link{' '}
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        )}
      </td>
      <td>
        {bannerItem?.externalLink ? (
          <a
            href={bannerItem?.externalLink}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link{' '}
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        )}
      </td>

      <td {...attributeListeners}>
        {bannerItem?.isActive ? (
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
              onClick={() => bannerUpdateHandler(bannerItem.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={bannerIdFromParent === bannerItem?.id}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {bannerDeleteLoading && bannerItem?.id === bannerId ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  bannerDeleteHandler(bannerItem?.id);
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

export default B2CServiceDraggableItem;
