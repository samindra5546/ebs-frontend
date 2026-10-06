export const buildAccountRowMeta = (
  nodes = [],
  level = 0,
  meta = new Map()
) => {
  for (const node of nodes ?? []) {
    if (node?.accountNo !== null && node?.accountNo !== undefined) {
      meta.set(String(node.accountNo), { isParent: node?.isParent, level });
    }
    buildAccountRowMeta(node?.subTrees, level + 1, meta);
  }
  return meta;
};
