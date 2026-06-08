import { type CustomColumn } from '@/components/ui/data-table';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

type BulkRowId = string | number | null | undefined;

interface CreateSelectionColumnOptions<T> {
    tableId: string;
    rowId?: (row: T) => BulkRowId;
}

interface UseBulkSelectionOptions<T> {
    tableId?: string;
    rowId?: (row: T) => BulkRowId;
    resetDeps?: unknown[];
}

const rowCheckboxClass = 'bulk-row-select';
const selectAllCheckboxClass = 'bulk-select-all';

const normalizeId = (id: BulkRowId) => (id === null || id === undefined ? '' : String(id));

const escapeAttribute = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

export function createSelectionColumn<T = any>({
    tableId,
    rowId = (row: any) => row?.id,
}: CreateSelectionColumnOptions<T>): CustomColumn {
    return {
        title: (
            <input
                type="checkbox"
                aria-label="تحديد كل الصفوف في الصفحة"
                data-bulk-table={tableId}
                className={`${selectAllCheckboxClass} h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-blue-500`}
            />
        ),
        data: null,
        orderable: false,
        searchable: false,
        className: 'text-center w-10 checkbox-column no-print no-export select-col',
        render: (_data: unknown, _type: unknown, row: T) => {
            const id = normalizeId(rowId(row));
            if (!id) return '';

            return `<input type="checkbox" aria-label="تحديد الصف" data-bulk-table="${escapeAttribute(tableId)}" data-bulk-id="${escapeAttribute(id)}" class="${rowCheckboxClass} h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-blue-500" />`;
        },
    };
}

export function useBulkSelection<T = any>({
    tableId,
    rowId = (row: any) => row?.id,
    resetDeps = [],
}: UseBulkSelectionOptions<T> = {}) {
    const generatedId = useId().replace(/:/g, '');
    const stableTableId = useMemo(() => tableId || `bulk-${generatedId}`, [generatedId, tableId]);
    const rowIdRef = useRef(rowId);
    const [selectedIds, setSelectedIdsState] = useState<Set<string>>(() => new Set());
    const selectedIdsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        rowIdRef.current = rowId;
    }, [rowId]);

    const syncSelectionControls = useCallback(() => {
        const selected = selectedIdsRef.current;
        const rowCheckboxes = Array.from(
            document.querySelectorAll<HTMLInputElement>(`input.${rowCheckboxClass}[data-bulk-table="${stableTableId}"]`),
        );
        let visibleCount = 0;
        let checkedCount = 0;

        rowCheckboxes.forEach((checkbox) => {
            const id = checkbox.getAttribute('data-bulk-id');
            const checked = !!id && selected.has(id);
            checkbox.checked = checked;
            checkbox.indeterminate = false;
            visibleCount++;
            if (checked) checkedCount++;
        });

        const headerCheckboxes = Array.from(
            document.querySelectorAll<HTMLInputElement>(`input.${selectAllCheckboxClass}[data-bulk-table="${stableTableId}"]`),
        );

        headerCheckboxes.forEach((checkbox) => {
            checkbox.checked = visibleCount > 0 && checkedCount === visibleCount;
            checkbox.indeterminate = checkedCount > 0 && checkedCount < visibleCount;
        });
    }, [stableTableId]);

    const setSelectedIds = useCallback((nextValue: Set<string> | ((previous: Set<string>) => Set<string>)) => {
        setSelectedIdsState((previous) => {
            const next = typeof nextValue === 'function' ? nextValue(previous) : nextValue;
            const normalized = new Set(Array.from(next).map(String).filter(Boolean));
            selectedIdsRef.current = normalized;
            return normalized;
        });
    }, []);

    const clearSelection = useCallback(() => {
        selectedIdsRef.current = new Set();
        setSelectedIdsState(new Set());
    }, []);

    const selectIds = useCallback((ids: BulkRowId[]) => {
        const normalized = new Set(ids.map(normalizeId).filter(Boolean));
        selectedIdsRef.current = normalized;
        setSelectedIdsState(normalized);
    }, []);

    useEffect(() => {
        selectedIdsRef.current = selectedIds;
        window.setTimeout(syncSelectionControls, 0);
    }, [selectedIds, syncSelectionControls]);

    useEffect(() => {
        const handleChange = (event: Event) => {
            const target = event.target as HTMLElement | null;
            const checkbox = target?.closest<HTMLInputElement>(`input[data-bulk-table="${stableTableId}"]`);
            if (!checkbox) return;

            if (checkbox.classList.contains(rowCheckboxClass)) {
                const id = checkbox.getAttribute('data-bulk-id');
                if (!id) return;

                setSelectedIds((previous) => {
                    const next = new Set(previous);
                    if (checkbox.checked) {
                        next.add(id);
                    } else {
                        next.delete(id);
                    }
                    return next;
                });
                return;
            }

            if (checkbox.classList.contains(selectAllCheckboxClass)) {
                const rowCheckboxes = Array.from(
                    document.querySelectorAll<HTMLInputElement>(`input.${rowCheckboxClass}[data-bulk-table="${stableTableId}"]`),
                );
                const visibleIds = rowCheckboxes
                    .map((rowCheckbox) => rowCheckbox.getAttribute('data-bulk-id'))
                    .filter((id): id is string => !!id);

                setSelectedIds((previous) => {
                    const next = new Set(previous);
                    visibleIds.forEach((id) => {
                        if (checkbox.checked) {
                            next.add(id);
                        } else {
                            next.delete(id);
                        }
                    });
                    return next;
                });
            }
        };

        document.addEventListener('change', handleChange);
        return () => document.removeEventListener('change', handleChange);
    }, [setSelectedIds, stableTableId]);

    useEffect(() => {
        clearSelection();
    }, [clearSelection, ...resetDeps]);

    const selectionColumn = useMemo(
        () =>
            createSelectionColumn<T>({
                tableId: stableTableId,
                rowId: (row) => rowIdRef.current(row),
            }),
        [stableTableId],
    );

    const selectedIdArray = useMemo(() => Array.from(selectedIds), [selectedIds]);
    const selectedNumberIds = useMemo(
        () => selectedIdArray.map((id) => Number(id)).filter((id) => Number.isFinite(id)),
        [selectedIdArray],
    );

    return {
        tableId: stableTableId,
        selectionColumn,
        selectedIds,
        selectedIdsRef,
        selectedIdArray,
        selectedNumberIds,
        selectedCount: selectedIds.size,
        selectIds,
        setSelectedIds,
        clearSelection,
        syncSelectionControls,
    };
}
