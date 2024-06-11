const processTransaction = (accNo, amount) => {
  const accNoStr = accNo.toString();
  const accNoLength = accNoStr.length;
  let accType = '';

  // Determine if the account is parent or child and get the type of account
  if (accNoLength === 5) {
    if (['1', '4'].includes(accNoStr[0])) {
      accType = 'asset_expense';
    } else if (['2', '3'].includes(accNoStr[0])) {
      accType = 'liability_income';
    }
  } else if (accNoLength > 5) {
    if (['1', '4'].includes(accNoStr[2])) {
      accType = 'asset_expense';
    } else if (['2', '3'].includes(accNoStr[2])) {
      accType = 'liability_income';
    }
  }

  // Determine the amount format and transaction type
  let formattedAmount, transactionType;
  if (accType === 'asset_expense') {
    if (amount > 0) {
      formattedAmount = amount.toString();
    } else {
      formattedAmount = `(${Math.abs(amount)})`;
    }
    transactionType = 'Dr';
  } else if (accType === 'liability_income') {
    if (amount < 0) {
      formattedAmount = Math.abs(amount).toString();
    } else {
      formattedAmount = `(${Math.abs(amount)})`;
    }
    transactionType = 'Cr';
  } else {
    return { amount: '', transactionType: '' };
  }

  return { amount: formattedAmount, transactionType: transactionType };
};

export default processTransaction;

