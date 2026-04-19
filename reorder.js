const fs = require('fs');
let code = fs.readFileSync('resources/js/pages/dashboard/DashboardTest.tsx', 'utf8');

const specStart = code.indexOf('{specializedShortcutGroups.length > 0 && (');
const secStart = code.indexOf('{secondaryShortcutGroups.length > 0 && (');
const filtStart = code.indexOf('{filteredGroups.length > 0 ? (');

const fallbackEndStr = '                    </Card>\n                )} \n';
let filtEndIndex = code.indexOf(fallbackEndStr, filtStart);
if (filtEndIndex === -1) {
    filtEndIndex = code.indexOf('                    </Card>\r\n                )} \r\n', filtStart);
    if(filtEndIndex === -1) {
        filtEndIndex = code.indexOf(')} \r\n                </div>', filtStart);
    }
}

if (filtEndIndex === -1) {
    console.log('Error: Could not find block end');
    process.exit(1);
}

const specializedBlock = code.substring(specStart, secStart);
const secondaryBlock = code.substring(secStart, filtStart);
// grab until the )} 
let filteredBlock = code.substring(filtStart, code.indexOf(')}', filtEndIndex) + 2);

let newFilteredBlock = filteredBlock.replace('<div className=\"grid grid-cols-1 gap-4 2xl:grid-cols-2\">', '<>');
newFilteredBlock = newFilteredBlock.replace(/<\/div>\s*\)\s*:\s*\(/g, '</>\n                ) : (');
newFilteredBlock = newFilteredBlock.replace('<Card className=\"gap-0', '<Card className=\"col-span-full gap-0');

const newGridContent = newFilteredBlock + '\n\n' + specializedBlock + '\n' + secondaryBlock;

const finalCode = code.substring(0, specStart) + newGridContent + code.substring(code.indexOf(')}', filtEndIndex) + 2);

fs.writeFileSync('resources/js/pages/dashboard/DashboardTest.tsx', finalCode);
console.log('Done');
