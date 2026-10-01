// --- third-party packages ---
import { BsArrowLeft } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

// --- @revenue module ---
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';

const { TITLE_TEXT, ADD_FILES_TITLE_TEXT } = BREADCRUMB_TEXT.addFiles;

const AddFiles = () => {
  const navigate = useNavigate();

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={ADD_FILES_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">{ADD_FILES_TITLE_TEXT}</h4>
              {/* Same button as Asset Registration's create page. */}
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body" />
          </div>
        </div>
      </div>
    </>
  );
};

export default AddFiles;
