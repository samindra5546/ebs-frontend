/**
 * Determines if a string is a pure number or not
 * Example: '123456' is, and '123abc456' is not a pure number string
 * @param {string} testString String Value For Testing
 */
export function isTrueNumber(testString) {
  const stringToNumber = parseFloat(testString); // "123abc456" -> 123
  const numberToString = stringToNumber.toString(); // 123 -> "123"
  return testString.length === numberToString.length;
}
