import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import CommonTooltip from './CommonTooltip';

function TreeTableActions({ actionIcons, data, showAction = true, ...rest }) {
  if (!actionIcons) {
    return;
  }

  return (
    <>
      <div className="d-flex gap-1 justify-content-center">
        {showAction &&
          actionIcons?.map((action, index) => (
            <PermissionWrapper
              componentCode={action?.componentCode}
              key={index}>
              <CommonTooltip text={action.tooltip}>
                <button
                  onClick={() => action.handler(data)}
                  className={` btn  shadow btn-xs sharp me-1 ${action.bgColor}`}
                  style={{ backgroundColor: action.bgColor }}
                  {...rest}>
                  {action?.icon}
                </button>
              </CommonTooltip>
            </PermissionWrapper>
          ))}
      </div>
    </>
  );
}

export default TreeTableActions;

