
# Find the file by size (approx) and location to avoid encoding issues with Arabic characters in script
# The file was ~1086464 bytes
$file = Get-ChildItem "D:\" -Filter "*.xlsx" | Where-Object { $_.Length -gt 1000000 -and $_.Length -lt 1200000 } | Sort-Object LastWriteTime -Descending | Select-Object -First 1

if (-not $file) {
    Write-Error "Could not locate the Excel file by size/recency."
    exit 1
}

$excelFile = $file.FullName
Write-Host "Targeting file: $excelFile"

$csvFile = "$PSScriptRoot\import_ready.csv"

try {
    $Excel = New-Object -ComObject Excel.Application
    $Excel.Visible = $false
    $Excel.DisplayAlerts = $false
    
    # 62 = xlCSVUTF8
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

[System.Runtime.Interopservices.Marshal]::ReleaseComObject($Excel) | Out-Null
