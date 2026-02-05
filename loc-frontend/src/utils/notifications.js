/**
 * Notification Utility
 * Manages user notifications stored in localStorage
 */

const NOTIFICATIONS_KEY = 'user_notifications';

export function getNotifications(userId) {
    try {
        const all = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
        return all.filter(n => n.userId === userId);
    } catch {
        return [];
    }
}

export function addNotification(notification) {
    try {
        const all = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
        const newNotification = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            read: false,
            ...notification
        };
        all.push(newNotification);
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(all));
        return newNotification;
    } catch (err) {
        console.error('Failed to add notification:', err);
        return null;
    }
}

export function markAsRead(notificationId) {
    try {
        const all = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
        const updated = all.map(n =>
            n.id === notificationId ? { ...n, read: true } : n
        );
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    } catch (err) {
        console.error('Failed to mark notification as read:', err);
    }
}

export function deleteNotification(notificationId) {
    try {
        const all = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
        const filtered = all.filter(n => n.id !== notificationId);
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(filtered));
    } catch (err) {
        console.error('Failed to delete notification:', err);
    }
}

export function getUnreadCount(userId) {
    const notifications = getNotifications(userId);
    return notifications.filter(n => !n.read).length;
}

export function createInsufficientFundsNotification(buyerId, locId, locAmount, currentBalance) {
    const deficit = locAmount - currentBalance;
    return addNotification({
        userId: buyerId,
        type: 'insufficient_funds',
        locId,
        message: `Cannot issue ${locId}. Insufficient funds.`,
        details: {
            locAmount,
            currentBalance,
            deficit
        }
    });
}

export function updateNotification(notification) {
    try {
        const all = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
        const updated = all.map(n => 
            n.id === notification.id ? notification : n
        );
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    } catch (err) {
        console.error('Failed to update notification:', err);
    }
}
