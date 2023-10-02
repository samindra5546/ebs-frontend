import * as XLSX from 'xlsx'

// Function to flatten the hierarchical data structure
const flattenData = (data) => {
  let flattenedData = []

  const flatten = (node, parentAccNo = '') => {
    const { chartOfAccountTrees, ...rest } = node
    const accNo = parentAccNo
      ? `${parentAccNo}.${node.accountNo}`
      : node.accountNo

    flattenedData.push({
      AccountNo : accNo,
      AccountParent : accParent, 
      AccountName : accName, 
      CurrencyCode : currencyCode,
      AllowAutoTransaction : allowAutoTransaction === True ? "Active " : "Inactive",
      AllowManualTransaction : allowManualTransaction === True ? "Active" : "Inactive",
      AccTypeName : accTypeName,
      AccStatus : accStatus === True ? "Active":"Inactive",
    })

    if (chartOfAccountTrees && chartOfAccountTrees.length > 0) {
      chartOfAccountTrees.forEach((child) => {
        flatten(child, accNo)
      })
    }
  }

  if (Array.isArray(data)) {
    data.forEach((node) => {

      flatten(node)
    })
  } else {
    console.error('data is not an array')
  }

  return flattenedData
}

export const exportToExcel = (data, filename, setIsLoadingCallback) => {
  setIsLoadingCallback(true) // Set loading to true

  setTimeout(() => {
    const flattenedData = flattenData(data?.data)
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(flattenedData)

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')

    // Save the workbook as an Excel file
    XLSX.writeFile(wb, `${filename}.xlsx`)

    setIsLoadingCallback(false) // Set loading to false when done
  }, 1000) // Simulate a delay for demonstration purposes
}
