function formatDate(inputDateString) {
  const dateObject = new Date(inputDateString);

  const day = dateObject.getDate().toString().padStart(2, '0');
  const month = (dateObject.getMonth() + 1).toString().padStart(2, '0'); // Note: Months are 0-based, so we add 1
  const year = dateObject.getFullYear();

  const formattedDate = `${day}-${month}-${year}`;
  return formattedDate;
}

export default formatDate;
