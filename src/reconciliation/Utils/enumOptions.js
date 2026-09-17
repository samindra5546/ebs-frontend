/**
 * Normalises a `ReconciliationEnum/*` response into `{ id, name }` options.
 *
 * All nine of those endpoints return a lookup list, but their exact member
 * shape has not been confirmed - so rather than nine screens each guessing,
 * every plausible spelling is read here once:
 *
 *   { id, name }              the convention every other dropdown here uses
 *   { value, name | text }    common for a serialised C# enum
 *   { key, value }            key/display pairs
 *   2 | 'Processed'           a bare array of values
 *
 * If the real shape turns out to be one of these, nothing changes. If it is
 * something else, this is the ONE place to teach it.
 */
/** Does this row look like a `{ key, value }` pair? */
const isKeyValuePair = (item) =>
  typeof item === 'object' && item !== null && item?.key !== undefined;

const readId = (item) => {
  if (item === null || item === undefined) return null;
  if (typeof item !== 'object') return item;

  // `key` is checked BEFORE `value` on purpose: `value` is ambiguous - it is
  // the id in `{ value, name }` but the DISPLAY in `{ key, value }`. Reading
  // them in declaration order instead made `{ key: 4, value: 'Partial' }`
  // come out as `{ id: 'Partial' }`, which would then never match the int the
  // row actually stores.
  if (isKeyValuePair(item)) return item.key;

  return item?.id ?? item?.value ?? null;
};

const readName = (item, id) => {
  if (item === null || item === undefined) return '';
  if (typeof item !== 'object') return String(item);

  const named =
    item?.name ?? item?.text ?? item?.label ?? item?.displayName ?? null;
  if (named !== null) return named;

  // The other half of a key/value pair.
  if (isKeyValuePair(item) && item?.value !== undefined)
    return String(item.value);

  // Last resort: show the raw value rather than a blank row, which would be
  // indistinguishable from a broken option.
  return (
    item?.description ?? (id === null || id === undefined ? '' : String(id))
  );
};

/**
 * @param response the raw `useGET` payload, i.e. `{ data: [...] }`
 */
export const toEnumOptions = (response) => {
  const rows = Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response)
      ? response
      : [];

  return (
    rows
      .map((item) => {
        const id = readId(item);
        return { id, name: readName(item, id) };
      })
      // An option with no id cannot be selected or matched, so it is dropped.
      // `!= null` on purpose: id 0 is a legitimate enum member.
      .filter((option) => option.id != null)
  );
};

/**
 * `id -> name` lookup, for rendering a stored int as its label.
 *
 * String-keyed: a response may carry the id as a number while a row carries it
 * as a string (or the reverse), and `String()` on both sides makes the two
 * match either way.
 */
export const toEnumNameMap = (options = []) =>
  new Map(options.map((option) => [String(option.id), option.name]));
