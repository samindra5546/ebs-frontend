// export const getMenuActionPath = () => {
//   const pathname = window?.location?.pathname || "";
//   const cleanedPathname = pathname?.replace(/^\/|\/$/g, "");
//   const pathSegments = cleanedPathname?.split("/");
//   return pathSegments[0] || "";
// };

export const sizeOfFile = (bytes) => {
  if (typeof bytes !== "number") {
    return "";
  }

  if (bytes === 0) {
    return "0.00 B";
  }
  let e = Math.floor(Math.log(bytes) / Math.log(1024));
  return (
    (bytes / Math.pow(1024, e)).toFixed(2) + " " + " KMGTP".charAt(e) + "B"
  );
};

export const imageDimensionChecker = async (w = 0, h = 0, image = "") => {
  if (image) {
    let img = new Image();
    img.src = URL.createObjectURL(image);
    await img.decode();
    return img.width === w && img.height === h;
  }
};

export const convertToTitleCase = (str = "") => {
  return str
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (s) => s.toUpperCase());
};

// Use a regular expression to convert "void-tickets" to "Void Tickets"
export const convertHyphenatedToTitleCase = (inputString = "") => {
  return inputString
    .replace(/-([a-z])/g, function (match, letter) {
      return " " + letter.toUpperCase();
    })
    .replace(/^\w/, function (firstLetter) {
      return firstLetter.toUpperCase();
    });
};
