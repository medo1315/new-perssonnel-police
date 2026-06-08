import { forwardRef, ReactNode, useEffect, useImperativeHandle, useRef as useReactRef, useMemo } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import type { Config, ConfigColumns, Api } from 'datatables.net-dt';
import Buttons from 'datatables.net-buttons-dt';
import 'datatables.net-buttons/js/buttons.html5';
import 'datatables.net-buttons/js/buttons.print';
import 'datatables.net-buttons/js/buttons.colVis';
import jszip from 'jszip';
import { usePage } from '@inertiajs/react';

import { toArabicNumerals, getArabicHighlightPattern } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// تهيئة DataTables مع التصميم الافتراضي وامتداد الأزرار
DataTable.use(DT);
DataTable.use(Buttons);

// جعل JSZip متاحًا لـ DataTables لوظيفة التصدير
(window as any).JSZip = jszip;

// نوع عمود مخصص يسمح للاسم بأن يكون string أو ReactNode
export interface CustomColumn {
  title: string | ReactNode;
  name?: string;
  width?: string;
  className?: string;
  data?: string | null;
  [key: string]: any;
}

// تعريفات النوع لخصائص المكون
export interface ReusableDataTableProps {
  locale?: string;
  data?: any[];
  ajax?: string | object;
  columns?: CustomColumn[] | ConfigColumns[];
  options?: Config;
  className?: string;
  children?: ReactNode;
  pageLength?: number;
  slots?: {
    [key: string | number]: (data: any, row?: any, type?: string) => ReactNode;
  };
  onDraw?: (e: any) => void;
  onInit?: (e: any) => void;
  onPreInit?: (e: any) => void;
  onError?: (e: any, settings: any, techNote: number, message: string) => void;
  onPage?: (e: any) => void;
  onPreXhr?: (e: any, settings: any, data: any) => void;
  onXhr?: (e: any, settings: any, json: any, xhr: any) => void;
  onSearch?: (e: any) => void;
  onOrder?: (e: any) => void;
  onLength?: (e: any) => void;
  onSelect?: (e: any, dt: Api, type: string, indexes: any[]) => void;
  onDeselect?: (e: any, dt: Api, type: string, indexes: any[]) => void;
  search?: string;
  bordered?: boolean;
}

/**
 * مكون جدول بيانات قابل لإعادة الاستخدام
 * 
 * @example
 * // الاستخدام الأساسي مع البيانات
 * <ReusableDataTable 
 *   data={myData} 
 *   columns={[{ data: 'name' }, { data: 'email' }]}
 * >
 *   <thead>
 *     <tr>
 *       <th>الاسم</th>
 *       <th>البريد الإلكتروني</th>
 *     </tr>
 *   </thead>
 * </ReusableDataTable>
 * 
 * @example
 * // استخدام Ajax
 * <ReusableDataTable 
 *   ajax="/api/data"
 *   columns={[{ data: 'name' }, { data: 'email' }]}
 *   options={{ responsive: true, select: true }}
 * >
 *   <thead>
 *     <tr>
 *       <th>الاسم</th>
 *       <th>البريد الإلكتروني</th>
 *     </tr>
 *   </thead>
 * </ReusableDataTable>
 * 
 * @example
 * // مع مكونات React في الخلايا
 * <ReusableDataTable 
 *   data={myData}
 *   slots={{
 *     0: (data, row) => <Button>{data}</Button>,
 *     'actions': (data, row) => <ActionButtons rowData={row} />
 *   }}
 * >
 *   <thead>
 *     <tr>
 *       <th>الاسم</th>
 *       <th>الإجراءات</th>
 *     </tr>
 *   </thead>
 * </ReusableDataTable>
 */
const ReusableDataTable = forwardRef<any, ReusableDataTableProps>(
  (
    {
      data,
      ajax,
      columns,
      options = {},
      className = 'display',
      children,
      slots,
      locale: propLocale,
      pageLength = 25,
      search,
      onDraw,
      onInit,
      onPreInit,
      onError,
      onPage,
      onPreXhr,
      onXhr,
      onSearch,
      onOrder,
      onLength,
      onSelect,
      onDeselect,
      bordered = true,
    },
    ref
  ) => {
    // الحصول على اللغة من الخصائص أو من خصائص صفحة Inertia
    const { locale: pageLocale } = usePage<{ locale: string }>().props;
    const locale = propLocale || pageLocale || 'en';

    // بديل ترجمة بسيط (يمكن استبداله بمكتبة ترجمة فعلية)
    const t = (key: string) => key;

    // تخزين مثيل DataTable API
    const tableElementRef = useReactRef<any>(null);
    const dataTableApiRef = useReactRef<Api | null>(null);
    const isInitialMount = useReactRef(true);
    const searchRef = useReactRef(search);
    searchRef.current = search;
    const resizeObserverRef = useReactRef<ResizeObserver | null>(null);
    const wrapperRef = useReactRef<HTMLDivElement | null>(null);

    useImperativeHandle(ref, () => ({
      getApi: () => dataTableApiRef.current,
      getTableElement: () => tableElementRef.current,
    }));

    // دمج الخيارات الافتراضية لشريط البحث ومحدد الإدخالات لكل صفحة
    const defaultOptions: Config = {
      dom: options?.dom ?? 'lrtip',
      pageLength,
      lengthMenu: [[10, 25, 50, 100, 500, 1000, -1], [toArabicNumerals(10), toArabicNumerals(25), toArabicNumerals(50), toArabicNumerals(100), toArabicNumerals(500), toArabicNumerals(1000), "الكل"]],
      // تفعيل السكرول الرأسي والأفقي - scrollX ضروري لمزامنة الـ Header مع الـ Body أفقياً
      scrollY: (options as any).disableScrollY ? undefined : 'calc(100vh - 425px)',
      scrollX: true,
      scrollCollapse: true,
      autoWidth: false,
      ...options,
    };

    // بناء تكوين اللغة لـ DataTables
    const languageConfig: any = {
      processing: `
        <div class="dt-processing-overlay" style="z-index:999999999999999999999 !important;">
          <div class="dt-loader-container">
            <div class="dt-spinner"></div>
            <span class="dt-loader-text">جاري المعالجة...</span>
          </div>
        </div>
      `,
      search: 'بحث:',
      lengthMenu: 'عرض _MENU_ سجل',
      info: 'عرض _START_ إلى _END_ من _TOTAL_ سجل',
      infoEmpty: '',
      infoFiltered: '(تم التصفية من _MAX_ سجل)',
      loadingRecords: `
        <div class="dt-loading-container">
          <div class="dt-spinner lg"></div>
          <span class="dt-loader-text">جاري جلب البيانات...</span>
        </div>
      `,
      zeroRecords: '<div class="text-center py-4 text-gray-500 text-lg font-medium">لم يتم العثور على سجلات مطابقة</div>',
      emptyTable: '<div class="text-center py-4 text-gray-500 text-lg font-medium">لا توجد بيانات في الجدول</div>',
      paginate: {
        first: 'الأول',
        previous: 'السابق',
        next: 'التالي',
        last: 'الأخير',
      },
      buttons: {
        copy: 'نسخ',
        copyTitle: 'تم النسخ إلى الحافظة',
        copySuccess: 'تم نسخ %d صف إلى الحافظة',
        csv: 'CSV',
        excel: 'Excel',
        pdf: 'PDF',
        print: 'طباعة',
        colvis: 'ظهور الأعمدة',
      },
      infoCallback: (_settings: any, _start: number, _end: number, _max: number, _total: number, pre: string) => {
        return toArabicNumerals(pre);
      },
    };

    // Intercept buttons to ensure colvis and others have safe title handling
    const rawButtons = options?.buttons;
    const buttonsArray = Array.isArray(rawButtons) ? rawButtons : (rawButtons ? [rawButtons] : []);

    const processedButtons = buttonsArray.map((btn: any) => {
      if (!btn) return btn;
      const btnObj = typeof btn === 'string' ? { extend: btn } : { ...btn };

      // Handle export buttons (copy, csv, excel, pdf, print)
      if (['copy', 'csv', 'excel', 'pdf', 'print'].includes(btnObj.extend)) {
        const currentExportOptions = btnObj.exportOptions || {};
        btnObj.exportOptions = {
          columns: ':visible:not(.no-print):not(.checkbox-column):not(.no-export):not(.select-col)',
          ...currentExportOptions
        };
      }

      // Check if it's a colvis button
      if (btnObj.extend === 'colvis') {
        btnObj.columnText = (dt: any, idx: number, title: any) => {
          // If title is a string, scrub HTML tags
          if (typeof title === 'string') {
            return title.replace(/<.*?>/g, '');
          }
          // If title is null/undefined or something else, try to get it from the column definition
          if (!title) {
            const col = dt.column(idx).settings()[0].aoColumns[idx];
            title = col.sTitle || col.data || `Column ${idx + 1}`;
          }
          // Return cleaned string version
          return String(title).replace(/<.*?>/g, '');
        };
      }
      return btnObj;
    });

    // إذا تم توفير ajax، قم بتفعيل معالجة من جانب الخادم بشكل افتراضي ما لم يتم تجاوزها بشكل صريح
    const finalOptions: Config = {
      processing: ajax ? true : options?.processing,
      serverSide: ajax ? true : options?.serverSide,
      language: languageConfig,
      ...defaultOptions,
      ...options,
      buttons: processedButtons,
      // Global Arabic numeral conversion for ALL cells after rendering
      createdRow: (row: HTMLTableRowElement, _data: any, _dataIndex: number) => {
        const cells = row.querySelectorAll('td');
        cells.forEach((cell) => {
          // Convert all Western digits to Arabic in the final rendered HTML
          cell.innerHTML = cell.innerHTML.replace(/>([^<]*)</g, (_match: string, text: string) => {
            return '>' + text.replace(/[0-9]/g, (d: string) => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]) + '<';
          });
          // Also handle text nodes that aren't wrapped in tags
          if (!cell.innerHTML.includes('<')) {
            cell.innerHTML = cell.innerHTML.replace(/[0-9]/g, (d: string) => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
          }
        });
        // Call user's createdRow if provided
        if (options?.createdRow) {
          (options.createdRow as any)(row, _data, _dataIndex);
        }
      },
    };
    // معالجة معامل البحث في طلبات ajax
    const handlePreXhr = (e: any, settings: any, data: any) => {
      if (search !== undefined && search !== null) {
        data.search_value = search;
      }
      if (onPreXhr) {
        onPreXhr(e, settings, data);
      }
    };

    // معالجة التهيئة لالتقاط DataTable API
    const handleInit = (e: any) => {
      const tableElement = tableElementRef.current;
      let api: Api | null = null;
      if (tableElement) {
        try {
          if (tableElement.dt && typeof tableElement.dt === 'function') {
            api = tableElement.dt();
          } else if (tableElement.api && typeof tableElement.api === 'function') {
            api = tableElement.api();
          } else if (typeof tableElement.ajax?.reload === 'function') {
            api = tableElement;
          }
          if (api) {
            dataTableApiRef.current = api;

            // Helper: adjust columns then sync scroll positions for RTL
            const adjustAndSync = () => {
              try {
                const a = api as any;
                if (!a || typeof a.columns?.adjust !== 'function') return;
                a.columns.adjust();

                // After adjust, sync the scroll-head scrollLeft to match scroll-body
                // (critical for RTL where initial position may differ)
                const container = (tableElement as any)?.closest?.('.custom-datatable-wrapper')
                  || wrapperRef.current;
                if (!container) return;
                const scrollBody = container.querySelector('.dt-scroll-body, .dataTables_scrollBody') as HTMLElement | null;
                const scrollHead = container.querySelector('.dt-scroll-head, .dataTables_scrollHead') as HTMLElement | null;
                if (scrollBody && scrollHead) {
                  scrollHead.scrollLeft = scrollBody.scrollLeft;
                }
              } catch (_) {}
            };

            // Phase 1: immediate frame adjust
            requestAnimationFrame(adjustAndSync);
            // Phase 2: staggered delayed adjustments to capture final stylesheet loading and font rendering
            const delays = [100, 250, 500, 1000, 2000, 4000];
            delays.forEach(delay => setTimeout(adjustAndSync, delay));
          }
        } catch (error) {
          console.warn('فشل في التقاط DataTable API:', error);
        }
      }

      // ResizeObserver: recalculate column widths when wrapper resizes
      // (fixes misalignment when sidebar toggles or tab becomes visible)
      if (wrapperRef.current && !resizeObserverRef.current) {
        resizeObserverRef.current = new ResizeObserver(() => {
          try {
            const currentApi = dataTableApiRef.current as any;
            if (currentApi && typeof currentApi.columns?.adjust === 'function') {
              currentApi.columns.adjust();
            }
          } catch (_) {}
        });
        resizeObserverRef.current.observe(wrapperRef.current);
      }

      if (onInit) {
        onInit(e);
      }
    };

    // Sync column alignment and scroll position multiple times after mount
    useEffect(() => {
      const adjustAndSync = () => {
        try {
          const api = dataTableApiRef.current as any;
          if (api && typeof api.columns?.adjust === 'function') {
            api.columns.adjust();

            const container = wrapperRef.current;
            if (container) {
              const scrollBody = container.querySelector('.dt-scroll-body, .dataTables_scrollBody') as HTMLElement | null;
              const scrollHead = container.querySelector('.dt-scroll-head, .dataTables_scrollHead') as HTMLElement | null;
              if (scrollBody && scrollHead) {
                scrollHead.scrollLeft = scrollBody.scrollLeft;
              }
            }
          }
        } catch (_) {}
      };

      // Set up staggered adjustments to account for loaded stylesheets/fonts and transitions
      const delays = [100, 250, 500, 1000, 2000, 4000];
      const timers = delays.map(delay => setTimeout(adjustAndSync, delay));

      // Also listen to window load and pageshow events
      window.addEventListener('load', adjustAndSync);
      window.addEventListener('pageshow', adjustAndSync);

      return () => {
        timers.forEach(clearTimeout);
        window.removeEventListener('load', adjustAndSync);
        window.removeEventListener('pageshow', adjustAndSync);
      };
    }, []);

    // إعادة تحميل الجدول عند تغيير قيمة البحث (تخطي التحميل الأولي)
    useEffect(() => {
      if (isInitialMount.current) {
        isInitialMount.current = false;
        return;
      }

      let api: any = dataTableApiRef.current;
      if (!api && tableElementRef.current) {
        const tableElement = tableElementRef.current as any;
        try {
          if (tableElement.dt && typeof tableElement.dt === 'function') {
            api = tableElement.dt();
          } else if (tableElement.api && typeof tableElement.api === 'function') {
            api = tableElement.api();
          }
        } catch (_) {
          // فشل صامت إذا لم نتمكن من الوصول إلى API
        }
      }

      if (api) {
        if (api.search() !== search) {
          api.search(search ?? '').draw();
        }
      }
    }, [search, ajax, ref]);

    // Prepare columns for DataTables core - ensure titles are strings for buttons
    const processedColumns = useMemo(() => {
      return columns?.map((col: any) => {
        const newCol = { ...col };
        // DataTables buttons (especially colVis) need string titles
        if (typeof newCol.title !== 'string') {
          // Default to name, then data key, then empty string. Ensure it's a string.
          newCol.title = String(newCol.name || (typeof newCol.data === 'string' ? newCol.data : '') || '');
        }
        return newCol;
      });
    }, [columns]);

    // بناء كائن الخصائص بشكل مشروط لتجنب أخطاء TypeScript
    const dataTableProps: any = {
      ref: tableElementRef,
      data,
      ajax,
      columns: processedColumns,
      options: finalOptions,
      className: `${className} ${bordered ? 'cell-bordered' : ''}`,
      slots,
    };

    // إضافة معالجات الأحداث بشكل مشروط إذا تم توفيرها
    const handleDraw = (e: any) => {
      // Fix scrollY/scrollX column misalignment after every draw
      requestAnimationFrame(() => {
        try {
          const api = dataTableApiRef.current as any;
          if (api && typeof api.columns?.adjust === 'function') {
            api.columns.adjust();

            // Sync header scrollLeft with body scrollLeft (RTL fix)
            const container = (tableElementRef.current as any)?.closest?.('.custom-datatable-wrapper')
              || wrapperRef.current;
            if (container) {
              const scrollBody = container.querySelector('.dt-scroll-body, .dataTables_scrollBody') as HTMLElement | null;
              const scrollHead = container.querySelector('.dt-scroll-head, .dataTables_scrollHead') as HTMLElement | null;
              if (scrollBody && scrollHead) {
                scrollHead.scrollLeft = scrollBody.scrollLeft;
              }
            }
          }
        } catch (_) {}
      });

      // Convert pagination page numbers to Arabic
      const wrapper = e?.target?.closest?.('.custom-datatable-wrapper')
        || (tableElementRef.current as any)?.closest?.('.custom-datatable-wrapper');
      if (wrapper) {
        // Pagination buttons
        wrapper.querySelectorAll('.dt-paging-button').forEach((btn: HTMLElement) => {
          if (/[0-9]/.test(btn.textContent || '')) {
            btn.textContent = (btn.textContent || '').replace(/[0-9]/g, (d: string) => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
          }
        });

        // Arabic-aware search term highlighting (deferred to next frame for performance)
        const searchTerm = searchRef.current?.trim();
        if (searchTerm) {
          requestAnimationFrame(() => {
            const tbody = wrapper.querySelector('tbody');
            if (!tbody) return;
            const pattern = getArabicHighlightPattern(searchTerm);
            if (!pattern) return;
            const regex = new RegExp(`(${pattern})`, 'gi');
            tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
              const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
              const textNodes: Text[] = [];
              while (walker.nextNode()) {
                textNodes.push(walker.currentNode as Text);
              }
              textNodes.forEach((node) => {
                const text = node.textContent || '';
                if (!regex.test(text)) return;
                regex.lastIndex = 0;
                const span = document.createElement('span');
                span.innerHTML = text.replace(
                  regex,
                  '<mark class="bg-yellow-200 dark:bg-yellow-500/40 text-slate-900 dark:text-slate-100 rounded-sm px-0.5 font-bold shadow-sm">$1</mark>'
                );
                node.parentNode?.replaceChild(span, node);
              });
            });
          });
        }
      }
      if (onDraw) onDraw(e);
    };
    dataTableProps.onDraw = handleDraw;
    dataTableProps.onInit = (e: any) => {
      handleInit(e);
      if (onInit) {
        onInit(e);
      }
    };
    if (onPreInit) dataTableProps.onPreInit = onPreInit;
    if (onError) dataTableProps.onError = onError;
    if (onPage) dataTableProps.onPage = onPage;
    if (onPreXhr) dataTableProps.onPreXhr = handlePreXhr;
    if (onXhr) dataTableProps.onXhr = onXhr;
    if (onSearch) dataTableProps.onSearch = onSearch;
    if (onOrder) dataTableProps.onOrder = onOrder;
    if (onLength) dataTableProps.onLength = onLength;
    if (onSelect) dataTableProps.onSelect = onSelect;
    if (onDeselect) dataTableProps.onDeselect = onDeselect;

    // Cleanup ResizeObserver on unmount
    useEffect(() => {
      return () => {
        if (resizeObserverRef.current) {
          resizeObserverRef.current.disconnect();
          resizeObserverRef.current = null;
        }
      };
    }, []);

    return (
      <div className="custom-datatable-wrapper" ref={wrapperRef}>
        <DataTable {...dataTableProps} />
      </div>
    );
  },
);

ReusableDataTable.displayName = "ReusableDataTable";

// تصدير كـ default و named export للتوافق العكسي
export default ReusableDataTable;
export const CustomDataTable = ReusableDataTable;
