import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const B2CServiceDraggableItem = ({
  index,
  b2cService,
  b2cServiceId,
  b2cServiceUpdateHandler,
  b2cServiceDeleteHandler,
  b2cServiceDeleteLoading,
  b2cServiceIdFromParent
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
    id: b2cService.id,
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

      <td {...attributeListeners}>{b2cService?.name}</td>
      <td {...attributeListeners}>
        {convertToTitleCase(b2cService?.serviceName)}
      </td>
      <td {...attributeListeners}>
        {b2cService?.description
          ? b2cService?.description
              ?.replace(/<[^>]*>|&[a-z0-9#]+;/gi, ' ')
              .slice(0, 15) + '...'
          : 'N/A'}
      </td>
      <td {...attributeListeners}>{b2cService?.platformTypeName}</td>
      <td {...attributeListeners}>
        {b2cService?.bannerPath ? (
          <div className="">
            <img
              src={
                b2cService?.bannerPath ?? 'https://via.placeholder.com/150x40'
              }
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>N/A</span>
        )}
      </td>
      <td {...attributeListeners}>
        {b2cService?.iconPath ? (
          <div className="">
            <img
              src={b2cService?.iconPath ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>N/A</span>
        )}
      </td>
      <td {...attributeListeners}>
        {b2cService?.featuredIconPath ? (
          <div className="">
            <img
              src={
                b2cService?.featuredIconPath ??
                'https://via.placeholder.com/150x40'
              }
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>N/A</span>
        )}
      </td>
      <td {...attributeListeners}>
        {b2cService?.activeFeaturedIconPath ? (
          <div className="">
            <img
              src={
                b2cService?.activeFeaturedIconPath ??
                'https://via.placeholder.com/150x40'
              }
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>N/A</span>
        )}
      </td>
      <td {...attributeListeners}>
        {b2cService?.isFeatured ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> YES
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> NO
          </div>
        )}
      </td>
      <td className="sticky-col-right">
        <div className="d-flex gap-1 justify-content-center ">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => b2cServiceUpdateHandler(b2cService.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={b2cServiceIdFromParent === b2cService?.id}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {b2cServiceDeleteLoading && b2cService?.id === b2cServiceId ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  b2cServiceDeleteHandler(b2cService?.id);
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
