export const fnBlockInvalidChar = e => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault();

export const fnFixTwoDecimal = e => {
  const input = e.target.value;
  
  // Allows up to two decimal places
  const decimalRegex = /^\d*\.?\d{0,2}$/; 
  
  if (!decimalRegex.test(input)) {
    // If the input doesn't match the pattern, remove the last character
    e.target.value = input.slice(
      0,
      input.length - 1
    );
  }
}