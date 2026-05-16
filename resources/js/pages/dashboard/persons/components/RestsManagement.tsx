import { CustomDataTable } from '@/components/ui/data-table';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';

interface RestsManagementProps {
    departmentId?: string | number;
    subDepartmentId?: string | number;
    rankId?: string | number;
    governorateId?: string | number;
    search?: string;
}

export function RestsManagement({ departmentId, subDepartmentId, rankId, governorateId, search }: RestsManagementProps) {
    const columns = [
        {
            title: 'الاسم',
            data: 'fullName',
            className: 'text-right font-bold',
            render: (data: any, type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-indigo-700 dark:text-indigo-300">${data}</span>
                    <span class="text-[10px] text-slate-500">${row.police_number || ''}</span>
                </div>
            `
        },
        {
            title: 'الدرجة',
            data: 'rank',
            className: 'text-center'
        },
        {
            title: 'جهة العمل',
            data: 'workUnit',
            className: 'text-center'
        },
        {
            title: 'من تاريخ',
            data: 'from_date',
            className: 'text-center',
            render: (data: any) => formatDateArabic(data)
        },
        {
            title: 'إلى تاريخ',
            data: 'to_date',
            className: 'text-center',
            render: (data: any) => formatDateArabic(data)
        },
        {
            title: 'المدة',
            data: 'duration',
            className: 'text-center',
            render: (data: any) => `${toArabicNumerals(data)} يوم`
        }
    ];

    return (
        <CustomDataTable
            key={`${departmentId}-${subDepartmentId}-${rankId}-${governorateId}-${search}`}
            columns={columns}
            ajax={{
                url: "/api/rests/datatable?active_only=true",
                data: (d: any) => {
                    if (departmentId) d.department_id = departmentId;
                    if (subDepartmentId) d.sub_department_id = subDepartmentId;
                    if (rankId) d.rank_id = rankId;
                    if (governorateId) d.governorate_id = governorateId;
                    if (search) d.search = { value: search, regex: false };
                    return d;
                }
            } as any}
            options={{
                processing: true,
                serverSide: true,
                scrollX: true,
                pageLength: 25,
            }}
        />
    );
}
