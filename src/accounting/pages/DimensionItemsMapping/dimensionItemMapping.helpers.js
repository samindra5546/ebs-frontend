/**
 * Dimension Item Mapping — editor tree <-> API tree.
 *
 * The mapping is edited AS A TREE, mirroring the shape the API already speaks:
 * a parent is chosen once and its children hang beneath it.
 *
 *   SBU Foodi                <- picked once
 *     Dept Sales
 *       City Dhaka
 *       City Bhola
 *     Dept Marketing
 *       City Rangpur
 *
 * (An earlier version edited flat rows, one per root-to-leaf path, which forced
 * the user to re-pick "Foodi > Sales" on every single City. The payload is
 * unchanged either way - only the editing model differs.)
 *
 * Editor node shape - deliberately minimal, since a node's DIMENSION is implied
 * by its depth and everything else is re-derived at submit time:
 *   { nodeId: string, itemId: guid|null, children: [...] }
 *
 * `nodeId` is a client-only React key. It exists because `itemId` starts null
 * and may repeat, so neither it nor the array index is a stable identity while
 * rows are being added and removed.
 */

export const CHILDREN_KEY = 'children';

let nodeIdCounter = 0;
const nextNodeId = () => {
  nodeIdCounter += 1;
  return `node-${nodeIdCounter}`;
};

export const buildEmptyMappingNode = () => ({
  nodeId: nextNodeId(),
  itemId: null,
  [CHILDREN_KEY]: []
});

/**
 * API tree -> editor tree. Keeps only what the editor needs; `code`/`name`/
 * `levelNo`/`parentId` are all re-derived on submit, so carrying them here
 * would just be state that can go stale.
 */
export const toEditorTree = (apiTree = []) =>
  (apiTree ?? [])
    .filter((node) => node?.id)
    .map((node) => ({
      nodeId: nextNodeId(),
      itemId: node.id,
      [CHILDREN_KEY]: toEditorTree(node?.[CHILDREN_KEY])
    }));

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
 * Editor tree -> API payload. Depth supplies `dimensionId`/`dimensionName`/
 * `levelNo`; the recursion supplies `parentId`/`parentName`.
 *
 * Nodes with no item selected are skipped along with their subtree - a child
 * cannot be expressed without its parent, and submit-time validation blocks
 * this case anyway, so this is only a belt-and-braces guard.
 */
export const buildMappingPayload = ({
  editorTree = [],
  dimensionFields = [],
  itemLookup = new Map()
} = {}) => {
  const walk = (nodes, depth, parent) => {
    const dimension = dimensionFields[depth];
    if (!dimension) return [];

    return (nodes ?? [])
      .filter((node) => node?.itemId)
      .map((node) => {
        const item = itemLookup.get(node.itemId) ?? {};

        const payloadNode = {
          id: node.itemId,
          code: item?.code ?? null,
          name: item?.name ?? null,
          dimensionId: dimension?.id,
          // `label` is the human dimension name on useCompanyDimensions'
          // dimensionFields. Deliberately NOT falling back to `name` there -
          // that field holds the RHF-style path (`dimension_<guid>`).
          dimensionName: dimension?.label ?? dimension?.dimensionName ?? null,
          levelNo: depth + 1,
          parentId: parent?.id ?? null,
          parentName: parent?.name ?? null,
          [CHILDREN_KEY]: []
        };

        payloadNode[CHILDREN_KEY] = walk(
          node?.[CHILDREN_KEY],
          depth + 1,
          payloadNode
        );

        return payloadNode;
      });
  };

  return walk(editorTree, 0, null);
};

/* ── path-based immutable updates ─────────────────────────────────────────────
 * A path is an array of child indices, e.g. [1, 0] = second root's first child.
 */

export const mapNodeAtPath = (nodes = [], path = [], fn) => {
  const [head, ...rest] = path;

  return nodes.map((node, index) => {
    if (index !== head) return node;
    if (!rest.length) return fn(node);
    return {
      ...node,
      [CHILDREN_KEY]: mapNodeAtPath(node?.[CHILDREN_KEY], rest, fn)
    };
  });
};

export const removeNodeAtPath = (nodes = [], path = []) => {
  const [head, ...rest] = path;

  if (!rest.length) return nodes.filter((_, index) => index !== head);

  return nodes.map((node, index) =>
    index !== head
      ? node
      : {
          ...node,
          [CHILDREN_KEY]: removeNodeAtPath(node?.[CHILDREN_KEY], rest)
        }
  );
};

export const appendChildAtPath = (nodes = [], path = []) =>
  path.length
    ? mapNodeAtPath(nodes, path, (node) => ({
        ...node,
        [CHILDREN_KEY]: [
          ...(node?.[CHILDREN_KEY] ?? []),
          buildEmptyMappingNode()
        ]
      }))
    : [...nodes, buildEmptyMappingNode()];

/* ── validation ──────────────────────────────────────────────────────────────
 * The tree shape makes the old flat-row rules unnecessary: a gap is impossible
 * (a child only exists under a parent) and "root required" is automatic. What
 * remains is per-node.
 */

/**
 * @returns {{ unselected: Set<string>, duplicates: Set<string> }} nodeIds
 *   - unselected: no dimension item chosen yet
 *   - duplicates: a SIBLING already uses the same item, i.e. the same
 *     combination twice. Only the 2nd+ occurrence is flagged, so the message
 *     points at the row to change rather than at the original.
 */
export const validateMappingTree = (editorTree = []) => {
  const unselected = new Set();
  const duplicates = new Set();

  const walk = (nodes) => {
    const seen = new Set();

    (nodes ?? []).forEach((node) => {
      if (!node?.itemId) unselected.add(node?.nodeId);
      else if (seen.has(node.itemId)) duplicates.add(node?.nodeId);
      else seen.add(node.itemId);

      walk(node?.[CHILDREN_KEY]);
    });
  };

  walk(editorTree);

  return { unselected, duplicates };
};
