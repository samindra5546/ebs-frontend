import { ON_PRODUCTION } from '../constants/envVariables';

const noop = () => {};
const consoleMethods = ['log', 'warn', 'error', 'info', 'debug', 'trace'];

(() => {
  if (ON_PRODUCTION && typeof console !== 'undefined') {
    consoleMethods.forEach((method) => {
      if (console[method]) {
        console[method] = noop;
      }
    });
    console.clear?.();
  }
})();
