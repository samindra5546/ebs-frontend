// --- third-party packages ---
import React, { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import AccReactSelectInputController from '@accounting/components/common/FormController/AccReactSelectInputController';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';

const MAX_MEMBERS = 200;

const { VOUCHER_TITLE_TXT, NOTIFICATION_GROUP, CREATE_TXT, UPDATE_TXT } =
  BREADCRUMB_TEXT.voucher;

const groupSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Group name is required')
    .max(200, 'Group name must be at most 200 characters'),
  description: yup
    .string()
    .nullable()
    .max(500, 'Description must be at most 500 characters'),
  isActive: yup.boolean(),
  members: yup
    .array()
    .min(1, 'Select at least one member.')
    .max(MAX_MEMBERS, `A group can have at most ${MAX_MEMBERS} members.`)
});

const toUserOption = (user) => ({
  id: user?.id,
  name: user?.code ? `${user?.name} (${user?.code})` : user?.name
});

const NotificationGroupCreateOrUpdate = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode === 'update' ? 'update' : 'create';
  const GROUP_ID = location.state?.data?.id;
  const isUpdate = MODE === 'update' && !!GROUP_ID;

  const { data: groupResponse, isLoading: groupLoading } = useGET(
    `${API.NotificationGroupGet}/${GROUP_ID}`,
    null,
    isUpdate,
    true
  );
  const { data: usersResponse, isLoading: usersLoading } = useGET(
    API.GetDropdownForUsers
  );

  const group = groupResponse?.data;

  const savedMembers = useMemo(
    () =>
      (group?.members ?? []).map((member) => ({
        id: member?.userId,
        name: `${member?.userName ?? ''}${member?.email ? ` (${member.email})` : ''}${member?.isActive === false ? ' (inactive)' : ''}`
      })),
    [group?.members]
  );

  const userOptions = useMemo(() => {
    const list = (usersResponse?.data ?? []).map(toUserOption);
    const known = new Set(list.map((user) => String(user.id)));
    savedMembers.forEach((member) => {
      if (!known.has(String(member.id))) list.push(member);
    });
    return list;
  }, [usersResponse?.data, savedMembers]);

  const formValues = useMemo(
    () => ({
      name: group?.name ?? '',
      description: group?.description ?? '',
      isActive: group ? !!group.isActive : true,
      members: savedMembers
    }),
    [group, savedMembers]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(groupSchema),
    values: formValues
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    navigate(-1);
  };

  const { mutate: addGroup, isLoading: adding } = usePost(
    API.NotificationGroupAdd,
    onSuccess,
    errorMessageHandler
  );
  const { mutate: updateGroup, isLoading: updating } = usePut(
    API.NotificationGroupUpdate,
    onSuccess
  );

  const isSaving = adding || updating;

  const selectedMemberCount =
    useWatch({ control, name: 'members' })?.length ?? 0;

  const onSubmit = (values) => {
    const payload = {
      name: values?.name?.trim(),
      description: values?.description?.trim() || null,
      isActive: !!values?.isActive,
      memberUserIds: (values?.members ?? []).map((member) => member?.id)
    };
    if (isUpdate) updateGroup({ id: GROUP_ID, ...payload });
    else addGroup(payload);
  };

  const title = isUpdate ? UPDATE_TXT : CREATE_TXT;

  return (
    <>
      <AccPageTitle
        motherMenu={VOUCHER_TITLE_TXT}
        activeMenu={NOTIFICATION_GROUP}
        isBack
        subMenus={[title]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {title} {NOTIFICATION_GROUP}
              </h4>
            </div>

            <div className="card-body">
              {isUpdate && groupLoading ? (
                <div className="d-flex justify-content-center py-5">
                  <Spinner animation="border" size="sm" />
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)}>
                  <Row className="g-3">
                    <Col md={8}>
                      <CommonInputFields
                        label="Group Name"
                        name="name"
                        type="text"
                        placeholder="e.g. Month-end team"
                        required
                        floatingLabel
                        noBottomMargin
                        control={control}
                        errors={errors}
                      />
                    </Col>

                    <Col md={4}>
                      <label
                        className="form-label common-field-label"
                        htmlFor="notification-group-active">
                        Status
                      </label>
                      <Controller
                        control={control}
                        name="isActive"
                        render={({ field: { value, onChange } }) => (
                          <div
                            className="d-flex align-items-center"
                            style={{ minHeight: '2.5rem' }}>
                            <Form.Check
                              type="switch"
                              id="notification-group-active"
                              data-testid="field-isActive"
                              className="mb-0"
                              label={value ? 'Active' : 'Inactive'}
                              checked={!!value}
                              onChange={(e) => onChange(e.target.checked)}
                            />
                          </div>
                        )}
                      />
                    </Col>

                    <Col xs={12}>
                      <CommonInputFields
                        label="Description"
                        name="description"
                        type="textarea"
                        rows={2}
                        placeholder="What is this group for? (optional)"
                        floatingLabel
                        noBottomMargin
                        control={control}
                        errors={errors}
                      />
                    </Col>

                    <Col xs={12}>
                      <div className="d-flex justify-content-between align-items-baseline">
                        <label
                          className="form-label common-field-label"
                          htmlFor="members">
                          Members <span className="text-danger">*</span>
                        </label>
                        <small className="text-muted">
                          {selectedMemberCount} / {MAX_MEMBERS} selected
                        </small>
                      </div>
                      <AccReactSelectInputController
                        control={control}
                        name="members"
                        isMulti
                        isClearable
                        isLoading={usersLoading}
                        options={userOptions}
                        optionMaxWidth="100%"
                        placeholder="Search and select users"
                        hideErrorMessage
                      />
                      {errors?.members?.message && (
                        <Form.Text className="text-danger d-block">
                          {errors.members.message}
                        </Form.Text>
                      )}
                    </Col>
                  </Row>

                  <div className="d-flex justify-content-end gap-2 border-top pt-3 mt-4">
                    <Button
                      type="button"
                      variant="danger"
                      disabled={isSaving}
                      onClick={() => reset(formValues)}>
                      Reset
                    </Button>
                    <Button type="submit" variant="success" disabled={isSaving}>
                      {isSaving ? 'Saving...' : isUpdate ? 'Update' : 'Save'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotificationGroupCreateOrUpdate;
