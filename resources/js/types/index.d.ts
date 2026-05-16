import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
    permissions: string[];
    roles: string[];
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface Rank {
    id: number;
    title: string;
    color: string;
    icon: string | null;
    rank_category_id: number;
    personnel_count?: number;
    promotion_interval_years?: number | null;
    created_at?: string;
    updated_at?: string;
}

export interface RankCategory {
    id: string;
    title: string;
    icon: string;
    color: string;
    ranks: Rank[];
    created_at?: string;
    updated_at?: string;
}
export interface Department {
    id: number;
    name: string;
    default: boolean;
    header_right_type: 'image' | 'text';
    header_right_content: string | null;
    header_left_type: 'image' | 'text';
    header_left_content: string | null;
    header_center_text: string | null;
    footer_text: string | null;
    signatures: {
        right: { label: string; name: string; image?: string };
        left: { label: string; name: string; image?: string };
    } | null;
    logo?: string | null;
    sub_departments?: SubDepartment[];
    created_at?: string;
    updated_at?: string;
    personnel_count?: number;
}
export interface SubDepartment {
    id: number;
    name: string;
    department_id: number;
    parent_id?: number | null;
    created_at?: string;
    updated_at?: string;
    personnel_count?: number;
    total_personnel_count?: number;
    full_name: string;
}
export interface Governate {
    id: number,
    governate_name: string
}

export interface Personnel {
    id: string;
    name: string;
    rank?: string;
    policeNumber?: string | number;
    subDepartment?: string;
    department?: string;
    assignedWork?: string;
    birthDate?: string;
    hireDate?: string;
    lastPromotionDate?: string;
    [key: string]: any;
}

export interface LedgerField {
    id: number;
    ledger_id: string;
    key: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'datetime' | 'textarea' | 'select' | 'searchable-select' | 'multi-select' | 'personnel-multi-select' | 'boolean' | 'currency' | 'default-sub-departments-select' | 'icon' | 'checkbox' | 'attachment';
    sort_order: number;
    required: boolean;
    placeholder?: string;
    options?: Array<{ value: string; label: string }>;
    meta?: Record<string, any>;
    created_at?: string;
    updated_at?: string;
}

export interface LedgerAttachment {
    path: string;
    original_name: string;
    stored_name?: string;
    mime_type?: string;
    size?: number;
    uploaded_at?: string;
}

export interface LedgerDefinition {
    id: string;
    name: string;
    category?: string;
    description?: string;
    fields: LedgerField[];
    entries_count?: number;
}

export interface LedgerEntry {
    entryId: string;
    createdAt: string;
    notes?: string;
    [key: string]: any;
}

export interface LeaveTypeCount {
    ledger_id: string;
    name: string;
    count: number;
}

export interface PersonnelStatistics {
    total: number;
    sick_leave: number;
    annual_leave: number;
    emergency_leave: number;
    special_leave: number;
    hajj_leave: number;
    rest: number;
    absent: number;
    hospital: number;
    suspension: number;
    internal_mission: number;
    external_mission: number;
    peacekeeping_mission: number;
    daily_mission: number;
    internal_secondment: number;
    external_secondment: number;
    foreign_secondment: number;
    teams: number;
    abroad: number;
    actual_present: number;
}

export interface SharedData {
    ranks: Rank[];
    governates: Governate[];
    departments: Department[];
    sub_departments: SubDepartment[];
    name: string;
    sub_department: string;
    sub_department_id: string;
    department: string;
    department_id: string;
    rank: string;
    rank_id: string;
    police_number: string;
    police_number_id: string;
    birth_date: string;
    birth_date_id: string;
    hire_date: string;
    hire_date_id: string;
    gender: string;
    gender_id: string;
    religion: string;
    religion_id: string;
    marital_status: string;
    marital_status_id: string;
    nationality: string;
    nationality_id: string;
    phone: string;
    phone_id: string;
    email: string;
    email_id: string;
    address: string;
    address_id: string;
    city: string;
    city_id: string;
    state: string;
    state_id: string;
    zip: string;
    zip_id: string;
    country: string;
    country_id: string;
    latitude: string;
    latitude_id: string;
    longitude: string;
    longitude_id: string;
    created_at: string;
    updated_at: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    rankCategories?: RankCategory[];
    ranks?: Rank[];
    governates?: Governate[];
    departments?: Department[];
    subdepartments?: SubDepartment[];
    defaultDepartment?: Department;
    systemLogo?: string | null;
    personnel_total?: number;
    personnel_count?: number;
    drivers_total?: number;
    today_leaves_count?: number;
    today_leaves_by_type?: LeaveTypeCount[];
    evaluation_due_count?: number;
    evaluation_due_personnel?: Array<{
        id: number;
        name: string;
        rank: string;
        department: string;
        hire_date: string | null;
        years_of_service: number;
    }>;
    globalNotifications?: {
        unreadCount: number;
        recent: Array<{
            id: number;
            type: 'warning' | 'info' | 'success' | 'error';
            title: string;
            message: string;
            read: boolean;
            category: string;
            created_at: string;
        }>;
    };
    statistics?: PersonnelStatistics;
    default_department?: { id: number; name: string };
    sub_department_stats?: Array<{ id: number; name: string; personnels_count: number }>;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

declare module 'html2pdf.js';
