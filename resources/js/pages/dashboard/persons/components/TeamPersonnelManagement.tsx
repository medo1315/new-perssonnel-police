import { CustomDataTable } from '@/components/ui/data-table';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { route } from 'ziggy-js';
import { router } from '@inertiajs/react';
import { useRef } from 'react';

interface TeamPersonnelManagementProps {
    departmentId?: string | number | null;
    subDepartmentId?: string | number | null;
    rankId?: string | number | null;
    governorateId?: string | number | null;
    search?: string;
}

export function TeamPersonnelManagement({ 
    departmentId, 
    subDepartmentId, 
    rankId, 
    governorateId,
    search
}: TeamPersonnelManagementProps) {
    const columns = [
        {
            title: 'م',
            data: 'DT_RowIndex',
            className: 'text-center w-12 font-bold',
            orderable: false,
            searchable: false,
            render: (data: any) => toArabicNumerals(data)
        },
        {
            title: 'الدرجة',
            data: 'rank.title',
            className: 'text-center font-bold',
            render: (data: any) => data || '-'
        },
        {
            title: 'رقم الشرطة',
            data: 'police_number',
            className: 'text-center font-bold',
            render: (data: any) => toArabicNumerals(data)
        },
        {
            title: 'الأســـم',
            data: 'name',
            className: 'text-center font-bold text-blue-700 dark:text-blue-400',
            render: (d: any, _type: any, row: any) => {
                const secondaryStatus = row.person_secondary_status;
                const secondaryStatusUrl = row.person_secondary_status_url;
                const cleanStatus = secondaryStatus ? secondaryStatus.replace(/^\s*-\s*/, '') : '';
                
                const statusBadge = cleanStatus ? `
                    <a href="${secondaryStatusUrl || '#'}" class="mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold border border-amber-200 inline-block hover:bg-amber-200 transition-colors cursor-pointer decoration-none">
                        ${cleanStatus}
                    </a>` : '';
                return `<div class="flex flex-col items-center justify-center gap-0.5 py-1">
                    <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">${d}</span>
                    ${statusBadge}
                </div>`;
            }
        },
        {
            title: 'جهة العمل',
            data: 'sub_department.name',
            className: 'text-center',
            render: (data: any) => data || '-'
        },
        {
            title: 'اسم الفرقة',
            data: 'team_name',
            className: 'text-center font-bold text-purple-700 dark:text-purple-400',
        },
        {
            title: 'تاريخ البداية',
            data: 'team_start_date',
            className: 'text-center',
            render: (data: any) => formatDateArabic(data)
        },
        {
            title: 'تاريخ الانتهاء',
            data: 'team_end_date',
            className: 'text-center',
            render: (data: any) => formatDateArabic(data)
        }
    ];

    const tableRef = useRef<any>(null);

    return (
        <CustomDataTable
            ref={tableRef}
            key={`${departmentId}-${subDepartmentId}-${rankId}-${governorateId}-${search}`}
            onInit={() => {
                const api = tableRef.current?.getApi();
                const tbody = api?.table().body();
                if (tbody) {
                    tbody.addEventListener('click', (e: MouseEvent) => {
                        const target = e.target as HTMLElement;
                        const nameLink = target.closest('[data-action="view-name"]');
                        if (nameLink) {
                            const personId = nameLink.getAttribute('data-person-id');
                            if (personId) {
                                router.visit(`/personnel/view/${personId}`);
                            }
                        }
                    });
                }
            }}
            ajax={{
                url: route('teams.active-personnel-data'),
                data: (d: any) => {
                    if (departmentId) d.department_id = departmentId;
                    if (subDepartmentId) d.sub_department_id = subDepartmentId;
                    if (rankId) d.rank_id = rankId;
                    if (governorateId) d.governorate_id = governorateId;
                    if (search) d.custom_search = search;
                    return d;
                }
            }}
            columns={columns}
            options={{
                processing: true,
                serverSide: true,
                scrollX: true,
                pageLength: 25,
                layout: {
                    topStart: 'buttons'
                },
                buttons: ['excel', 'pdf', 'print']
            }}
        />
    );
}
