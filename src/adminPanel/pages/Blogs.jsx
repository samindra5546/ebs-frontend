import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import BlogsTable from '../components/AdminPanel/BlogsTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Blogs = () => {
  const [blogIdForUpdate, setBlogIdForUpdate] = useState('');
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  // getting All data
  const {
    isLoading: blogsLoading,
    refetch,
    data: blogsData = {}
  } = useQuery(
    [
      `/api/BlogPost/GetAll?HeaderName=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/BlogPost/Get/${blogIdForUpdate}`],
    {
      enabled: !!blogIdForUpdate,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormData(data);
      },
      onError: (response) => {
        setBlogIdForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const schema = yup
    .object()
    .shape({
      headerName: yup
        .string()
        .trim()
        .required('Title is required')
        .max(200, 'Title should be less than 200 characters'),
      contentBody: yup.string().test({
        name: 'plainContentCheck',
        message: 'Content body is required',
        test: (value = '') => {
          return !!value?.replace(/<[^>]*>|&[\w#]+;/gi, '')?.length;
        }
      }),
      webBannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('This is required field');
        } else {
          return yup.string().required('This is required field');
        }
      }),
      mobileBannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('This is required field');
        } else {
          return yup.string().required('This is required field');
        }
      })
    })
    .required();

  // ADD mutation
  const { mutate: blogAddMutate, isLoading: blogAddMutateLoading } =
    useAdminPanelCreate({
      endpoint: '/api/BlogPost/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // PUT mutation
  const { mutate: blogUpdateMutate, isLoading: blogUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/BlogPost/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setBlogIdForUpdate('');
      }
    });

  // submit form
  const { handleSubmit, setValue, setFocus, reset, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  // on submit
  const onSubmit = (data) => {
    const e = detectUnsafeHtml(data.contentBody);
    if (e.length > 0) {
      toast.error(
        'The content body contains unsafe HTML and cannot be submitted:\n' +
          e.join('\n')
      );
      return;
    }

    const payload = {
      ...data,
      webBannerImage:
        typeof data.webBannerImage === 'object' ? data.webBannerImage : null,
      mobileBannerImage:
        typeof data.mobileBannerImage === 'object'
          ? data.mobileBannerImage
          : null
    };

    if (blogIdForUpdate) {
      payload.id = blogIdForUpdate;
      blogUpdateMutate(payload);
    } else {
      blogAddMutate(payload);
    }
  };

  // update handler
  const setFormData = (data) => {
    reset();

    setBlogIdForUpdate(data?.id);
    setValue('headerName', data.headerName);
    setValue('contentBody', data.contentBody);
    setValue('webBannerImage', data.webBannerPath);
    setValue('mobileBannerImage', data.mobileBannerPath);
    setFocus('headerName');

    scrollToForm();
  };

  const forbiddenTags = new Set([
    'script',
    'iframe',
    'object',
    'embed',
    'link',
    'meta',
    'form',
    'input',
    'button'
  ]);

  /** Return array of human-readable issue messages found in html */
  function detectUnsafeHtml(html = '') {
    const issues = [];

    // quick textual checks (cheap and useful)
    if (/<\s*script\b/i.test(html)) issues.push('<script> tag found');
    if (/<\s*iframe\b/i.test(html)) issues.push('<iframe> tag found');
    if (/<\s*object\b/i.test(html)) issues.push('<object> tag found');
    if (/<\s*embed\b/i.test(html)) issues.push('<embed> tag found');
    if (/<\s*link\b/i.test(html)) issues.push('<link> tag found');
    if (/<\s*meta\b/i.test(html)) issues.push('<meta> tag found');
    if (/<\s*form\b/i.test(html)) issues.push('<form> tag found');
    if (/<\s*input\b/i.test(html)) issues.push('<input> tag found');

    // parse DOM and do structural checks
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html || '', 'text/html');
      const walker = doc.createTreeWalker(
        doc.body,
        NodeFilter.SHOW_ELEMENT,
        null,
        false
      );

      while (walker.nextNode()) {
        const node = walker.currentNode;
        const name = (node.nodeName || '').toLowerCase();

        if (forbiddenTags.has(name)) {
          // avoid duplicate issue messages
          if (!issues.includes(`<${name}> tag found`))
            issues.push(`<${name}> tag found`);
        }

        // inspect attributes for inline event handlers and javascript URIs
        if (node.attributes && node.attributes.length) {
          for (let i = 0; i < node.attributes.length; i++) {
            const attr = node.attributes[i];
            const aname = attr.name || '';
            const aval = (attr.value || '').trim();

            // inline event handler like onerror, onclick
            if (/^on/i.test(aname)) {
              issues.push(`Inline event handler "${aname}" found`);
            }

            // javascript: scheme in href/src/style URIs
            if (/^\s*javascript\s*:/i.test(aval)) {
              issues.push(`Use of "javascript:" URI in attribute "${aname}"`);
            }

            // data URIs are allowed for images, but very large base64 images may be problematic.
            // (optional) detect suspicious non-image data URIs:
            if (
              /^data:/i.test(aval) &&
              !/^data:image\/(png|jpeg|jpg|gif)/i.test(aval)
            ) {
              issues.push(`Non-image data URI in "${aname}"`);
            }

            // style attribute could include behavior: url() or expression — basic detection
            if (
              aname.toLowerCase() === 'style' &&
              /url\s*\(.*javascript\s*:/i.test(aval)
            ) {
              issues.push(`Style contains javascript: in url()`);
            }
          }
        }
      }
    } catch (err) {
      // parsing failed — mark as suspicious
      issues.push('Unable to parse HTML (treated as unsafe)');
    }

    // Final step: use DOMPurify to see if it removes content (sanitization-diff)
    try {
      const cleaned = DOMPurify.sanitize(html || '', {
        USE_PROFILES: { html: true }
      });
      if (cleaned !== (html || '')) {
        issues.push('HTML would be sanitized (dangerous constructs detected)');
      }
    } catch (e) {
      issues.push('Sanitizer error (treated as unsafe)');
    }

    // dedupe messages, keep order
    return [...new Set(issues)];
  }

  const formInputs = [
    {
      name: 'webBannerImage',
      label: 'Web Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: 650px X Height: 200px)`,
        aspectRatio: 6 / 2
      }
    },

    {
      name: 'mobileBannerImage',
      label: 'Mobile Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: 100px X Height: 30px)`,
        aspectRatio: 6 / 2
      }
    },
    {
      name: 'headerName',
      label: 'Blog Title',
      required: true
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Blogs"
        motherMenu="Features"
        pageContent="Features"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}
          isUpdating={!!blogIdForUpdate}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {blogIdForUpdate ? 'Update' : 'Create'} Blog
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <div className="row form-group">
                      <div className="col-xl-12">
                        {/* contentBody */}
                        <div className="form-group mb-3 row">
                          <div className="col-xl-2">
                            <FormInputLabel
                              label={'Content Body'}
                              inputName={'contentBody'}
                              required
                            />
                          </div>
                          <div className="col-xl-9 ps-1">
                            <RichTextEditorController
                              minHeight="500"
                              control={control}
                              name="contentBody"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setBlogIdForUpdate('');
                      }}
                      onUpdateReset={() => singleDataRefetch()}
                      isUpdating={blogIdForUpdate}
                      isLoading={blogAddMutateLoading || blogUpdateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Blog List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <BlogsTable
                  data={blogsData?.data}
                  dataLoading={blogsLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  setId={setBlogIdForUpdate}
                  refetch={refetch}
                  blogId={blogIdForUpdate}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Blogs;

