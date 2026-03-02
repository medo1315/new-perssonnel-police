import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { type ReactNode, Fragment } from 'react';

/**
 * Hook to check user permissions and roles
 */
export function usePermissions() {
    const { auth } = usePage<SharedData>().props;
    
    const permissions = auth?.permissions || [];
    const roles = auth?.roles || [];

    /**
     * Check if user has a specific permission
     */
    const can = (permission: string): boolean => {
        return permissions.includes(permission);
    };

    /**
     * Check if user has any of the specified permissions
     */
    const canAny = (permissionList: string[]): boolean => {
        return permissionList.some(permission => permissions.includes(permission));
    };

    /**
     * Check if user has all of the specified permissions
     */
    const canAll = (permissionList: string[]): boolean => {
        return permissionList.every(permission => permissions.includes(permission));
    };

    /**
     * Check if user has a specific role
     */
    const hasRole = (role: string): boolean => {
        return roles.includes(role);
    };

    /**
     * Check if user has any of the specified roles
     */
    const hasAnyRole = (roleList: string[]): boolean => {
        return roleList.some(role => roles.includes(role));
    };

    /**
     * Check if user has all of the specified roles
     */
    const hasAllRoles = (roleList: string[]): boolean => {
        return roleList.every(role => roles.includes(role));
    };

    /**
     * Check if user is an officer (has full access)
     */
    const isOfficer = (): boolean => {
        return hasRole('officer');
    };

    /**
     * Check if user is a soldier (limited access)
     */
    const isSoldier = (): boolean => {
        return hasRole('soldier');
    };

    return {
        permissions,
        roles,
        can,
        canAny,
        canAll,
        hasRole,
        hasAnyRole,
        hasAllRoles,
        isOfficer,
        isSoldier,
    };
}

/**
 * Helper function for conditional rendering based on permissions
 */
export function PermissionGate({
    permission,
    permissions,
    requireAll = false,
    fallback = null,
    children,
}: {
    permission?: string;
    permissions?: string[];
    requireAll?: boolean;
    fallback?: ReactNode;
    children: ReactNode;
}) {
    const { can, canAny, canAll } = usePermissions();

    let hasPermission = false;

    if (permission) {
        hasPermission = can(permission);
    } else if (permissions) {
        hasPermission = requireAll ? canAll(permissions) : canAny(permissions);
    }

    if (!hasPermission) {
        return <Fragment>{fallback}</Fragment>;
    }

    return <Fragment>{children}</Fragment>;
}

/**
 * Helper function for conditional rendering based on roles
 */
export function RoleGate({
    role,
    roles,
    requireAll = false,
    fallback = null,
    children,
}: {
    role?: string;
    roles?: string[];
    requireAll?: boolean;
    fallback?: ReactNode;
    children: ReactNode;
}) {
    const { hasRole, hasAnyRole, hasAllRoles } = usePermissions();

    let hasRequiredRole = false;

    if (role) {
        hasRequiredRole = hasRole(role);
    } else if (roles) {
        hasRequiredRole = requireAll ? hasAllRoles(roles) : hasAnyRole(roles);
    }

    if (!hasRequiredRole) {
        return <Fragment>{fallback}</Fragment>;
    }

    return <Fragment>{children}</Fragment>;
}

