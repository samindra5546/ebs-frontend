const formatAmountInput = (e) => {
  let input = e.target.value;
  input = input
    .replace(/[^\d.]/g, '')
    .replace(/^(\d*\.)(.*)$/, (_, g1, g2) => `${g1}${g2.replace(/\./g, '')}`);
  const parts = input.split('.');
  if (parts[0].length > 13) {
    parts[0] = parts[0].slice(0, 13);
  }
  if (parts[1] && parts[1].length > 2) {
    parts[1] = parts[1].slice(0, 2);
  }
  e.target.value = parts.join('.');
};

export default formatAmountInput;
