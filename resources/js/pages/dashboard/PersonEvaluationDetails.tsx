import React, { useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Button } from '@/components/ui/button';
import { ArrowRight, Printer } from 'lucide-react';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';

interface Person {
  id: number;
  name: string;
  police_number: string;
  birth_date?: string;
  hire_date?: string;
  detailed_address?: string;
  rank?: {
    id: number;
    title: string;
  };
  department?: {
    id: number;
    name: string;
  };
  sub_department?: {
    id: number;
    name: string;
  };
  governorate?: {
    id: number;
    governate_name: string;
  };
}

interface PageProps {
  person: Person;
  ledgerData: Record<string, any[]>;
  serviceDuration: {
    years: number;
    months: number;
    days: number;
  };
}

export default function PersonEvaluationDetails({ person, ledgerData = {}, serviceDuration }: PageProps) {

  // 1. Previous Evaluations data (Latest 9 years before current year)
  const evaluationsList = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 9 }, (_, index) => currentYear - 9 + index);
    const reports = ledgerData['secret-reports-ledger'] || [];
    return years.map(y => {
      const entry = reports.find(r => String(r.year) === String(y));
      let scoreVal = entry ? entry.score : '-';
      if (scoreVal !== '-' && scoreVal !== null && scoreVal !== undefined) {
        const parsed = parseFloat(scoreVal);
        scoreVal = isNaN(parsed) ? scoreVal : Math.round(parsed).toString();
      }
      return {
        year: y,
        score: scoreVal,
        evaluation: entry ? entry.evaluation : '-',
      };
    });
  }, [ledgerData]);

  // 1.5. Annual Secret Reports in Numbers (Latest 5 years)
  const last5YearsEvaluations = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, index) => currentYear - 5 + index); // [2021, 2022, 2023, 2024, 2025]
    const reports = ledgerData['secret-reports-ledger'] || [];
    return years.map(y => {
      const entry = reports.find(r => String(r.year) === String(y));
      let scoreVal = entry ? entry.score : '-';
      if (scoreVal !== '-' && scoreVal !== null && scoreVal !== undefined) {
        const parsed = parseFloat(scoreVal);
        scoreVal = isNaN(parsed) ? scoreVal : Math.round(parsed).toString();
      }
      return {
        year: y,
        score: scoreVal,
      };
    });
  }, [ledgerData]);

  // 2. Numerical counts of secret reports throughout service
  const evaluationStats = useMemo(() => {
    const reports = ledgerData['secret-reports-ledger'] || [];
    const stats = { excellent: 0, good: 0, average: 0, belowAverage: 0, weak: 0 };
    reports.forEach(r => {
      const evalStr = r.evaluation || '';
      if (evalStr.includes('ممتاز')) stats.excellent++;
      else if (evalStr.includes('جيد جداً') || evalStr.includes('جيد')) stats.good++;
      else if (evalStr.includes('متوسط')) stats.average++;
      else if (evalStr.includes('دون المتوسط')) stats.belowAverage++;
      else if (evalStr.includes('ضعيف')) stats.weak++;
    });
    return stats;
  }, [ledgerData]);

  // 3. Service Terminations — mapped from all 6 termination ledgers (including archived/returned)
  const terminations = useMemo(() => {
    const list: any[] = [];

    // Per-ledger field mapping
    const ledgerConfigs: Record<string, { label: string; dateKey: string; decisionKey?: string; reasonKey?: string }> = {
      'service-termination-ledger': {
        label: 'نقل لوظيفة مدنية / عدم لياقة طبية',
        dateKey: 'terminationDate',
        decisionKey: 'terminationDecisionNumber',
        reasonKey: 'terminationReason',
      },
      'service-termination-retirement-ledger': {
        label: 'بلوغ السن القانوني / أسباب أخرى',
        dateKey: 'serviceTerminationDate',
        decisionKey: 'decisionNumber',
        reasonKey: 'terminationReason',
      },
      'service-termination-death-ledger': {
        label: 'وفاة / وفاة إصابية / استشهاد',
        dateKey: 'serviceTerminationDate',
        decisionKey: 'decisionNumber',
        reasonKey: 'terminationReason',
      },
      'service-termination-resignation-ledger': {
        label: 'استقالة',
        dateKey: 'resignationResponseDate',
        decisionKey: 'papersToMinistryNumber',
        reasonKey: undefined, // no specific reason field
      },
      'service-termination-evaluation-ledger': {
        label: 'إنهاء للتقييم',
        dateKey: 'terminationDecisionDate',
        decisionKey: 'terminationDecisionNumber',
        reasonKey: undefined,
      },
      'service-termination-absence-ledger': {
        label: 'انقطاع عن العمل',
        dateKey: 'terminationDecisionDate',
        decisionKey: 'terminationDecisionNumber',
        reasonKey: undefined,
      },
    };

    Object.entries(ledgerConfigs).forEach(([ledgerId, config]) => {
      const entries = ledgerData[ledgerId] || [];
      entries.forEach((e: any) => {
        list.push({
          date: e[config.dateKey] || e.created_at,
          decisionNumber: config.decisionKey ? (e[config.decisionKey] ?? '-') : '-',
          reason: config.reasonKey ? (e[config.reasonKey] ?? config.label) : config.label,
          returnDate: e.returnDate || null,
          returnDecision: e.reappointmentApprovalNumber || e.returnDecisionNumber || null,
          notes: e.notes || null,
          isArchived: e.is_archived ?? false, // true = returned to service
        });
      });
    });

    // Sort: active terminations first, then by date descending
    return list.sort((a, b) => {
      if (a.isArchived !== b.isArchived) return a.isArchived ? 1 : -1;
      return new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime();
    });
  }, [ledgerData]);

  // 4. Transfers (External)
  const transfers = useMemo(() => {
    const list: any[] = [];
    const external = ledgerData['external-departments-transfers-ledger'] || [];

    external.forEach((e: any) => {
      list.push({
        date: e.transferDate || e.executionDate || e.created_at,
        from: e.fromUnit || e.workUnit || '-',
        to: e.toUnit || '-',
        decisionNumber: e.decisionNumber || null,
        returnDate: e.returnDate || null,
        isArchived: e.is_archived ?? false,
      });
    });

    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [ledgerData]);

  // 5. Violations & Disciplinary Actions (Latest 5 years)
  const violationsStats = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, index) => currentYear - 5 + index);
    const minor = ledgerData['minor-penalties-ledger'] || [];
    const major = ledgerData['major-penalties-ledger'] || [];

    return years.map(y => {
      const minorCount = minor.filter(e => {
        const dateStr = e.penaltyDate || e.created_at;
        return dateStr && new Date(dateStr).getFullYear() === y;
      }).length;

      const majorCount = major.filter(e => {
        const dateStr = e.date || e.created_at;
        return dateStr && new Date(dateStr).getFullYear() === y;
      }).length;

      return {
        year: y,
        disciplinary: minorCount,
        behavioral: majorCount,
        total: minorCount + majorCount,
      };
    });
  }, [ledgerData]);

  // 6. Suspensions
  const suspensions = useMemo(() => {
    return ledgerData['suspended-personnel-ledger'] || [];
  }, [ledgerData]);

  // 7. Disciplinary Boards
  const disciplinaryBoards = useMemo(() => {
    return ledgerData['disciplinary-cases-register-ledger'] || [];
  }, [ledgerData]);

  // 8. Criminal & Military Charges
  const criminalCharges = useMemo(() => {
    const list = ledgerData['judicial-follow-up-ledger'] || [];
    return list.filter(e => !String(e.chargesDescription).includes('عسكري'));
  }, [ledgerData]);

  const militaryCharges = useMemo(() => {
    const list = ledgerData['judicial-follow-up-ledger'] || [];
    return list.filter(e => String(e.chargesDescription).includes('عسكري'));
  }, [ledgerData]);

  // 9. External Delegations (الندب الخارجي)
  const secondments = useMemo(() => {
    const list: any[] = [];
    const external = ledgerData['external-delegation-ledger'] || [];

    external.forEach(e => {
      list.push({
        date: e.delegationFrom || e.created_at,
        from: e.workUnit || '-',
        to: e.delegatedUnit || e.toUnit || '-',
        decision: e.decisionNumber || '-',
      });
    });

    return list;
  }, [ledgerData]);

  // 10. Health Status & Sick Leaves
  const sickLeaves = useMemo(() => {
    return ledgerData['sick-leave-ledger'] || [];
  }, [ledgerData]);

  // 11. Secret Observation
  const secretObservations = useMemo(() => {
    return ledgerData['secret-observation-ledger'] || [];
  }, [ledgerData]);

  // 11.5. Unpaid Leaves
  const unpaidLeaves = useMemo(() => {
    return ledgerData['unpaid-leave-ledger'] || [];
  }, [ledgerData]);

  // 11.55. Reserve Transfers
  const reserveTransfers = useMemo(() => {
    return ledgerData['reserve-transfer-ledger'] || [];
  }, [ledgerData]);

  // 11.6. Weapons Bans
  const weaponsBans = useMemo(() => {
    const list: any[] = [];
    const medical = ledgerData['weapons-ban-medical-ledger'] || [];
    const political = ledgerData['weapons-ban-political-ledger'] || [];
    const criminal = ledgerData['weapons-ban-criminal-ledger'] || [];

    medical.forEach(e => {
      list.push({
        type: 'طبي',
        date: e.banDate || e.created_at,
        reason: e.banReason || '-',
        liftDate: e.liftDate || null,
      });
    });

    political.forEach(e => {
      list.push({
        type: 'سياسي',
        date: e.banDate || e.created_at,
        reason: e.banReason || '-',
        liftDate: e.liftDate || null,
      });
    });

    criminal.forEach(e => {
      list.push({
        type: 'جنائي',
        date: e.banDate || e.created_at,
        reason: e.banReason || '-',
        liftDate: e.liftDate || null,
      });
    });

    return list;
  }, [ledgerData]);

  const isCurrentlyBannedFromWeapons = useMemo(() => {
    return weaponsBans.some(b => !b.liftDate || b.liftDate === '-');
  }, [weaponsBans]);

  const handlePrint = () => {
    const printContent = document.querySelector('.print-container')?.innerHTML;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html dir="rtl">
      <head>
        <title>نموذج تقييم الأداء - ${person.name}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 15mm 15mm 15mm 15mm !important;
          }
          @media print {
            .no-print { display: none !important; }
          }
          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 10px;
            direction: rtl;
            background-color: #fff;
            color: #000;
          }
          .print-page {
            page-break-after: always;
            box-sizing: border-box;
            background-color: #fff !important;
          }
          .print-page:last-child {
            page-break-after: avoid;
          }
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            border: 2px solid #000 !important;
            font-size: 14px !important;
            margin-bottom: 24px !important;
            color: #000 !important;
            background-color: #fff !important;
          }
          th, td {
            color: #000 !important;
            border: 1px solid #000 !important;
            padding: 8px 6px !important;
            font-size: 13px !important;
            vertical-align: middle !important;
            text-align: center !important;
          }
          th {
            background-color: #eeeeee !important;
            font-weight: bold !important;
            font-size: 14px !important;
          }
          h3 {
            font-size: 14px !important;
            font-weight: bold !important;
            background-color: #eeeeee !important;
            border: 1px solid #000 !important;
            padding: 6px 12px !important;
            margin-bottom: 0 !important;
            color: #000 !important;
            border-bottom: none !important;
            text-align: right !important;
          }
          h2 {
            text-align: center !important;
            margin-bottom: 20px !important;
            font-size: 18px !important;
            font-weight: 900 !important;
            border-bottom: 2px solid #000 !important;
            padding-bottom: 12px !important;
          }
          .text-center { text-align: center !important; }
          .text-right { text-align: right !important; }
          .font-bold { font-weight: bold !important; }
          .font-black { font-weight: 900 !important; }
          .w-1/5 { width: 20% !important; }
          .bg-slate-50 { background-color: #f8fafc !important; }
          .bg-slate-100 { background-color: #f1f5f9 !important; }
          .text-[9px] { font-size: 9px !important; }
          .text-[10px] { font-size: 10px !important; }
          .text-slate-500 { color: #64748b !important; }
          .mt-0.5 { margin-top: 2px !important; }
          .mb-6 { margin-bottom: 24px !important; }
          .pb-3 { padding-bottom: 12px !important; }
          .border-b-2 { border-bottom: 2px solid #000 !important; }
          .border-black { border-color: #000 !important; }
          .border-slate-300 { border-color: #cbd5e1 !important; }
          .flex { display: flex !important; }
          .justify-between { justify-content: space-between !important; }
          .items-center { align-items: center !important; }
          .text-xs { font-size: 12px !important; }
          .mb-12 { margin-bottom: 48px !important; }
          .w-full { width: 100% !important; }
          .no-print-btn {
            position: fixed;
            top: 20px;
            left: 20px;
            padding: 10px 20px;
            background: #ef4444;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: bold;
            z-index: 9999;
          }
        </style>
      </head>
      <body>
        <button class="no-print no-print-btn" onclick="window.close()">إغلاق النافذة</button>
        ${printContent}
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    window.setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  return (
    <DashboardLayout>
      <Head title={`تفاصيل تقييم - ${person.name}`} />
      <div dir="rtl" className="w-full text-right">

        {/* CSS overrides for print and layout */}
        <style dangerouslySetInnerHTML={{
          __html: `
          /* General styles for print-container on screen */
          .print-container table {
            width: 100% !important;
            border-collapse: collapse !important;
            border: 2px solid #000 !important;
            font-size: 14px !important;
            margin-bottom: 24px !important;
            color: #000 !important;
            background-color: #fff !important;
          }
          .print-container th, 
          .print-container td {
            color: #000 !important;
            border: 1px solid #000 !important;
            padding: 8px 6px !important;
            font-size: 13px !important;
            vertical-align: middle !important;
            text-align: center !important;
          }
          .print-container th {
            background-color: #eeeeee !important;
            font-weight: bold !important;
            font-size: 14px !important;
            text-align: center !important;
          }
          .print-container h3 {
            font-size: 14px !important;
            font-weight: bold !important;
            background-color: #eeeeee !important;
            border: 1px solid #000 !important;
            padding: 6px 12px !important;
            margin-bottom: 0 !important;
            color: #000 !important;
            border-bottom: none !important;
          }
          @media print {
            @page {
              size: A4;
              margin: 0 !important;
            }
            body * {
              visibility: hidden !important;
            }
            .print-container,
            .print-container * {
              visibility: visible !important;
            }
            .print-container {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              box-shadow: none !important;
              border: none !important;
              background-color: #fff !important;
            }
            .print-page {
              page-break-after: always;
              padding: 20mm 15mm !important;
              border: none !important;
              box-shadow: none !important;
              background-color: #fff !important;
            }
          }
        `}} />

        {/* Main navigation header (Hidden during print) */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4 no-print">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => router.visit('/dashboard/evaluation')}
              className="h-10 w-10 rounded-xl border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer"
            >
              <ArrowRight className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </Button>
            <div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                نموذج تقييم الأداء الأمني والوظيفي لعام {toArabicNumerals(new Date().getFullYear())}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
                عرض تفصيلي لملف الفرد والتقارير السرية والجزاءات الموثقة بالدفاتر
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handlePrint}
              className="h-10 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-md shadow-emerald-500/10 flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة النموذج</span>
            </Button>
          </div>
        </div>

        <div className="bg-white text-black p-8 border border-slate-200 shadow-xl rounded-2xl max-w-5xl mx-auto print-container" dir="rtl">

          {/* ================= PAGE 1 ================= */}
          <div className="print-page border-b-2 border-slate-300 pb-8 mb-8">


            <h2 className="text-center font-black text-lg border-b-2 border-black pb-3 mb-6">
              نموذج تقييم الأداء الأمني والوظيفي لأفراد هيئة الشرطة لعام {toArabicNumerals(new Date().getFullYear())}
            </h2>

            {/* Table 1: Job Status */}
            <h3 className="font-bold text-sm bg-slate-100 border border-black p-1 px-3 mb-0 text-right">بيان حالة وظيفية</h3>
            <table className="w-full text-center border-collapse mb-6">
              <thead>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black" style={{ width: '12%' }}>الدرجة</th>
                  <th className="border border-black" style={{ width: '30%' }}>الاسم رباعياً</th>
                  <th className="border border-black" style={{ width: '15%' }}>رقم الشرطة</th>
                  <th className="border border-black" style={{ width: '28%' }}>محل الإقامة</th>
                  <th className="border border-black" style={{ width: '15%' }}>تاريخ الميلاد</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-black border border-black">{person.rank?.title || '-'}</td>
                  <td className="font-black border border-black">{person.name}</td>
                  <td className="font-bold border border-black">{toArabicNumerals(person.police_number)}</td>
                  <td className="border border-black">{toArabicNumerals(person.governorate?.governate_name || person.detailed_address || '-')}</td>
                  <td className="border border-black">{person.birth_date ? formatDateArabic(person.birth_date) : '-'}</td>
                </tr>
              </tbody>
            </table>

            {/* Combined Table 2 & 3: Service Duration & Previous Evaluations (Swapped) */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                {/* Row 1 */}
                <tr className="bg-slate-100 font-bold">
                  {/* Right: Hire Date Header (spans 1 column) */}
                  <th className="border border-black" colSpan={1}>تاريخ التعيين</th>

                  {/* Middle: Hire Date Value (spans 3 columns) */}
                  <th className="border border-black font-black" colSpan={3}>
                    {person.hire_date ? formatDateArabic(person.hire_date) : '-'}
                  </th>

                  {/* Left: Previous Evaluations Header (spans 9 columns) */}
                  <th className="border border-black" colSpan={9}>سابقة التقييم</th>
                </tr>

                {/* Row 2 */}
                <tr className="bg-slate-50 font-bold">
                  {/* Right: Duration header label */}
                  <th className="border border-black" rowSpan={2} style={{ width: '13%' }}>
                    مدة الخدمة في
                    <br />
                    {toArabicNumerals(new Date().getFullYear())}/٦/٣٠
                  </th>

                  {/* Middle: Duration columns */}
                  <th className="border border-black" style={{ width: '8%' }}>سنة</th>
                  <th className="border border-black" style={{ width: '8%' }}>شهر</th>
                  <th className="border border-black" style={{ width: '8%' }}>يوم</th>

                  {/* Left: 9 years */}
                  {evaluationsList.map((item, idx) => (
                    <th key={idx} className="border border-black font-bold" style={{ width: '7%' }}>
                      {toArabicNumerals(item.year)}
                    </th>
                  ))}
                </tr>

                {/* Row 3 */}
                <tr>
                  {/* Middle: Duration values */}
                  <td className="font-bold border border-black">{toArabicNumerals(serviceDuration.years)}</td>
                  <td className="font-bold border border-black">{toArabicNumerals(serviceDuration.months)}</td>
                  <td className="font-bold border border-black">{toArabicNumerals(serviceDuration.days)}</td>

                  {/* Left: 9 evaluation scores */}
                  {evaluationsList.map((item, idx) => (
                    <td key={idx} className="border border-black font-black">
                      {item.score !== '-' ? toArabicNumerals(item.score) : '-'}
                      {item.evaluation !== '-' && (
                        <div className="text-[9px] font-bold text-slate-500 mt-0.5">{item.evaluation}</div>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>

            {/* Table 4: Service Terminations */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={7}>سابقة إنهاء خدمته</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black w-12">م</th>
                  <th className="border border-black">تاريخ الإنهاء</th>
                  <th className="border border-black">رقم القرار</th>
                  <th className="border border-black">سبب الإنهاء</th>
                  <th className="border border-black">تاريخ العودة</th>
                  <th className="border border-black">ملاحظات</th>
                </tr>
                {terminations.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={7}>لا يوجد سجلات إنهاء خدمة سابقة.</td>
                  </tr>
                ) : (
                  terminations.map((item: any, idx: number) => (
                    <tr key={idx} style={{ background: item.isArchived ? '#f0fdf4' : '#fff5f5' }}>
                      <td className="border border-black font-bold">{toArabicNumerals(idx + 1)}</td>
                      <td className="border border-black">{item.date ? formatDateArabic(item.date) : '-'}</td>
                      <td className="border border-black">{item.decisionNumber && item.decisionNumber !== '-' ? toArabicNumerals(item.decisionNumber) : '-'}</td>
                      <td className="border border-black text-right px-2">{item.reason || '-'}</td>
                      <td className="border border-black">{item.returnDate ? formatDateArabic(item.returnDate) : '-'}</td>
                      <td className="border border-black text-right px-2">
                        {item.notes ? <span className="block text-xs text-gray-600 mt-0.5">{item.notes}</span> : null}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Table 5: Transfers */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={6}>التنقلات</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black">تاريخ النقل</th>
                  <th className="border border-black">من</th>
                  <th className="border border-black">إلى</th>
                  <th className="border border-black">رقم القرار</th>
                  <th className="border border-black">تاريخ العودة</th>
                </tr>
                {transfers.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={6}>لا توجد تنقلات خارجية مسجلة للفرد.</td>
                  </tr>
                ) : (
                  transfers.slice(0, 5).map((item: any, idx: number) => (
                    <tr key={idx} style={{ background: item.isArchived ? '#f0fdf4' : '#fff5f5' }}>
                      <td className="border border-black">{item.date ? formatDateArabic(item.date) : '-'}</td>
                      <td className="border border-black font-bold">{item.from}</td>
                      <td className="border border-black font-bold">{item.to}</td>
                      <td className="border border-black">{item.decisionNumber ? toArabicNumerals(item.decisionNumber) : '-'}</td>
                      <td className="border border-black">{item.returnDate ? formatDateArabic(item.returnDate) : '-'}</td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Table 6: Numerical Evaluation count */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={5}>بيان عددي بالتقارير السرية طوال مدة الخدمة</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black font-bold">ممتاز</th>
                  <th className="border border-black font-bold">جيد</th>
                  <th className="border border-black font-bold">متوسط</th>
                  <th className="border border-black font-bold">دون المتوسط</th>
                  <th className="border border-black font-bold">ضعيف</th>
                </tr>
                <tr>
                  <td className="border border-black font-black">{toArabicNumerals(evaluationStats.excellent)}</td>
                  <td className="border border-black font-black">{toArabicNumerals(evaluationStats.good)}</td>
                  <td className="border border-black font-black">{toArabicNumerals(evaluationStats.average)}</td>
                  <td className="border border-black font-black">{toArabicNumerals(evaluationStats.belowAverage)}</td>
                  <td className="border border-black font-black">{toArabicNumerals(evaluationStats.weak)}</td>
                </tr>
              </tbody>
            </table>

            {/* Table 6.5: Annual Secret Reports in Numbers for Years */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={5}>التقارير السرية السنوية بالأرقام عن أعوام</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  {last5YearsEvaluations.map((item, idx) => (
                    <th key={idx} className="border border-black font-bold" style={{ width: '20%' }}>
                      {toArabicNumerals(item.year)}
                    </th>
                  ))}
                </tr>
                <tr>
                  {last5YearsEvaluations.map((item, idx) => (
                    <td key={idx} className="border border-black font-black">
                      {item.score !== '-' ? toArabicNumerals(item.score) : '-'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>

            {/* Table 6.7: Unpaid Leaves */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black font-bold" style={{ width: '40%' }}>الإجازات بدون مرتب</th>
                  <th className="border border-black font-bold" style={{ width: '30%' }}>تاريخ الإجازة</th>
                  <th className="border border-black font-bold" style={{ width: '30%' }}>تاريخ العودة</th>
                </tr>
                {unpaidLeaves.length === 0 ? (
                  <tr>
                    <td className="border border-black py-2">-</td>
                    <td className="border border-black py-2">-</td>
                    <td className="border border-black py-2">-</td>
                  </tr>
                ) : (
                  unpaidLeaves.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-black font-black">
                        إجازة بدون مرتب {item.decisionNumber ? `(قرار ${toArabicNumerals(item.decisionNumber)})` : ''}
                      </td>
                      <td className="border border-black font-bold">
                        {item.fromDate ? formatDateArabic(item.fromDate) : '-'}
                      </td>
                      <td className="border border-black font-bold">
                        {item.toDate ? formatDateArabic(item.toDate) : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Table 6.8: External Delegations */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={4}>الإعارة والندب</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black" style={{ width: '25%' }}>التاريخ</th>
                  <th className="border border-black" style={{ width: '25%' }}>من</th>
                  <th className="border border-black" style={{ width: '25%' }}>إلى</th>
                  <th className="border border-black" style={{ width: '25%' }}>رقم القرار</th>
                </tr>
                {secondments.length === 0 ? (
                  <tr>
                    <td className="border border-black py-2">-</td>
                    <td className="border border-black py-2">-</td>
                    <td className="border border-black py-2">-</td>
                    <td className="border border-black py-2">-</td>
                  </tr>
                ) : (
                  secondments.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-black">{item.date ? formatDateArabic(item.date) : '-'}</td>
                      <td className="border border-black font-bold">{item.from}</td>
                      <td className="border border-black font-bold">{item.to}</td>
                      <td className="border border-black">{item.decision !== '-' ? toArabicNumerals(item.decision) : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Table 12: Health Status */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={3}>الحالة الصحية</th>
                </tr>

                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black" colSpan={3}>بيان الإبلاغ الطبي (الأجازات المرضية)</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black" style={{ width: '10%' }}>م</th>
                  <th className="border border-black" style={{ width: '45%' }}>من تاريخ</th>
                  <th className="border border-black" style={{ width: '45%' }}>إلى تاريخ</th>
                </tr>
                {sickLeaves.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={3}>لا توجد إجازات مرضية (إبلاغات طبية) مسجلة للفرد.</td>
                  </tr>
                ) : (
                  sickLeaves.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-black font-bold">{toArabicNumerals(idx + 1)}</td>
                      <td className="border border-black">{item.fromDate ? formatDateArabic(item.fromDate) : '-'}</td>
                      <td className="border border-black">{item.toDate ? formatDateArabic(item.toDate) : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ================= PAGE 2 ================= */}
          <div className="print-page">
            <div className="text-center font-bold text-xs mb-6">- ٢ -</div>

            {/* Table 7: Violations and Penalties last 5 years */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={violationsStats.length + 2}>المخالفات والجزاءات التأديبية آخر (٥) سنوات</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black font-bold">البيان</th>
                  {violationsStats.map((item, idx) => (
                    <th key={idx} className="border border-black font-bold">{toArabicNumerals(item.year)}</th>
                  ))}
                  <th className="border border-black font-bold">الإجمالي</th>
                </tr>
                <tr>
                  <td className="border border-black font-bold bg-slate-50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    onClick={() => router.visit(`/ledgers/major-penalties-ledger?person_id=${person.id}&mode=all`)}
                    title="اضغط لعرض جميع الجزاءات الكبرى للفرد"
                  >
                    عدد المخالفات والجزاءات
                  </td>
                  {violationsStats.map((item, idx) => (
                    <td key={idx} className="border border-black font-black cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      onClick={() => router.visit(`/ledgers/major-penalties-ledger?person_id=${person.id}&mode=year&year=${item.year}`)}
                      title={`اضغط لعرض الجزاءات الكبرى لعام ${toArabicNumerals(item.year)}`}
                    >
                      {toArabicNumerals(item.behavioral)}
                    </td>
                  ))}
                  <td className="border border-black font-black bg-slate-100 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                    onClick={() => router.visit(`/ledgers/major-penalties-ledger?person_id=${person.id}&mode=all`)}
                    title="اضغط لعرض جميع الجزاءات الكبرى للفرد"
                  >
                    {toArabicNumerals(violationsStats.reduce((sum, item) => sum + item.behavioral, 0))}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Table 8: Work Suspensions */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={5}>الوقف عن العمل</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black">نوع الوقف</th>
                  <th className="border border-black">تاريخ القرار</th>
                  <th className="border border-black">رقم القرار</th>
                  <th className="border border-black">ملخص الوقف</th>
                  <th className="border border-black">قرار الرفع وتاريخه</th>
                </tr>
                {suspensions.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={5}>لا توجد فترات وقف مسجلة للفرد.</td>
                  </tr>
                ) : (
                  suspensions.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-black">{toArabicNumerals(item.suspensionReason || '-')}</td>
                      <td className="border border-black">{item.appointmentDate ? formatDateArabic(item.appointmentDate) : '-'}</td>
                      <td className="border border-black">{toArabicNumerals(item.suspensionDecision || '-')}</td>
                      <td className="border border-black">{toArabicNumerals(item.job_notes || 'موقوف عن العمل')}</td>
                      <td className="border border-black">{toArabicNumerals(item.liftSuspensionDecision || '-')} {item.returnToWorkDate ? `بتاريخ ${formatDateArabic(item.returnToWorkDate)}` : ''}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Table 9: Disciplinary Boards */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={4}>مجالس التأديب</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black">قرار الإحالة</th>
                  <th className="border border-black">رقم الدعوى</th>
                  <th className="border border-black">سبب الإحالة</th>
                  <th className="border border-black">قرار المجلس</th>
                </tr>
                {disciplinaryBoards.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={4}>لا توجد مجالس تأديب مسجلة للفرد.</td>
                  </tr>
                ) : (
                  disciplinaryBoards.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-black">
                        {toArabicNumerals(item.referralDecisionNumber || item.referralDecision || '-')}
                        {item.referralDecisionDate ? ` بتاريخ ${formatDateArabic(item.referralDecisionDate)}` : ''}
                      </td>
                      <td className="border border-black">
                        {toArabicNumerals(item.caseNumber || '-')}
                        {item.registrationDate ? ` بتاريخ ${formatDateArabic(item.registrationDate)}` : ''}
                      </td>
                      <td className="border border-black">{toArabicNumerals(item.entity || 'دعوى تأديبية')}</td>
                      <td className="border border-black">{toArabicNumerals(item.notes || '-')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Table 9.5: Reserve Transfers */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={4}>الإحالة للاحتياط</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black">قرار الإحالة</th>
                  <th className="border border-black">تاريخ الإحالة</th>
                  <th className="border border-black">سبب الإحالة</th>
                  <th className="border border-black">قرار الرفع وتاريخه</th>
                </tr>
                {reserveTransfers.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={4}>لا توجد قرارات إحالة للاحتياط مسجلة للفرد.</td>
                  </tr>
                ) : (
                  reserveTransfers.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-black">
                        {item.transferDecisionNumber ? `قرار رقم ${toArabicNumerals(item.transferDecisionNumber)}` : '-'}
                      </td>
                      <td className="border border-black">
                        {item.transferDecisionDate ? formatDateArabic(item.transferDecisionDate) : (item.transferDate ? formatDateArabic(item.transferDate) : '-')}
                      </td>
                      <td className="border border-black">{toArabicNumerals(item.reason || item.notes || 'نقل للاحتياط')}</td>
                      <td className="border border-black">
                        {toArabicNumerals(item.liftDecision || item.liftDate ? `${item.liftDecision || ''} ${item.liftDate ? `بتاريخ ${formatDateArabic(item.liftDate)}` : ''}` : '-')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Table 10: Charges */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={5}>الاتهامات والمحاكمات الجنائية والعسكرية</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black">رقم القضية</th>
                  <th className="border border-black">القسم أو المركز</th>
                  <th className="border border-black">السنة</th>
                  <th className="border border-black">ملخص الواقعة</th>
                  <th className="border border-black">التصرفات النهائية</th>
                </tr>
                {criminalCharges.length === 0 && militaryCharges.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={5}>لا توجد اتهامات أو قضايا مسجلة للفرد.</td>
                  </tr>
                ) : (
                  <>
                    {criminalCharges.map((item, idx) => (
                      <tr key={`crim-${idx}`}>
                        <td className="border border-black">{toArabicNumerals(item.reportNumber || '-')}</td>
                        <td className="border border-black">{toArabicNumerals(item.actionAuthority || '-')}</td>
                        <td className="border border-black">{item.correspondenceDate ? toArabicNumerals(new Date(item.correspondenceDate).getFullYear()) : '-'}</td>
                        <td className="border border-black">{toArabicNumerals(item.chargesDescription || '-')}</td>
                        <td className="border border-black">{toArabicNumerals(item.judicialActions || '-')}</td>
                      </tr>
                    ))}
                    {militaryCharges.map((item, idx) => (
                      <tr key={`mil-${idx}`} className="bg-slate-50">
                        <td className="border border-black">{toArabicNumerals(`${item.reportNumber || '-'} (عسكري)`)}</td>
                        <td className="border border-black">{toArabicNumerals(item.actionAuthority || '-')}</td>
                        <td className="border border-black">{item.correspondenceDate ? toArabicNumerals(new Date(item.correspondenceDate).getFullYear()) : '-'}</td>
                        <td className="border border-black">{toArabicNumerals(item.chargesDescription || '-')}</td>
                        <td className="border border-black">{toArabicNumerals(item.judicialActions || '-')}</td>
                      </tr>
                    ))}
                  </>
                )}
              </tbody>
            </table>

            {/* Table 11: Secret Observation */}
            <table className="w-full text-center border-collapse mb-6">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black" colSpan={4}>الملاحظة السرية</th>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <th className="border border-black">تاريخ الوضع</th>
                  <th className="border border-black">قرار الوضع</th>
                  <th className="border border-black">سبب الوضع</th>

                </tr>
                {secretObservations.length === 0 ? (
                  <tr>
                    <td className="border border-black py-4" colSpan={4}>لا توجد ملاحظة سرية مسجلة للفرد.</td>
                  </tr>
                ) : (
                  secretObservations.map((item, idx) => {
                    const placeDate = item.decisionDate || item.observationDate;
                    const placeDecision = item.decisionNumber ? `قرار رقم ${toArabicNumerals(item.decisionNumber)}` : (item.observationDecision || '-');
                    const reason = item.observationReasons || item.observationReason || '-';
                    const liftInfo = item.liftDecision || item.liftDate ? `${item.liftDecision || ''} ${item.liftDate ? `بتاريخ ${formatDateArabic(item.liftDate)}` : ''}` : '-';
                    return (
                      <tr key={idx}>
                        <td className="border border-black">{placeDate ? formatDateArabic(placeDate) : '-'}</td>
                        <td className="border border-black font-bold">{toArabicNumerals(placeDecision)}</td>
                        <td className="border border-black font-bold">{toArabicNumerals(reason)}</td>
                        <td className="border border-black">{toArabicNumerals(liftInfo)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
