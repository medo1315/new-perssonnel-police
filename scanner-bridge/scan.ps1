
try {
    $deviceManager = New-Object -ComObject WIA.DeviceManager
    $devices = $deviceManager.DeviceInfos
    
    if ($devices.Count -eq 0) {
        Write-Output "ERROR: No WIA devices found."
        exit 1
    }

    $commonDialog = New-Object -ComObject WIA.CommonDialog
    Write-Output "Opening Scanner UI..."
    
    # ShowAcquireImage(1=Scanner, 1=ColorIntent, 0=MaximizeQuality, FormatID, $true=AlwaysSelectDevice, $true=UseCommonUI, $true=CancelError)
    # Start by getting the raw image (might be BMP if scanner defaults to it)
    $image = $commonDialog.ShowAcquireImage(1, 1, 0, "{B96B3CAF-0728-11D3-9D7B-0000F81EF32E}", $true, $true, $true)
    
    if ($null -ne $image) {
        # FORCE Conversion to JPEG using WIA ImageProcess filter
        # This solves the "large BMP" problem at the source
        $imageProcess = New-Object -ComObject WIA.ImageProcess
        $imageProcess.Filters.Add($imageProcess.FilterInfos.Item("Convert").FilterID)
        $imageProcess.Filters.Item(1).Properties.Item("FormatID").Value = "{B96B3CAF-0728-11D3-9D7B-0000F81EF32E}"
        $imageProcess.Filters.Item(1).Properties.Item("Quality").Value = 60
        
        $jpegImage = $imageProcess.Apply($image)

        if (Test-Path "D:\\Police-Personal-Managment_latest\\Police-Personal-Managment\\Police-Personal-Managment\\scanner-bridge\\scan_1777361690760.jpg") { Remove-Item "D:\\Police-Personal-Managment_latest\\Police-Personal-Managment\\Police-Personal-Managment\\scanner-bridge\\scan_1777361690760.jpg" -Force }
        $jpegImage.SaveFile("D:\\Police-Personal-Managment_latest\\Police-Personal-Managment\\Police-Personal-Managment\\scanner-bridge\\scan_1777361690760.jpg")
        Write-Output "SUCCESS: Saved to D:\\Police-Personal-Managment_latest\\Police-Personal-Managment\\Police-Personal-Managment\\scanner-bridge\\scan_1777361690760.jpg"
    } else {
        Write-Output "ERROR: No image acquired."
        exit 1
    }
} catch {
    $msg = $_.Exception.Message
    Write-Output "ERROR: $msg"
    exit 1
}
