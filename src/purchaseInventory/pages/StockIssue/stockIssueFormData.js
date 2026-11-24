const appendValue = (formData, key, value) => {
  if (value === null || value === undefined || value === '') return;
  formData.append(
    key,
    value instanceof Date ? value.toISOString() : String(value)
  );
};

/**
 * MaterialIssue/Add and /Update take multipart/form-data. Flat fields go in as
 * `Key`, each line as `Items[i].Key` (ASP.NET [FromForm] binding, case
 * insensitive) and every file under `Attachments`. Null / empty values are left
 * out, which binds as null.
 */
export const toStockIssueFormData = (payload, files = []) => {
  const formData = new FormData();
  const { items, ...fields } = payload ?? {};

  Object.entries(fields).forEach(([key, value]) =>
    appendValue(formData, key, value)
  );
  (items ?? []).forEach((item, index) =>
    Object.entries(item ?? {}).forEach(([key, value]) =>
      appendValue(formData, `Items[${index}].${key}`, value)
    )
  );
  Array.from(files ?? []).forEach((file) =>
    formData.append('Attachments', file)
  );

  return formData;
};
