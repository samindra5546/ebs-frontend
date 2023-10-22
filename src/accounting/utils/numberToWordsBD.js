function numberToWordsBD(number) {
  const ones = [
    "",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
  ];
  const teens = [
    "",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
  ];
  const tens = [
    "",
    "ten",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
  ];

  const scales = ["", "hundred", "thousand", "lakh", "crore"];

  const numStr = number.toFixed(2).toString();
  const [dollars, cents] = numStr.split(".");
  let dollarValue = parseInt(dollars, 10);
  const centValue = parseInt(cents, 10);

  function convertLessThanOneThousand(num) {
    if (num === 0) {
      return "";
    } else if (num < 10) {
      return ones[num];
    } else if (num < 20) {
      return teens[num - 10];
    } else {
      const ten = Math.floor(num / 10);
      const one = num % 10;
      return tens[ten] + " " + ones[one];
    }
  }

  function convertNumber(num, scale) {
    if (num === 0) {
      return "";
    } else {
      let result = "";
      if (num >= 100) {
        const hundreds = Math.floor(num / 100);
        result += ones[hundreds] + " hundred";
        num %= 100;
      }
      if (num >= 10 && num <= 19) {
        result += result.length > 0 ? " and " : "";
        result += teens[num - 10];
      } else {
        const ten = Math.floor(num / 10);
        const one = num % 10;
        if (ten > 0) {
          result += result.length > 0 ? " and " : "";
          result += tens[ten];
        }
        if (one > 0) {
          result += result.length > 0 ? " " : "";
          result += ones[one];
        }
      }
      if (result && scale) {
        result += " " + scale;
      }
      return result;
    }
  }

  let result = "";
  let scaleIndex = 0;
  while (dollarValue > 0) {
    const part = dollarValue % 100;
    if (part > 0) {
      result = convertNumber(part, scales[scaleIndex]) + " " + result;
    }
    dollarValue = Math.floor(dollarValue / 100);
    scaleIndex++;
  }

  if (result.trim() !== "") {
    result += "Taka";
  }

  if (centValue > 0) {
    result += result.length > 0 ? " and " : "";
    result += centValue === 1 ? "one poisa" : convertNumber(centValue, "poisa");
  }

  return capitalizeWords(result.trim());
}

function capitalizeWords(sentence) {
  return sentence.replace(/\b\w/g, function (char) {
    return char.toUpperCase();
  });
}

export default numberToWordsBD;
