export function formatDate(inputDateString) {
    // Convert input string to a Date object
    let inputDate = new Date(inputDateString);
  
    // Define options for formatting
    let options = { year: 'numeric', month: '2-digit', day: '2-digit' };
  
    // Convert Date object to desired output format
    let outputDateFormatted = inputDate.toLocaleDateString('en-US', options);
  
    return outputDateFormatted;
  }