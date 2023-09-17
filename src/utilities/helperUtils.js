// export const getMenuActionPath = () => {
//   const pathname = window?.location?.pathname || "";
//   const cleanedPathname = pathname?.replace(/^\/|\/$/g, "");
//   const pathSegments = cleanedPathname?.split("/");
//   return pathSegments[0] || "";
// };

// result example: "testResults" -> "Test Results"
export const convertToTitleCase = (str = "") => {
  return str
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (s) => s.toUpperCase());
};

// result example: "test-results" -> "Test Results"
export const convertHyphenatedToTitleCase = (inputString = "") => {
  return inputString
    .replace(/-([a-z])/g, function (_, letter) {
      return " " + letter.toUpperCase();
    })
    .replace(/^\w/, function (firstLetter) {
      return firstLetter.toUpperCase();
    });
};
