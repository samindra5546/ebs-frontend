/**
 * `apiRoute` travels to and from the backend as ONE comma-separated string
 * ("BankReconciliationRun/GetAll, BankReconciliationRun/Get/{runId}, ..."). The
 * Menu Action form edits it as a list instead, so these helpers convert
 * between the two and own the one definition of "the same route".
 */

// Accepted when reading a saved value or a paste: commas (the saved format),
// semicolons, and any whitespace - a list copied from Swagger or an editor
// arrives one route per line. A route never contains a space.
const ROUTE_SEPARATORS = /[\s,;]+/;

// The saved format, byte-for-byte what every existing value already uses, so
// a save changes nothing but the list itself.
const ROUTE_JOINER = ', ';

export const splitRoutes = (text = '') =>
  String(text ?? '')
    .split(ROUTE_SEPARATORS)
    .filter(Boolean);

export const joinRoutes = (routes = []) => routes.join(ROUTE_JOINER);

// Identity for duplicate detection. Case-insensitive because the backend's
// routing is, and blind to a stray leading/trailing slash - `X/GetAll` and
// `/x/getall/` can only ever be meant as the same route.
export const routeKey = (route = '') =>
  String(route ?? '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();

/**
 * Appends `incoming` to `existing`, skipping anything already present
 * (including repeats inside `incoming` itself). The first spelling wins.
 */
export const mergeRoutes = (existing = [], incoming = []) => {
  const seen = new Set(existing.map(routeKey));
  const added = [];
  const skipped = [];

  incoming.forEach((route) => {
    const key = routeKey(route);
    if (!key) return;
    if (seen.has(key)) {
      skipped.push(route);
      return;
    }
    seen.add(key);
    added.push(route.trim());
  });

  return { routes: [...existing, ...added], added, skipped };
};

// Saved values typed by hand may already repeat a route; those collapse to
// the first occurrence and the count is reported so the form can say so.
export const parseSavedRoutes = (apiRoute) => {
  const { routes, skipped } = mergeRoutes([], splitRoutes(apiRoute));
  return { routes, duplicateCount: skipped.length };
};

// routeKey -> names of the OTHER actions of the same menu that list it.
export const buildRouteOwners = (actions = []) => {
  const owners = new Map();

  actions.forEach((action) => {
    new Set(splitRoutes(action?.apiRoute).map(routeKey)).forEach((key) => {
      owners.set(key, [...(owners.get(key) ?? []), action?.name]);
    });
  });

  return owners;
};

// "BankReconciliationRun/GetAll" -> ['BankReconciliationRun/', 'GetAll'], so
// the controller can be dimmed and the action read at a glance.
export const splitRoutePrefix = (route = '') => {
  const slash = route.indexOf('/');
  return slash > 0 && slash < route.length - 1
    ? [route.slice(0, slash + 1), route.slice(slash + 1)]
    : ['', route];
};
