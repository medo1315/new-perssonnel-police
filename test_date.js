
const toArabicNumerals = (num) => {
    if (num === null || num === undefined) return '';
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(num).replace(/[0-9]/g, (w) => arabicNumerals[+w]);
};

function formatDateArabic(dateStr) {
    if (!dateStr || dateStr === '-') return '-';

    let dateValue;
    if (dateStr instanceof Date) {
        const y = dateStr.getFullYear();
        const m = String(dateStr.getMonth() + 1).padStart(2, '0');
        const d = String(dateStr.getDate()).padStart(2, '0');
        dateValue = `${y}-${m}-${d}`;
    } else {
        dateValue = String(dateStr);
    }

    const match = dateValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
        let [_, y, m, d] = match;
        m = m.padStart(2, '0');
        d = d.padStart(2, '0');
        return toArabicNumerals(`${d}/${m}/${y}`);
    }
    return toArabicNumerals(dateValue);
}

console.log("Input: 2026-04-21");
console.log("Output:", formatDateArabic("2026-04-21"));
