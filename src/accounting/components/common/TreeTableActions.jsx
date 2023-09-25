
function TreeTableActions ({ actionIcons, data, showAction = true, ...rest })  {
      if (!actionIcons) {
          return
      }
      
      return (
          <>
              {showAction && actionIcons?.map((action, index) => (
                  <button
                      key={index}
                      onClick={() => action.handler(data)}
                      className={` btn  shadow btn-xs sharp me-1 ${action.bgColor}`}
                      style={{ backgroundColor: action.bgColor }}
                      {...rest}
                  >
                      {action?.icon}
                  </button>
              ))}
          </>
      )
  }

export default TreeTableActions