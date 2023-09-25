function numberToWordsBD(num) {
  const units = [
    '',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
  ]
  const teens = [
    '',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ]
  const tens = [
    '',
    'ten',
    'twenty',
    'thirty',
    'forty',
    'fifty',
    'sixty',
    'seventy',
    'eighty',
    'ninety',
  ]
  const bigUnits = ['', 'thousand', 'lakh', 'crore']

  function convertLessThanThousand(n) {
    if (n === 0) return ''
    else if (n < 10) return units[n]
    else if (n < 20) return teens[n - 10]
    else {
      const digit1 = Math.floor(n / 100)
      const digit2 = Math.floor((n % 100) / 10)
      const digit3 = n % 10
      let result = ''
      if (digit1 > 0) {
        result += units[digit1] + ' hundred'
        if (digit2 > 0 || digit3 > 0) {
          result += ' and '
        }
      }
      if (digit2 > 0) {
        result += tens[digit2]
        if (digit3 > 0) {
          result += '-'
        }
      }
      if (digit3 > 0) {
        result += units[digit3]
      }
      return result
    }
  }

  const parts = []
  for (let i = 0; num > 0; i++) {
    const part = num % 1000
    if (part > 0) {
      if (i === 1 && part === 1) {
        parts.push(bigUnits[i])
      } else {
        const partWords = convertLessThanThousand(part)
        if (partWords) {
          parts.push(partWords + ' ' + bigUnits[i])
        }
      }
    }
    num = Math.floor(num / 1000)
  }

  if (parts.length === 0) {
    return 'zero'
  }

  return parts.reverse().join(', ')
}
export default numberToWordsBD
