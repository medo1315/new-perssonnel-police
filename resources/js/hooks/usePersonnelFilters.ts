import { useEffect, useRef, useCallback } from 'react';

interface Filters {
    rank?: string;
    sub_department?: string;
    department?: string;
    governorate?: string;
    search?: string;
    status?: string;
    /** Extra params specific to a page (e.g. rank_id fixed to a certain value) */
    extra?: Record<string, string>;
}

interface Options {
    /** Milliseconds to wait before firing any request. Default: 400ms */
    debounceMs?: number;
    /** Whether to fire stats request. Default: true */
    fetchStats?: boolean;
    /** Callback called when stats arrive */
    onStats?: (data: { total: number; stats: any[] }) => void;
    /** Callback called to set loading state */
    onStatsLoading?: (loading: boolean) => void;
    /** DataTable ref to reload when filters change */
    tableRef?: React.RefObject<any>;
}

/**
 * usePersonnelFilters
 * -------------------
 * مركزة منطق debounce + جلب الإحصائيات + إعادة تحميل الجدول في hook واحد.
 *
 * الفوائد:
 * - طلب واحد للإحصائيات بدلاً من طلبين منفصلين
 * - AbortController يكنسل الطلب القديم فور تغيير الفلتر
 * - كل الصفحات بتستخدم نفس السلوك
 */
export function usePersonnelFilters(filters: Filters, options: Options = {}) {
    const {
        debounceMs = 400,
        fetchStats: shouldFetchStats = true,
        onStats,
        onStatsLoading,
        tableRef,
    } = options;

    // نحتفظ بـ ref للـ abort controller عشان نكنسل الطلب القديم
    const abortControllerRef = useRef<AbortController | null>(null);

    // نحتفظ بنسخة من الفلاتر في ref عشان نقدر نقرأها داخل setTimeout بدون stale closure
    const filtersRef = useRef(filters);
    useEffect(() => {
        filtersRef.current = filters;
    });

    const buildParams = useCallback((f: Filters) => {
        const params = new URLSearchParams();
        if (f.department)     params.append('department_id',     f.department);
        if (f.rank)           params.append('rank_id',           f.rank);
        if (f.sub_department) params.append('sub_department_id', f.sub_department);
        if (f.governorate)    params.append('governorate_id',    f.governorate);
        if (f.search)         params.append('search[value]',     f.search);
        if (f.status)         params.append('status',            f.status);
        if (f.extra) {
            Object.entries(f.extra).forEach(([k, v]) => { if (v) params.append(k, v); });
        }
        return params;
    }, []);

    useEffect(() => {
        const timeoutId = setTimeout(async () => {
            const currentFilters = filtersRef.current;

            // ─── 1. أعد تحميل الجدول ───────────────────────────────────────────
            if (tableRef?.current) {
                const api = tableRef.current.getApi?.()
                    ?? tableRef.current.dt?.()
                    ?? tableRef.current.api?.();
                if (api) api.ajax.reload(null, false);
            }

            // ─── 2. جلب الإحصائيات (مع إلغاء الطلب السابق) ────────────────────
            if (!shouldFetchStats || !onStats) return;

            // كنسل أي طلب قديم لا يزال منتظراً
            abortControllerRef.current?.abort();
            abortControllerRef.current = new AbortController();

            onStatsLoading?.(true);
            try {
                const params = buildParams(currentFilters);
                const response = await fetch(`/personnel/stats?${params.toString()}`, {
                    signal: abortControllerRef.current.signal,
                });
                if (response.ok) {
                    const data = await response.json();
                    onStats(data);
                }
            } catch (err: any) {
                // تجاهل خطأ الإلغاء — هذا متوقع
                if (err?.name !== 'AbortError') {
                    console.error('[usePersonnelFilters] stats fetch error:', err);
                }
            } finally {
                onStatsLoading?.(false);
            }
        }, debounceMs);

        return () => {
            clearTimeout(timeoutId);
            // لا نكنسل الـ abort هنا عشان لو الصفحة re-rendered سريعاً
            // الـ timeout cleanup كافي — الـ AbortController بيتكنسل في الـ setTimeout الجديد
        };
    }, [
        filters.rank,
        filters.sub_department,
        filters.department,
        filters.governorate,
        filters.search,
        filters.status,
        // extra مش بيتحسب في dependencies لأنه object — استخدم useMemo في الصفحة لو محتاج
    ]);

    // cleanup عند unmount الصفحة
    useEffect(() => {
        return () => { abortControllerRef.current?.abort(); };
    }, []);
}
