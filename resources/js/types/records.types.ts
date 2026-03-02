export interface RecordAttachment {
    id: number;
    file_name: string;
    file_type: string;
    file_size: number;
    compressed_size: number;
    is_compressed: string;
    created_at: string;
    added_by?: string;
    added_by_id?: number;
}

export interface PersonnelRecord {
    id: string;
    dbRecordId?: number;
    recordType: string;
    recordName: string;
    description?: string;
    attachments: RecordAttachment[];
    createdAt: string;
    updatedAt: string;
}

export interface RecordTypeDefinition {
    id: string;
    name: string;
    color: string;
    icon?: string;
}

export const RECORD_TYPES: RecordTypeDefinition[] = [
    { id: '6-police', name: 'ملف 6 شرطة', color: 'blue', icon: '📁' },
    { id: 'annual-leave', name: 'ملف الأجازات الدورية', color: 'teal', icon: '🏖️' },
    { id: 'secret-reports', name: 'ملف التقارير السرية', color: 'red', icon: '🔒' },
    { id: 'sick-leave', name: 'ملف الأجازات المرضية', color: 'orange', icon: '🏥' },
    { id: 'peace-keeping', name: 'ملف حفظ السلام', color: 'green', icon: '🕊️' },
    { id: 'promotions-evaluations', name: 'ملف المد والتقييم', color: 'purple', icon: '📊' },
    { id: 'work-injuries', name: 'ملف إصابات العمل', color: 'pink', icon: '🩹' },
    { id: 'civil-criminal-courts', name: 'ملف المحاكمات المدنية والجنائية', color: 'gray', icon: '⚖️' },
    { id: 'disciplinary-courts', name: 'ملف المحاكمات التأديبية', color: 'yellow', icon: '📋' },
    { id: 'administrative-penalties', name: 'ملف الجزاءات الإدارية', color: 'indigo', icon: '📝' },
    { id: 'pension', name: 'ملف المعاش', color: 'cyan', icon: '💰' },
    { id: 'appointment-documents', name: 'ملف مصوغات التعيين', color: 'amber', icon: '📄' }
];
