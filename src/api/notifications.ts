import type { NotificationItem } from '@/types/notification'

const mockNotifications: NotificationItem[] = [
    {
        id: 'document-riverside-photos',
        title: 'New Document Added',
        description: 'Project Photos.zip is now available for Riverside Tower, an archive of all November 2026 progress photos.',
        timeLabel: '3 days ago',
    },
    {
        id: 'photos-riverside',
        title: 'New Photos Added',
        description:
            '3 new progress photos were added for Riverside Tower, including curtain wall glazing and facade panel installation images.',
        timeLabel: '3 days ago',
    },
    {
        id: 'scan-processing-riverside',
        title: 'Scan Processing',
        description:
            'Level 03-Interior Scan for Riverside Tower was uploaded on November 28 and is currently being processed. You will be notified when it becomes available.',
        timeLabel: '3 days ago',
    },
    {
        id: 'scan-exterior-riverside',
        title: 'New Scan Uploaded',
        description: 'Exterior Scan for Riverside Tower covering the south and east facades has been published and is ready to view.',
        timeLabel: '3 days ago',
    },
    {
        id: 'scan-office-complex',
        title: 'New Scan Uploaded',
        description:
            'Lobby & Atrium Scan for Office Complex (Building A) is available, documenting finish quality ahead of the client walkthrough.',
        timeLabel: '3 days ago',
    },
    {
        id: 'document-riverside-photos-follow-up',
        title: 'New Document Added',
        description: 'Project Photos.zip is now available for Riverside Tower, an archive of all November 2026 progress photos.',
        timeLabel: '3 days ago',
    },
]

export const notificationApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((r) => setTimeout(r, 500))
        return {
            data: mockNotifications,
            meta: { page: 1, limit: 10, total: mockNotifications.length, totalPages: 1 },
        }
    },
}

// Synchronous exports for direct access (used by routes)
export function getNotifications(): NotificationItem[] {
    return mockNotifications
}
