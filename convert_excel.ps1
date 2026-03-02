$excelFile = "D:\كشف مفصل بافراد قوة الادارة .xlsx"
$csvFile = "$PSScriptRoot\import_ready.csv"

try {
    $Excel = New-Object -ComObject Excel.Application
    $Excel.Visible = $false
    $Excel.DisplayAlerts = $false
    
    # 62 = xlCSVUTF8 (Excel 2016+)
    # 6 = xlCSV (Legacy)
    $Format = 62 

    Write-Host "Opening Excel file..."
    $Workbook = $Excel.Workbooks.Open($excelFile)
    
    Write-Host "Saving as CSV..."
    $Workbook.SaveAs($csvFile, $Format)
    
    $Workbook.Close($false)
    $Excel.Quit()
    
    Write-Host "Conversion Success: $csvFile"
}
catch {
    Write-Error "Error: $_"
    if ($Excel) { $Excel.Quit() }
    exit 1
}

# Release COM object to be clean
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($Excel) | Out-Null
