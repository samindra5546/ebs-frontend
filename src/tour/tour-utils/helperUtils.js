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
  
  export const scrollToForm = () => {
    if (window) {
      window.scrollTo({
        behavior: "smooth",
        top: 100,
      });
    }
  };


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
    if (image instanceof Blob || image instanceof File) {
      let img = new Image();
      img.src = URL.createObjectURL(image);
      await img.decode();
      return img.width === parseInt(w) && img.height === parseInt(h);
    }
  };
  
  export const getMenuActionPath = () => {
    const pathname = window?.location?.pathname || "";
    const cleanedPathname = pathname?.replace(/^\/|\/$/g, "");
    const pathSegments = cleanedPathname?.split("/");
    return pathSegments[0] || "";
  };
  
  export const getPassengerType = (passengerType) => {
    switch (passengerType?.toUpperCase()) {
      case "ADT":
        return "Adult";
      case "INF":
        return "Infant";
      case "INS":
        return "Infant";
      case "CNN":
        return "Child";
      case "CHD":
        return "Child";
  
      default:
        return passengerType?.toUpperCase();
    }
  };
  