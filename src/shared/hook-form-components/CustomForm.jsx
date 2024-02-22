import { Children, createElement } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../components/Pagetitle';

export default function CustomForm({
  activeMenu,
  motherMenu,
  pageContent,
  path,
  children,
  title,
  onSubmit,
  ...rest
}) {
  return (
    <>
      <PageTitle
        activeMenu={activeMenu}
        motherMenu={motherMenu}
        pageContent={pageContent}
      />

      <div className="  d-flex justify-content-between align-items-center p-1 mb-2">
        <h2>{activeMenu}</h2>
        <BackToList path={path} />
      </div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">{title}</h4>
            </div>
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
    </>
  );
}

const BackToList = ({ path, refetch = () => {} }) => {
  const navigate = useNavigate();

  return (
    <div className="d-flex justify-content-end mb-3">
      <button
        className="btn btn-secondary"
        style={{ backgroundColor: '#EAE0FF', color: 'black' }}
        onClick={() => {
          navigate(path);
          refetch && refetch();
        }}>
        {'Back To List'}
      </button>
    </div>
  );
};
