import { forwardRef, ReactNode, useEffect, useImperativeHandle, useState, useRef as useReactRef } from 'react';
import { usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// تعريفات النوع لخصائص المكون
export interface DataGridProps {
  ajax?: string | {
    url: string;
    type?: string;
    data?: (params: any) => any;
  };
  renderCard: (item: any, index: number) => ReactNode;
  pageLength?: number;
  search?: string;
  className?: string;
  onInit?: () => void;
  onDraw?: (e: any) => void;
  onPreXhr?: (e: any, settings: any, data: any) => void;
  onXhr?: (e: any, settings: any, json: any) => void;
  onError?: (error: any) => void;
  onPage?: (e: any) => void;
  onSearch?: (e: any) => void;
  emptyMessage?: string;
  loadingMessage?: string;
  columns?: Array<{
    data?: string;
    name?: string;
    searchable?: boolean;
    orderable?: boolean;
    search?: { value: string; regex: boolean };
  }>;
  order?: Array<[number, 'asc' | 'desc']>;
  serverSide?: boolean;
  processing?: boolean;
  options?: any;
}

/**
 * مكون شبكة بيانات قابل لإعادة الاستخدام
 * يستخدم نفس نظام الطلبات والترقيم الخاص بـ DataTables ولكن يعرض البيانات كشبكة من البطاقات
 */
const DataGrid = forwardRef<any, DataGridProps>(
  (
    {
      ajax,
      renderCard,
      pageLength = 10,
      search = '',
      className = '',
      onInit,
      onDraw,
      onPreXhr,
      onXhr,
      onError,
      onPage,
      onSearch,
      emptyMessage = 'لا توجد بيانات للعرض',
      loadingMessage = 'جاري التحميل...',
      columns,
      order,
      serverSide = true,
      processing = true,
      options = {},
    },
    ref
  ) => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0); // 0-indexed like DataTables
    const [totalRecords, setTotalRecords] = useState(0);
    const [filteredRecords, setFilteredRecords] = useState(0);
    const [drawCounter, setDrawCounter] = useState(0);
    const [currentPageLength, setCurrentPageLength] = useState(pageLength);
    const searchRef = useReactRef(search);
    const ajaxRef = useReactRef(ajax);

    // Update refs when props change
    useEffect(() => {
      searchRef.current = search;
    }, [search]);

    useEffect(() => {
      ajaxRef.current = ajax;
    }, [ajax]);

    // Calculate pagination
    const totalPages = Math.ceil(filteredRecords / currentPageLength);
    const startRecord = currentPage * currentPageLength + 1;
    const endRecord = Math.min((currentPage + 1) * currentPageLength, filteredRecords);

    // Handle page length change
    const handlePageLengthChange = (newLength: number) => {
      setCurrentPageLength(newLength);
      setCurrentPage(0);
      fetchData(0, newLength);
    };

    // Fetch data from server
    const fetchData = async (page: number = currentPage, length: number = currentPageLength) => {
      if (!ajax) return;

      setLoading(true);
      const draw = drawCounter + 1;
      setDrawCounter(draw);

      try {
        // Get URL and data callback
        let url: string;
        let dataCallback: ((params: any) => any) | undefined;

        if (typeof ajax === 'string') {
          url = ajax;
        } else {
          url = ajax.url;
          dataCallback = ajax.data;
        }

        // Prepare DataTables-compatible request parameters
        const params: any = {
          draw: draw,
          start: page * length,
          length: length,
          _: Date.now(), // Cache busting timestamp
        };

        // Add columns information (only if columns are defined)
        if (columns && columns.length > 0) {
          columns.forEach((col, idx) => {
            params[`columns[${idx}][data]`] = col.data || idx.toString();
            params[`columns[${idx}][name]`] = col.name || col.data || '';
            params[`columns[${idx}][searchable]`] = col.searchable !== false;
            params[`columns[${idx}][orderable]`] = col.orderable !== false;
            params[`columns[${idx}][search][value]`] = col.search?.value || '';
            params[`columns[${idx}][search][regex]`] = col.search?.regex || false;
          });
        }

        // Add order information (only if order is defined)
        if (order && order.length > 0) {
          order.forEach(([column, dir], idx) => {
            params[`order[${idx}][column]`] = column;
            params[`order[${idx}][dir]`] = dir;
          });
        }

        // Add search parameters
        params['search[value]'] = searchRef.current || '';
        params['search[regex]'] = false;

        // Fire onPreXhr callback
        if (onPreXhr) {
          onPreXhr({}, {}, params);
        }

        // Apply custom data callback if provided (for additional filters)
        if (dataCallback) {
          const customData = dataCallback(params);
          
          // Handle nested search object from callback
          if (customData && typeof customData.search === 'object') {
            if (customData.search.value !== undefined) {
              params['search[value]'] = customData.search.value;
            }
            if (customData.search.regex !== undefined) {
              params['search[regex]'] = customData.search.regex;
            }
            delete customData.search;
          }
          
          // Merge remaining custom data into params
          Object.assign(params, customData);
        }

        // Build query string with proper encoding (but keep brackets unencoded)
        const queryParts: string[] = [];
        for (const key in params) {
          const value = params[key];
          if (value !== null && value !== undefined) {
            // Encode the value but keep brackets in the key unencoded
            const encodedValue = encodeURIComponent(String(value));
            queryParts.push(`${key}=${encodedValue}`);
          }
        }
        const queryString = queryParts.join('&');

        // Make request
        const response = await fetch(`${url}?${queryString}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        // Fire onXhr callback
        if (onXhr) {
          onXhr({}, {}, result);
        }

        // DataTables response format
        setData(result.data || []);
        setTotalRecords(result.recordsTotal || 0);
        setFilteredRecords(result.recordsFiltered || result.recordsTotal || 0);

        // Fire onDraw callback
        if (onDraw) {
          onDraw({ target: null });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        if (onError) {
          onError(error);
        }
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    // Initial load
    useEffect(() => {
      fetchData(0);
      if (onInit) {
        onInit();
      }
    }, []);

    // Reload when search changes
    useEffect(() => {
      setCurrentPage(0);
      fetchData(0);
      if (onSearch) {
        onSearch({ target: null });
      }
    }, [search]);

    // Expose API methods (compatible with DataTables API)
    useImperativeHandle(ref, () => ({
      reload: (resetPaging: boolean = true) => {
        const page = resetPaging ? 0 : currentPage;
        if (resetPaging) {
          setCurrentPage(0);
        }
        fetchData(page);
      },
      getApi: () => ({
        ajax: {
          reload: (callback?: any, resetPaging: boolean = true) => {
            const page = resetPaging ? 0 : currentPage;
            if (resetPaging) {
              setCurrentPage(0);
            }
            fetchData(page).then(() => {
              if (callback) callback();
            });
          },
        },
        page: {
          info: () => ({
            page: currentPage,
            pages: totalPages,
            start: startRecord - 1,
            end: endRecord - 1,
            length: pageLength,
            recordsTotal: totalRecords,
            recordsDisplay: filteredRecords,
          }),
        },
        search: (value?: string) => {
          if (value !== undefined) {
            searchRef.current = value;
            setCurrentPage(0);
            fetchData(0);
          }
          return searchRef.current;
        },
      }),
    }));

    // Handle page change
    const handlePageChange = (newPage: number) => {
      if (newPage >= 0 && newPage < totalPages) {
        setCurrentPage(newPage);
        fetchData(newPage);
        if (onPage) {
          onPage({ target: null });
        }
      }
    };

    // Generate page numbers for pagination
    const getPageNumbers = () => {
      const pages: (number | string)[] = [];
      const maxVisible = 5;

      if (totalPages <= maxVisible) {
        for (let i = 0; i < totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Always show first page
        pages.push(0);

        let start = Math.max(1, currentPage - 1);
        let end = Math.min(totalPages - 2, currentPage + 1);

        if (currentPage <= 2) {
          end = 3;
        } else if (currentPage >= totalPages - 3) {
          start = totalPages - 4;
        }

        if (start > 1) pages.push('...');

        for (let i = start; i <= end; i++) {
          pages.push(i);
        }

        if (end < totalPages - 2) pages.push('...');

        // Always show last page
        pages.push(totalPages - 1);
      }

      return pages;
    };

    return (
      <div className={`data-grid-container ${className}`}>
        {/* Loading State */}
        {loading && processing && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-3 text-slate-600">{loadingMessage}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && data.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-lg text-slate-500">{emptyMessage}</p>
            </div>
          </div>
        )}

        {/* Grid */}
        {!loading && data.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {data.map((item, index) => (
                <div key={item.id || index}>
                  {renderCard(item, index)}
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-200">
              {/* Left side: Page length selector and info */}
              <div className="flex items-center gap-4">
                {/* Page Length Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600">عرض</span>
                  <select
                    value={currentPageLength}
                    onChange={(e) => handlePageLengthChange(Number(e.target.value))}
                    className="h-9 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={8}>8</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                  <span className="text-sm text-slate-600">سجل</span>
                </div>

                {/* Info */}
                <div className="text-sm text-slate-600">
                  ({startRecord} - {endRecord} من {filteredRecords})
                </div>
              </div>

              {/* Right side: Page Numbers */}
              <div className="flex items-center gap-2" dir="ltr">
                {/* Previous Button */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0}
                  className={`p-2.5 rounded-lg border shadow-sm transition-all font-medium ${
                    currentPage === 0
                      ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:shadow-md'
                  }`}
                  aria-label="الصفحة السابقة"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Page Numbers */}
                {getPageNumbers().map((page, idx) => {
                  if (page === '...') {
                    return (
                      <span key={`ellipsis-${idx}`} className="px-2 text-slate-400 font-medium">
                        ...
                      </span>
                    );
                  }

                  const pageNum = page as number;
                  const isActive = pageNum === currentPage;

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`min-w-[2.75rem] h-10 px-3 rounded-lg border shadow-sm transition-all font-medium flex items-center justify-center ${
                        isActive
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-105'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:shadow-md hover:scale-105'
                      }`}
                    >
                      {pageNum + 1}
                    </button>
                  );
                })}

                {/* Next Button */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1}
                  className={`p-2.5 rounded-lg border shadow-sm transition-all font-medium ${
                    currentPage >= totalPages - 1
                      ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:shadow-md'
                  }`}
                  aria-label="الصفحة التالية"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
);

DataGrid.displayName = 'DataGrid';

export default DataGrid;
export const CustomDataGrid = DataGrid;
