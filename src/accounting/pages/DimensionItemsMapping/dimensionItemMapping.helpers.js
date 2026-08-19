/**
 * Dimension Item Mapping — tree <-> flat-row conversions.
 *
 * The API speaks a NESTED tree (one node per dimension level, chained through
 * `children`), but a mapping is far easier to edit as FLAT rows where each row
 * is one full root-to-leaf path:
 *
 *   tree                          rows (one per leaf path)
 *   SBU Foodi                     [Foodi, Sales,     Dhaka  ]
 *     Dept Sales                  [Foodi, Sales,     Khulna ]
 *       City Dhaka                [Foodi, HR,        Shylet ]
 *       City Khulna
 *     Dept HR
 *       City Shylet
 *
 * `flattenMappingTree` goes tree -> rows (prefill), `buildMappingTree` goes
 * rows -> tree (submit payload). Both are pure so they can be unit-checked
 * against a real API response without rendering anything.
 */

// RHF field name for a dimension column - same `dimension_<guid>` convention
// useCompanyDimensions/dimensionResolver already use elsewhere in the app.
export const dimensionFieldName = (dimensionId) => `dimension_${dimensionId}`;

export const CHILDREN_KEY = 'children';

/**
 * One empty editor row: every dimension column present but unselected.
 */
export const buildEmptyMappingRow = (dimensionFields = []) =>
  dimensionFields.reduce(
    (row, dimension) => ({
      ...row,
      [dimensionFieldName(dimension?.id)]: null
    }),
    {}
  );

/**
 * Tree -> flat rows. Walks every root-to-leaf path; a path that stops short of
 * the deepest dimension simply leaves the remaining columns null, so a
 * partially-mapped branch survives the round trip instead of being dropped.
 */
export const flattenMappingTree = (tree = [], dimensionFields = []) => {
  const rows = [];
  const emptyRow = buildEmptyMappingRow(dimensionFields);

  const walk = (nodes, pathSoFar) => {
    if (!Array.isArray(nodes) || nodes.length === 0) {
      // Leaf reached - emit the accumulated path as one row.
      if (Object.keys(pathSoFar).length > 0) {
        rows.push({ ...emptyRow, ...pathSoFar });
      }
      return;
    }

    nodes.forEach((node) => {
      if (!node?.dimensionId || !node?.id) return;

      walk(node?.[CHILDREN_KEY], {
        ...pathSoFar,
        [dimensionFieldName(node.dimensionId)]: node.id
      });
    });
  };

  walk(tree, {});

  return rows;
};

/**
 * Every `id -> { name, code }` we can resolve, merged from two sources so the
 * payload can echo back `name`/`code` for each node:
 *   - the dimension-item dropdowns the user picked from
 *   - the existing mapping tree returned by the GET (covers items whose
 *     dropdown has not been fetched yet)
 */
export const buildDimensionItemLookup = ({
  optionsByDimensionId = {},
  existingTree = []
} = {}) => {
  const lookup = new Map();

  const remember = (item) => {
    if (!item?.id || lookup.has(item.id)) return;
    lookup.set(item.id, {
      name: item?.name ?? null,
      code: item?.code ?? null
    });
  };

  const walk = (nodes) => {
    (nodes ?? []).forEach((node) => {
      remember(node);
      walk(node?.[CHILDREN_KEY]);
    });
  };

  walk(existingTree);

  Object.values(optionsByDimensionId ?? {}).forEach((options) =>
    (options ?? []).forEach(remember)
  );

  return lookup;
};

/**
 * Flat rows -> nested tree payload.
 *
 * Rows sharing a prefix collapse into the same ancestor nodes (that is the
 * whole point - two City rows under one Department produce ONE Department
 * node with two children), which is why nodes are looked up by id among the
 * current siblings before a new one is created.
 *
 * A row is walked only while its columns are filled: the first empty column
 * ends that path, so a half-filled row contributes its filled prefix rather
 * than a node with a null id.
 */
export const buildMappingTree = ({
  rows = [],
  dimensionFields = [],
  itemLookup = new Map()
} = {}) => {
  const roots = [];

  rows.forEach((row) => {
    let siblings = roots;
    let parent = null;

    for (let level = 0; level < dimensionFields.length; level += 1) {
      const dimension = dimensionFields[level];
      const itemId = row?.[dimensionFieldName(dimension?.id)];

      if (!itemId) break;

      let node = siblings.find((sibling) => sibling?.id === itemId);

      if (!node) {
        const item = itemLookup.get(itemId) ?? {};

        node = {
          id: itemId,
          code: item?.code ?? null,
          name: item?.name ?? null,
          dimensionId: dimension?.id,
          // `label` is the human dimension name on useCompanyDimensions'
          // dimensionFields. Deliberately NOT falling back to `name` there -
          // that field holds the RHF path (`dimension_<guid>`), not a label.
          dimensionName: dimension?.label ?? dimension?.dimensionName ?? null,
          levelNo: level + 1,
          parentId: parent?.id ?? null,
          parentName: parent?.name ?? null,
          [CHILDREN_KEY]: []
        };

        siblings.push(node);
      }

      parent = node;
      siblings = node[CHILDREN_KEY];
    }
  });

  return roots;
};

/**
 * A row's identity for duplicate detection: its selections in dimension order.
 * Rows with no selection at all are ignored by callers, not keyed as ''.
 */
export const mappingRowKey = (row = {}, dimensionFields = []) =>
  dimensionFields
    .map((dimension) => row?.[dimensionFieldName(dimension?.id)] ?? '')
    .join('|');

/**
 * 1-based row numbers whose full combination repeats. Only the SECOND and
 * later occurrences are reported, so the message points at the rows the user
 * needs to change rather than at the original.
 */
export const findDuplicateMappingRows = (rows = [], dimensionFields = []) => {
  const seen = new Map();
  const duplicates = [];

  rows.forEach((row, index) => {
    const key = mappingRowKey(row, dimensionFields);

    // Untouched row - not a duplicate of anything yet.
    if (!key.replace(/\|/g, '')) return;

    if (seen.has(key)) duplicates.push(index + 1);
    else seen.set(key, index + 1);
  });

  return duplicates;
};
