const fs = require('fs');
let code = fs.readFileSync('resources/js/pages/dashboard/DashboardTest.tsx', 'utf8');

const specStart = code.indexOf('{specializedShortcutGroups.length > 0 && (');
const secStart = code.indexOf('{secondaryShortcutGroups.length > 0 && (');
const filtStart = code.indexOf('{filteredGroups.length > 0 ? (');

if(specStart < 0 || secStart < 0 || filtStart < 0) { console.error("Could not find start indices"); process.exit(1); }

let endStr = ')} \r\n                </div>';
let filtEndIndex = code.indexOf(endStr, filtStart);
if (filtEndIndex === -1) {
    endStr = ')} \n                </div>';
    filtEndIndex = code.indexOf(endStr, filtStart);
}

if (filtEndIndex === -1) {
    console.log('Error: Could not find block end');
    // Let's just find the last CardContent closing tag
    let lastCardEnd = code.lastIndexOf('</CardContent>\r\n                    </Card>\r\n                )} \r\n');
    console.log("Last card end", lastCardEnd);
    process.exit(1);
}

const specializedBlock = code.substring(specStart, secStart);
const secondaryBlock = code.substring(secStart, filtStart);

const endSearch = ')} \r\n';
let actualEnd = code.indexOf(endSearch, filtEndIndex);
if(actualEnd < 0) actualEnd = code.indexOf(')} \n', filtEndIndex);

const filteredBlock = code.substring(filtStart, actualEnd + endSearch.length);

let newFilteredBlock = filteredBlock.replace('<div className=\"grid grid-cols-1 gap-4 2xl:grid-cols-2\">', '<>');
newFilteredBlock = newFilteredBlock.replace(/<\/div>\s*\)\s*:\s*\(/g, '</>\n                ) : (');
newFilteredBlock = newFilteredBlock.replace(/<Card className="gap-0 rounded-\[28px\]/g, '<Card className=\"col-span-full gap-0 rounded-[28px]');

const newGridContent = newFilteredBlock + '\n\n' + specializedBlock + '\n' + secondaryBlock;

const finalCode = code.substring(0, specStart) + newGridContent + code.substring(actualEnd + endSearch.length);

fs.writeFileSync('resources/js/pages/dashboard/DashboardTest.tsx', finalCode);
console.log('Done');
