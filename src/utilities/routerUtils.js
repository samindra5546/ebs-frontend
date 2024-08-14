import { createBrowserRouter } from 'react-router-dom';
import { ON_PRODUCTION } from '../constants/envVariables';

export const buildBrowserRouter = (appRoutes = []) => {
  if (!ON_PRODUCTION) {
    const isValid = validateAppRoutes(appRoutes);
    if (!isValid) {
      console.warn(
        'Validation completed with errors. Check the console for duplicate routes.'
      );
    }
  }

  return createBrowserRouter(appRoutes);
};

const validateAppRoutes = (routes = []) => {
  const paths = new Set();
  let hasDuplicates = false;

  const extractPaths = (routes, basePath = '') => {
    routes?.forEach((route) => {
      const fullPath =
        `${basePath}${route.path ? `/${route.path}` : ''}`.replace(/\/+/g, '/');

      if (route.path && route.path !== '*' && paths.has(fullPath)) {
        console.error(`Duplicate route found: ${fullPath}`);
        hasDuplicates = true;
      } else if (route.path && route.path !== '') {
        paths.add(fullPath);
      }

      if (route.children?.length > 0) {
        extractPaths(route.children, fullPath);
      }
    });
  };

  extractPaths(routes);
  return !hasDuplicates;
};
