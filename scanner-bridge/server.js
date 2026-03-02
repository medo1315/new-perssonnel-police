const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3500; // Local port for the bridge

app.use(cors());
app.use(express.json());

// Endpoint to check if bridge is alive
app.get('/status', (req, res) => {
    res.json({ status: 'online', message: 'Scanner Bridge is running' });
});

// Endpoint to trigger a scan
app.get('/scan', (req, res) => {
    const rawTempFile = path.join(__dirname, `scan_${Date.now()}.jpg`);
    // Escape backslashes for PowerShell/JS string injection
    const tempFile = rawTempFile.replace(/\\/g, '\\\\');

    // PowerShell script to debug, scan and FORCE JPEG conversion
    const psScript = `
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

        if (Test-Path "${tempFile}") { Remove-Item "${tempFile}" -Force }
        $jpegImage.SaveFile("${tempFile}")
        Write-Output "SUCCESS: Saved to ${tempFile}"
    } else {
        Write-Output "ERROR: No image acquired."
        exit 1
    }
} catch {
    $msg = $_.Exception.Message
    Write-Output "ERROR: $msg"
    exit 1
}
`;

    const scriptPath = path.join(__dirname, 'scan.ps1');
    fs.writeFileSync(scriptPath, psScript);

    console.log(`Starting scan request. Temp file: ${rawTempFile}`);

    exec(`powershell -ExecutionPolicy Bypass -File "${scriptPath}"`, (error, stdout, stderr) => {
        console.log('POWERSHELL STDOUT:', stdout);
        if (stderr) console.error('POWERSHELL STDERR:', stderr);

        if (fs.existsSync(rawTempFile)) {
            const bitmap = fs.readFileSync(rawTempFile);
            const base64 = Buffer.from(bitmap).toString('base64');

            try {
                fs.unlinkSync(rawTempFile);
                if (fs.existsSync(scriptPath)) fs.unlinkSync(scriptPath);
            } catch (e) {
                console.error('Cleanup error:', e);
            }

            return res.json({
                success: true,
                image: `data:image/jpeg;base64,${base64}`
            });
        }

        if (error || stdout.includes('ERROR:')) {
            const errorMsg = stdout.split('ERROR:')[1]?.trim() || 'فشلت عملية المسح';
            return res.status(500).json({
                error: 'فشلت عملية المسح',
                message: errorMsg,
                stdout: stdout,
                stderr: stderr
            });
        }

        res.status(500).json({
            error: 'Scan completed but file not found',
            stdout: stdout,
            stderr: stderr
        });
    });
});

app.listen(port, () => {
    console.log(`
==================================================
   Scanner Bridge is running on http://localhost:${port}
==================================================
Keep this window open to use the hardware scanner.
    `);
});
