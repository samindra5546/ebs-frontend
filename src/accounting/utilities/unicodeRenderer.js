/**
 * Converts a stored unicode escape string (e.g. "\\u0024") back to
 * its rendered character (e.g. "$").
 *
 * Handles single (\\uXXXX) and concatenated (\\u0041\\u0024) escapes,
 * as well as plain text that has no escapes.
 */
const renderUnicode = (str = '') => {
  if (!str) return '';
  return str.replace(/\\u([0-9a-fA-F]{4,6})/g, (_, hex) =>
    String.fromCodePoint(parseInt(hex, 16))
  );
};

export default renderUnicode;
