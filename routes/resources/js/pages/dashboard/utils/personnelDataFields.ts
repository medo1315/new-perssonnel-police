export const DATA_FIELDS = {
    personal: [
        { name: 'name', label: 'الاسم' },
        { name: 'rank', label: 'الدرجة' },
        { name: 'policeNumber', label: 'رقم الشرطة' },
        { name: 'nationalId', label: 'الرقم القومي' },
        { name: 'birthDate', label: 'تاريخ الميلاد' },
        { name: 'bloodType', label: 'فصيلة الدم' },
        { name: 'phone1', label: 'رقم الهاتف 1' },
        { name: 'phone2', label: 'رقم الهاتف 2' },
        { name: 'detailedAddress', label: 'العنوان' },
    ],
    job: [
        { name: 'department', label: 'الجهة' },
        { name: 'subDepartment', label: 'الجهة الفرعية' },
        { name: 'hireDate', label: 'تاريخ التعيين' },
        { name: 'jobTitle', label: 'المسمى الوظيفي' },
        { name: 'assignedWork', label: 'العمل المسند' },
    ]
};

export const PERSONNEL_DATA_CATEGORIES = [
    { value: 'personal', label: 'البيانات الشخصية', field: 'personal' },
    { value: 'job', label: 'البيانات الوظيفية', field: 'job' },
];
