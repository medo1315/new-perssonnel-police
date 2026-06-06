import type { LedgerAttachment, LedgerField, LedgerDefinition, LedgerEntry } from '../types';
import { toArabicNumerals, formatDateArabic, formatDateTimeArabic } from '../lib/utils';
import type { CustomColumn } from '../components/ui/data-table';
import { route } from 'ziggy-js';

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Highlights matching text with a mark tag
 */
export const highlightText = (text: string, searchTerm: string): string => {
  if (!searchTerm || !text) return text;
  
  // Escape special characters in search term
  const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedSearchTerm})`, 'gi');
  
  return text.replace(regex, '<mark class="bg-yellow-100/80 dark:bg-yellow-500/20 text-yellow-900 dark:text-yellow-100 px-0.5 rounded-sm font-bold border-b-2 border-yellow-400 dark:border-yellow-500 shadow-sm">$1</mark>');
};

const normalizeAttachmentValue = (value: unknown): LedgerAttachment | null => {
  if (!value) return null;

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return normalizeAttachmentValue(parsed);
    } catch {
      return null;
    }
  }

  if (typeof value === 'object' && !Array.isArray(value) && 'path' in value && 'original_name' in value) {
    return value as LedgerAttachment;
  }

  return null;
};

/**
 * Sorts ledger fields by sort_order
 */
export const sortFieldsByOrder = (fields: LedgerField[]): LedgerField[] => {
  return [...fields].sort((a, b) => a.sort_order - b.sort_order);
};

/**
 * Generates table columns from ledger fields
 */
export const generateTableColumns = (ledger: LedgerDefinition | null, searchTerm: string = '', includeActions: boolean = false): CustomColumn[] => {
  if (!ledger || !ledger.fields) return [];

  const sortedFields = sortFieldsByOrder(ledger.fields).filter(f => {
    if (f.key === 'notes') return false;
    if (f.key === 'old_promotion_date') return false;
    // Hide non-essential columns for the medical ledger to save horizontal space
    if (ledger.id === 'medical-decisions-ledger') {
      const excludedKeys = ['policeNumber', 'appointmentDate', 'decision259', 'lightWorkDecision', 'mentalPatientsDecision', 'removeFromWeaponsBan', 'announcementDate'];
      if (excludedKeys.includes(f.key)) return false;
    }
    return true;
  });
  let columns: CustomColumn[] = sortedFields.map((field: LedgerField) => {
    const column: CustomColumn = {
      title: field.label || '',
      data: field.key,
      className: 'text-center align-middle whitespace-nowrap',
      orderable: true,
      searchable: true,
    };

    if (field.key === 'workUnit') {
      column.title = 'الجهة';
    }

    // Shorten long column titles specifically for the medical decisions ledger
    if (ledger.id === 'medical-decisions-ledger') {
      if (field.key === 'commissionPresentationDate') column.title = 'ت. القومسيون';
      if (field.key === 'commissionResult') column.title = 'النتيجة';
      if (field.key === 'medicalCommitteeDecision66') column.title = 'قرار م51/66';

      if (field.key === 'removeFromWeaponsBan') column.title = 'إضافة للممنوعين';
      if (field.key === 'fullName') column.title = 'الاسم';
      if (field.key === 'decision259') column.title = 'ق. 259';
      if (field.key === 'lightWorkDecision') column.title = 'عمل خفيف';
      if (field.key === 'mentalPatientsDecision') column.title = 'نفسيين';
      if (field.key === 'workUnit') column.title = 'الجهة';
      if (field.key === 'rank') column.title = 'الدرجة';
      if (field.key === 'lastDecisionDate') column.title = 'تاريخ القرار';
      if (field.key === 'decision') column.title = 'القرار';
      if (field.key === 'serialNumber') column.title = 'م';

      // Render decision fields as clickable icons instead of raw text
        const decisionFields: Record<string, { color: string; label: string }> = {
          commissionResult: { color: 'amber', label: 'نتيجة القومسيون' },
          medicalCommitteeDecision66: { color: 'purple', label: 'قرار م51/66' },
          decision259: { color: 'blue', label: 'قرار 259' },
          lightWorkDecision: { color: 'green', label: 'عمل خفيف' },
          mentalPatientsDecision: { color: 'rose', label: 'نفسيين' },
          decision: { color: 'indigo', label: 'القرار' },
        };

      if (decisionFields[field.key]) {
        const { color, label } = decisionFields[field.key];
        column.render = (data: any) => {
          if (!data) return '<span class="text-slate-300">–</span>';
          return `
            <button
              type="button"
              class="view-reason-btn inline-flex items-center justify-center w-7 h-7 rounded-full bg-${color}-100 hover:bg-${color}-200 text-${color}-600 transition-colors shadow-sm"
              data-reason="${encodeURIComponent(data)}"
              title="${label}: ${data}"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
                <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
                <path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
              </svg>
            </button>
          `;
        };
      }

      if (field.key === 'decisionDuration') {
        column.render = (data: any) => {
          if (!data) return '-';
          return toArabicNumerals(data);
        };
      }
    }

    // Shorten long column titles for the disease reporting ledger
    if (ledger.id === 'disease-reporting-ledger') {
      if (field.key === 'serialNumber') column.title = 'م';
      if (field.key === 'fullName') column.title = 'الاسم';
      if (field.key === 'workUnit') column.title = 'الجهة';
      if (field.key === 'lightWork') {
        column.title = 'عمل خفيف';
        column.render = (data: any) => {
          if (!data) return '<span class="text-slate-300">–</span>';
          return `
            <button
              type="button"
              class="view-reason-btn inline-flex items-center justify-center w-7 h-7 rounded-full bg-cyan-100 hover:bg-cyan-200 text-cyan-600 transition-colors shadow-sm"
              data-reason="${encodeURIComponent(data)}"
              title="العمل الخفيف: ${data}"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
                <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
                <path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
              </svg>
            </button>
          `;
        };
      }
      if (field.key === 'followUpResult') {
        column.title = 'المتابعة';
        column.render = (data: any) => {
          if (!data) return '<span class="text-slate-300">–</span>';
          return `
            <button
              type="button"
              class="view-reason-btn inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition-colors shadow-sm"
              data-reason="${encodeURIComponent(data)}"
              title="المتابعة: ${data}"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
                <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
                <path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
              </svg>
            </button>
          `;
        };
      }
      if (field.key === 'diseaseReportingDate') column.title = 'ت. الإبلاغ';
      if (field.key === 'medicalCommissionDiagnosis') {
        column.title = 'التشخيص';
        column.render = (data: any) => {
          if (!data) return '<span class="text-slate-300">–</span>';
          return `
            <button
              type="button"
              class="view-reason-btn inline-flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-600 transition-colors shadow-sm"
              data-reason="${encodeURIComponent(data)}"
              title="التشخيص: ${data}"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
                <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
                <path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
              </svg>
            </button>
          `;
        };
      }
      if (field.key === 'medicalExaminationDate') column.title = 'ت. الكشف';
      if (field.key === 'returnToWorkDate') column.title = 'ت. العودة';
    }

    // Make fullName/name clickable to navigate to person profile
    if (field.key === 'fullName' || field.key === 'name') {
      column.className = 'text-center align-middle whitespace-nowrap text-blue-600 hover:text-blue-800 cursor-pointer';
      column.render = (_data: any, _type: any, row: any) => {
        const isBanned = row.removeFromWeaponsBan || row.f_removeFromWeaponsBan;
        const banIcon = (ledger?.id === 'medical-decisions-ledger' && (isBanned === true || isBanned === 1 || isBanned === '1'))
          ? `<span class="inline-flex mr-1 text-red-500" title="ممنوع من السلاح"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-alert"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg></span>`
          : '';

        const secondaryStatus = row.person_secondary_status || row.personSecondaryStatus;
        const secondaryStatusUrl = row.person_secondary_status_url || row.personSecondaryStatusUrl;
        const personId = row.person_id || row.personId;
        const nameVal = _data || row.fullName || row.name || '';
        const cleanStatus = secondaryStatus ? String(secondaryStatus).replace(/^\s*-\s*/, '') : '';
        
        const statusBadge = cleanStatus ? `
          <a href="${secondaryStatusUrl || '#'}" class="mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold border border-amber-200 inline-block hover:bg-amber-200 transition-colors cursor-pointer decoration-none">
            ${cleanStatus}
          </a>` : '';

        const highlighted = searchTerm ? highlightText(nameVal, searchTerm) : nameVal;

        if (personId && nameVal) {
          return `<div class="flex flex-col items-center justify-center gap-0.5 py-1">
            <a href="${route('personnel.view', personId)}" data-action="view-person" data-person-id="${personId}" class="text-blue-600 hover:text-blue-800 hover:underline font-bold leading-tight">${highlighted}</a>
            ${statusBadge}
            ${banIcon ? `<div class="text-red-500 scale-110" title="ممنوع من السلاح">${banIcon.replace('mr-1', '')}</div>` : ''}
          </div>`;
        }
        return `<div class="flex flex-col items-center justify-center gap-0.5 py-1">
          <span class="leading-tight font-bold">${highlighted || '-'}</span>
          ${statusBadge}
          ${banIcon ? `<div class="text-red-500 scale-110" title="ممنوع من السلاح">${banIcon.replace('mr-1', '')}</div>` : ''}
        </div>`;
      };
    }

    // Handle personnel-multi-select field
    if (field.type === 'personnel-multi-select') {
      column.render = (data: any, _type: any, _row: any) => {
        if (Array.isArray(data) && data.length > 0) {
          const jsonData = encodeURIComponent(JSON.stringify(data));
          return `<button type="button" class="view-participants-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition-colors shadow-sm" data-participants="${jsonData}" title="عرض ${data.length} أفراد">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            <span class="font-bold text-xs pt-0.5">${data.length}</span>
          </button>`;
        }
        return '-';
      };
    }

    if (field.type === 'attachment') {
      column.render = (_data: any, _type: any, row: any) => {
        const attachment = normalizeAttachmentValue(row[field.key]);
        if (!attachment?.path || !row.id) {
          return '<span class="text-slate-300">–</span>';
        }

        const fileName = escapeHtml(attachment.original_name || 'عرض المرفق');
        const attachmentUrl = `/api/ledgers/${encodeURIComponent(String(ledger.id))}/entries/${encodeURIComponent(String(row.id))}/attachments/${encodeURIComponent(field.key)}`;

        return `
          <a
            href="${attachmentUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition-colors shadow-sm"
            title="${fileName}"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M13.234 20.252 21 12.3"/><path d="m16 6-8.414 8.414a2 2 0 0 0 2.828 2.828L19 8.656a4 4 0 0 0-5.656-5.656L4.93 11.414a6 6 0 1 0 8.485 8.485L20 13"/>
            </svg>
            <span class="max-w-[160px] truncate text-xs font-bold">${fileName}</span>
          </a>
        `;
      };
    }

    // Handle number field to plain integer/float without extra zeros
    if (field.type === 'number') {
      column.className = 'text-center align-middle whitespace-nowrap dir-ltr'; // Force LTR for numbers if needed, or just center
      column.render = (data: any, _type: any, _row: any) => {
        if (data === null || data === undefined || data === '') return '-';
        const num = parseFloat(String(data));
        return isNaN(num) ? data : String(num);
      };
    }

    // Handle boolean field
    if (field.type === 'boolean') {
      column.className = 'text-center align-middle whitespace-nowrap';
      column.render = (data: any, _type: any, _row: any) => {
        if (data === true || data === 1 || data === '1' || data === 'true') {
          return '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">نعم</span>';
        }
        return '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400">لا</span>';
      };
    }


    if (field.type === 'date') {
      column.className = 'text-center align-middle whitespace-nowrap font-bold';
      column.render = (data: any, type: any, row: any) => {
        let displayData = data;
        if (field.key === 'decisionDate' && !data && ledger && [
          'internal-delegation-ledger',
          'external-delegation-ledger',
          'foreign-ministry-secondment-ledger'
        ].includes(ledger.id)) {
          displayData = row.delegationFrom || row.secondmentStartDate;
        }

        if (!displayData) return '-';
        let colorClass = '';
        if ((ledger.id === 'medical-decisions-ledger' && field.key === 'renewalDate') ||
            (['weapons-ban-medical-ledger', 'weapons-ban-criminal-ledger', 'weapons-ban-political-ledger'].includes(ledger.id) && field.key === 'liftDate')) {
          const date = new Date(displayData);
          if (!isNaN(date.getTime())) {
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            const target = new Date(date);
            target.setHours(0, 0, 0, 0);
            const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            if (diffDays <= 5) {
              colorClass = 'text-red-600 font-extrabold';
            }
          }
        }
        return colorClass ? `<span class="${colorClass}">${formatDateArabic(displayData)}</span>` : formatDateArabic(displayData);
      };
    }

    if (field.type === 'datetime') {
      column.className = 'text-center align-middle whitespace-nowrap font-bold';
      column.render = (data: any) => formatDateTimeArabic(data);
    }

    // Handle fields of type "icon" or containing "reason" as interactive icons
    if (field.type === 'icon' || field.key.toLowerCase().includes('reason')) {
      column.render = (data: any) => {
        if (!data) return '-';
        
        // Define colors based on field key for variety
        let color = 'slate';
        if (field.key === 'violationType') color = 'amber';
        if (field.key === 'penalty') color = 'rose';
        if (field.key === 'executionClause') color = 'blue';
        if (field.key.includes('Reason')) color = 'indigo';

        return `
          <button 
            type="button"
            class="view-reason-btn inline-flex items-center justify-center w-8 h-8 rounded-full bg-${color}-100 hover:bg-${color}-200 text-${color}-600 dark:bg-${color}-900/30 dark:hover:bg-${color}-900/50 dark:text-${color}-400 transition-colors shadow-sm"
            data-reason="${encodeURIComponent(data)}"
            title="${field.label}: ${data}"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text">
              <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
            </svg>
          </button>
        `;
      };
    }

    // Handle serialNumber to be auto-increment
    if (field.key === 'serialNumber') {
      column.render = (_data: any, _type: any, _row: any, meta: any) => {
        return toArabicNumerals(meta.row + meta.settings._iDisplayStart + 1);
      };
    }

    // Always display fields ending with 'Number' in Arabic numerals (policeNumber, majorNumber, minorNumber, etc.)
    // Except for serialNumber which has its own renderer for row indexing
    if (field.key.endsWith('Number') && field.key !== 'serialNumber') {
      column.render = (data: any) => {
        if (!data) return '-';
        return toArabicNumerals(data);
      };
    }


    return column;
  });

  // Always add Notes column at the end
  columns.push({
    title: 'ملاحظات',
    data: 'notes',
    className: 'text-center align-middle',
    orderable: true,
    searchable: true,
    render: (data: any) => {
      if (!data) return '-';

      // Return a button with an icon and the notes encoded in a data attribute
      return `
        <button 
          class="view-notes-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm"
          data-notes="${encodeURIComponent(data)}"
          title="عرض الملاحظات"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text">
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
          </svg>
        </button>
      `;
    },
  });

  // List of ledgers that need duration column
  const leaveLedgers = [
    'special-leave-ledger',
    'annual-leave-ledger',
    'emergency-leave-ledger',
    'sick-leave-ledger'
  ];

  // Add virtual "Duration" column for the Absent Personnel Ledger
  if (ledger.id === 'absent-personnel-ledger') {
    const targetIndex = columns.findIndex(col => col.data === 'workUnit');
    if (targetIndex !== -1) {
      columns.splice(targetIndex + 1, 0, {
        title: 'المدة (يوم)',
        data: null,
        className: 'text-center align-middle font-bold text-blue-600',
        render: (_data: any, _type: any, row: any) => {
          if (row.absenceDate && row.returnDate) {
            const start = new Date(row.absenceDate);
            const end = new Date(row.returnDate);
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
              const diffTime = end.getTime() - start.getTime();
              const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
              return toArabicNumerals(diffDays >= 0 ? diffDays : 0);
            }
          }
          return '-';
        }
      });
    }
  }

  // Add virtual "Expiry Date" column for Secret Observation Ledger
  if (ledger.id === 'secret-observation-ledger') {
    const targetIndex = columns.findIndex(col => col.data === 'desertionDate');
    if (targetIndex !== -1) {
      columns.splice(targetIndex + 1, 0, {
        title: 'تاريخ انتهاء اخر قرار',
        data: null,
        className: 'text-center align-middle font-bold',
        render: (_data: any, _type: any, row: any) => {
          if (row.desertionDate) {
            const date = new Date(row.desertionDate);
            if (!isNaN(date.getTime())) {
              const expiryDate = new Date(date);
              expiryDate.setDate(expiryDate.getDate() + 90);
              
              const now = new Date();
              now.setHours(0, 0, 0, 0);
              const target = new Date(expiryDate);
              target.setHours(0, 0, 0, 0);
              const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              
              const colorClass = diffDays <= 5 ? 'text-red-600 font-extrabold' : '';
              const formattedDate = formatDateArabic(expiryDate.toISOString().split('T')[0]);
              
              return colorClass ? `<span class="${colorClass}">${formattedDate}</span>` : formattedDate;
            }
          }
          return '-';
        }
      });
    }
  }

  // Add virtual "Duration" column for leave ledgers
  if (leaveLedgers.includes(ledger.id)) {
    const targetIndex = columns.findIndex(col => col.data === 'toDate');
    if (targetIndex !== -1) {
      columns.splice(targetIndex + 1, 0, {
        title: 'المدة (يوم)',
        data: null,
        className: 'text-center align-middle font-bold text-blue-600',
        render: (_data: any, _type: any, row: any) => {
          if (row.fromDate && row.toDate) {
            const start = new Date(row.fromDate);
            const end = new Date(row.toDate);
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
              const diffTime = end.getTime() - start.getTime();
              const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
              return toArabicNumerals(diffDays >= 0 ? diffDays : 0);
            }
          }
          return '-';
        }
      });
    }
  }



  // Aggregated view for incentive-bonuses-ledger
  if (ledger.id === 'incentive-bonuses-ledger') {
    // Hide original bonusGrantDate as it's now aggregated
    columns = columns.filter(col => col.data !== 'bonusGrantDate');

    const fullNameIndex = columns.findIndex(col => col.data === 'fullName');
    const workUnitIndex = columns.findIndex(col => col.data === 'workUnit');
    if (fullNameIndex !== -1 && workUnitIndex !== -1) {
      const [workUnitCol] = columns.splice(workUnitIndex, 1);
      const newFullNameIndex = columns.findIndex(col => col.data === 'fullName');
      columns.splice(newFullNameIndex + 1, 0, workUnitCol);
    }

    // Add virtual history column before notes
    const notesIdx = columns.findIndex(col => col.data === 'notes');
    const insertIdx = notesIdx !== -1 ? notesIdx : (columns.length > 0 ? columns.length - 1 : 0);

    columns.splice(insertIdx, 0, {
      title: 'السجل',
      data: 'bonus_history',
      className: 'text-center align-middle font-bold text-blue-600',
      render: (data: any, _type: any, row: any) => {
        if (!data) return '-';
        const count = row.bonus_count || 1;
        const historyText = data.split(' - ').map((y: string) => toArabicNumerals(y)).join(' | ');

        return `
          <button 
            type="button" 
            class="view-bonus-history-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold text-sm transition-all cursor-pointer border border-blue-200 hover:border-blue-300 shadow-sm"
            data-history="${encodeURIComponent(historyText)}"
            data-person-id="${row.person_id || ''}"
            data-entry-id="${row.id}"
            data-person-name="${encodeURIComponent(row.person_name || row.fullName || '')}"
            title="سجل السنوات: ${historyText}"
          >
            ${toArabicNumerals(count)} مرات
          </button>
        `;
      }
    });
  }

  // Move workUnit (جهة العمل) right after fullName (الاسم) in promotions-ledger
  if (ledger.id === 'promotions-ledger') {
    const fullNameIndex = columns.findIndex(col => col.data === 'fullName');
    const workUnitIndex = columns.findIndex(col => col.data === 'workUnit');
    if (fullNameIndex !== -1 && workUnitIndex !== -1) {
      const [workUnitCol] = columns.splice(workUnitIndex, 1);
      const newFullNameIndex = columns.findIndex(col => col.data === 'fullName');
      columns.splice(newFullNameIndex + 1, 0, workUnitCol);
    }
  }

  if (includeActions) {
    columns.push({
      title: 'إجراءات',
      data: null,
      className: 'text-center align-middle',
      orderable: false,
      searchable: false,
      render: (_data: any, _type: any, row: any, meta: any) => {
        return `
          <div class="flex items-center justify-center gap-1">
            <button class="ledger-edit-btn p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors shadow-sm" data-index="${meta.row}" title="تعديل">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-edit"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>
            </button>
            <button class="ledger-delete-btn p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors shadow-sm" data-index="${meta.row}" title="حذف">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          </div>
        `;
      }
    });
  }

  return columns;
};

/**
 * Generates CSV data from entries and fields
 */
export const generateCsvData = (
  entries: LedgerEntry[],
  fields: LedgerField[],
  ledgerId?: string
): Array<Record<string, unknown>> => {
  const sortedFields = sortFieldsByOrder(fields);

  return entries.map((entry) => {
    const row: Record<string, unknown> = {};
    sortedFields.forEach((field: LedgerField) => {
      if (field.type === 'attachment') {
        row[field.label] = normalizeAttachmentValue(entry[field.key])?.original_name || '';
        return;
      }

      let val = entry[field.key] || '';
      if (field.key === 'decisionDate' && !val && ledgerId && [
        'internal-delegation-ledger',
        'external-delegation-ledger',
        'foreign-ministry-secondment-ledger'
      ].includes(ledgerId)) {
        val = entry.delegationFrom || entry.secondmentStartDate || '';
      }

      row[field.label] = val;
    });

    // List of ledgers that need duration column
    const leaveLedgers = [
      'special-leave-ledger',
      'annual-leave-ledger',
      'emergency-leave-ledger',
      'sick-leave-ledger'
    ];

    // Add virtual "Duration" for export if applicable
    if (ledgerId === 'absent-personnel-ledger') {
      let duration = '-';
      if (entry.absenceDate && entry.returnDate) {
        const start = new Date(entry.absenceDate);
        const end = new Date(entry.returnDate);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          const diffTime = end.getTime() - start.getTime();
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          duration = toArabicNumerals(diffDays >= 0 ? diffDays : 0);
        }
      }
      row['المدة (يوم)'] = duration;
    }

    if (ledgerId === 'secret-observation-ledger') {
      let expiry = '-';
      if (entry.desertionDate) {
        const date = new Date(entry.desertionDate as string);
        if (!isNaN(date.getTime())) {
          const expiryDate = new Date(date);
          expiryDate.setDate(expiryDate.getDate() + 90);
          expiry = formatDateArabic(expiryDate.toISOString().split('T')[0]);
        }
      }
      row['تاريخ انتهاء اخر قرار'] = expiry;
    }

    // Add virtual "Duration" for leave ledgers export
    if (ledgerId && leaveLedgers.includes(ledgerId)) {
      let duration = '-';
      if (entry.fromDate && entry.toDate) {
        const start = new Date(entry.fromDate);
        const end = new Date(entry.toDate);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          const diffTime = end.getTime() - start.getTime();
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
          duration = toArabicNumerals(diffDays >= 0 ? diffDays : 0);
        }
      }
      row['المدة (يوم)'] = duration;
    }

    return row;
  });
};

/**
 * Generates CSV string from entries and fields
 */
export const generateCsvString = (
  entries: LedgerEntry[],
  fields: LedgerField[],
  ledgerId?: string
): string => {
  const sortedFields = sortFieldsByOrder(fields);
  const csvData = generateCsvData(entries, fields, ledgerId);

  const headerLabels = sortedFields.map(f => f.label);
  // List of ledgers that need duration column
  const leaveLedgers = [
    'special-leave-ledger',
    'annual-leave-ledger',
    'emergency-leave-ledger',
    'sick-leave-ledger'
  ];

  if (ledgerId === 'absent-personnel-ledger') {
    const targetLabelIndex = sortedFields.findIndex(f => f.key === 'workUnit');
    if (targetLabelIndex !== -1) {
      headerLabels.splice(targetLabelIndex + 1, 0, 'المدة (يوم)');
    } else {
      headerLabels.push('المدة (يوم)');
    }
  }

  if (ledgerId === 'secret-observation-ledger') {
    const targetLabelIndex = sortedFields.findIndex(f => f.key === 'desertionDate');
    if (targetLabelIndex !== -1) {
      headerLabels.splice(targetLabelIndex + 1, 0, 'تاريخ انتهاء اخر قرار');
    } else {
      headerLabels.push('تاريخ انتهاء اخر قرار');
    }
  }

  if (ledgerId && leaveLedgers.includes(ledgerId)) {
    const targetLabelIndex = sortedFields.findIndex(f => f.key === 'toDate');
    if (targetLabelIndex !== -1) {
      headerLabels.splice(targetLabelIndex + 1, 0, 'المدة (يوم)');
    } else {
      headerLabels.push('المدة (يوم)');
    }
  }

  const csv = [
    headerLabels.join(','),
    ...csvData.map(row => headerLabels.map(label => row[label] || '').join(','))
  ].join('\n');

  return csv;
};

/**
 * Exports CSV file
 */
export const exportCsvFile = (
  csvContent: string,
  filename: string
): void => {
  // Add UTF-8 BOM for proper Arabic text display in Excel
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

/**
 * Gets sorted fields from a ledger
 */
export const getSortedFields = (ledger: LedgerDefinition | null): LedgerField[] => {
  if (!ledger || !ledger.fields) return [];
  return sortFieldsByOrder(ledger.fields);
};
