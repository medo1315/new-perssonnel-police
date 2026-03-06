import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { route } from 'ziggy-js';
import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';

interface NotificationItem {
    id: number;
    type: 'warning' | 'info' | 'success' | 'error';
    title: string;
    message: string;
    read: boolean;
    category: string;
    created_at: string;
}

interface NotificationContextType {
    unreadCount: number;
    recent: NotificationItem[];
    refresh: () => Promise<void>;
    markAsRead: (id: number) => Promise<void>;
    markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const page = usePage<SharedData>();
    const { auth, globalNotifications } = page.props;

    const [unreadCount, setUnreadCount] = useState(globalNotifications?.unreadCount ?? 0);
    const [recent, setRecent] = useState<NotificationItem[]>(globalNotifications?.recent ?? []);

    const refresh = useCallback(async () => {
        if (!auth.user || !auth.permissions.includes('view-notifications')) return;

        try {
            const response = await axios.get(route('notifications.latest'), {
                params: { _t: Date.now() },
                headers: { 'Cache-Control': 'no-cache' }
            });
            setUnreadCount(response.data.unreadCount);
            setRecent(response.data.recent);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    }, [auth.user, auth.permissions]);

    const markAsRead = async (id: number) => {
        try {
            // Optimistic update
            setRecent(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));

            await axios.post(route('notifications.read', id));
            await refresh();
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
            // Revert on error
            refresh();
        }
    };

    const markAllAsRead = async () => {
        try {
            // Optimistic update
            setRecent(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);

            await axios.post(route('notifications.read-all'));
            await refresh();
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
            // Revert on error
            refresh();
        }
    };

    // Initial sync with page props
    useEffect(() => {
        if (globalNotifications) {
            setUnreadCount(globalNotifications.unreadCount);
            setRecent(globalNotifications.recent);
        }
    }, [globalNotifications]);

    // Refresh on page load
    useEffect(() => {
        refresh();
    }, [refresh]);

    // Background polling
    useEffect(() => {
        if (!auth.user || !auth.permissions.includes('view-notifications')) return;

        const interval = setInterval(() => {
            refresh();
        }, 15000); // 15 seconds

        return () => clearInterval(interval);
    }, [auth.user, auth.permissions, refresh]);

    return (
        <NotificationContext.Provider value={{ unreadCount, recent, refresh, markAsRead, markAllAsRead }}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
}
