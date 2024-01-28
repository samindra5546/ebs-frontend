import { Children, createElement } from 'react';

export default function CustomForm({ children, onSubmit, ...rest }) {
  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="card">
          <div className="card-body">
            <div className="form-validation">
              <form {...rest} className="form-valide" onSubmit={onSubmit}>
                {Children.map(children, (child, index) => {
                  return child.props.name
                    ? createElement(child.type, {
                        ...{
                          ...child.props,
                          key: index
                        }
                      })
                    : child;
                })}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
