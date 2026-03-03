/**
 * Export data to CSV file
 */
export function exportToCsv(filename: string, data: Record<string, any>[]) {
    if (!data.length) {
        console.warn('No data to export');
        return;
    }

    // Get headers from first row
    const headers = Object.keys(data[0]);

    // Convert data to CSV format
    const csvRows: string[] = [];

    // Add headers
    csvRows.push(headers.join(','));

    // Add data rows
    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header];
            // Handle null/undefined
            if (value == null) return '';
            // Handle strings with commas or quotes
            const stringValue = String(value);
            if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
            }
            return stringValue;
        });
        csvRows.push(values.join(','));
    }

    // Create blob and download
    const csvString = '\uFEFF' + csvRows.join('\n'); // Add BOM for Arabic support
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
