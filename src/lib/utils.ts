/**
 * Utility functions for IITD BookShare
 */

// Get book cover URL from Open Library using ISBN
export function getOpenLibraryCover(isbn?: string | null): string | null {
    if (!isbn || isbn.trim() === '') return null
    return `https://covers.openlibrary.org/b/isbn/${isbn.trim()}-M.jpg`
}

// Get a deterministic color based on a string (for placeholder covers)
export function generatePlaceholderColor(title: string): string {
    const colors = [
        '#E74C3C', '#3498DB', '#2ECC71', '#9B59B6', '#F39C12',
        '#1ABC9C', '#E67E22', '#34495E', '#16A085', '#C0392B',
        '#2980B9', '#8E44AD', '#27AE60', '#D35400', '#2C3E50',
    ]
    let hash = 0
    for (let i = 0; i < title.length; i++) {
        hash = title.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
}

// Get initials from title for placeholder
export function getInitials(title: string): string {
    return title
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('')
}

// Format a date as "Jan 15, 2024"
export function formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    })
}

// Get days remaining until a due date
export function getDaysRemaining(dueDate: string | Date): number {
    const due = new Date(dueDate)
    const now = new Date()
    const diff = due.getTime() - now.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// Get color class based on days remaining
export function getDueDateColor(daysRemaining: number): string {
    if (daysRemaining < 0) return 'text-red-500'
    if (daysRemaining <= 5) return 'text-amber-500'
    return 'text-emerald-500'
}

// Get due date label
export function getDueDateLabel(daysRemaining: number): string {
    if (daysRemaining < 0) return `${Math.abs(daysRemaining)} days overdue`
    if (daysRemaining === 0) return 'Due today'
    if (daysRemaining === 1) return '1 day remaining'
    return `${daysRemaining} days remaining`
}

// Get condition badge color and label
export function getConditionBadge(condition: string): { color: string; label: string } {
    const badges: Record<string, { color: string; label: string }> = {
        new: { color: 'bg-emerald-100 text-emerald-800', label: 'New' },
        good: { color: 'bg-blue-100 text-blue-800', label: 'Good' },
        fair: { color: 'bg-amber-100 text-amber-800', label: 'Fair' },
        worn: { color: 'bg-red-100 text-red-800', label: 'Worn' },
    }
    return badges[condition] || { color: 'bg-gray-100 text-gray-800', label: condition }
}

// Get status badge
export function getStatusBadge(status: string): { color: string; label: string } {
    const badges: Record<string, { color: string; label: string }> = {
        available: { color: 'bg-emerald-100 text-emerald-800', label: 'Available' },
        lent: { color: 'bg-amber-100 text-amber-800', label: 'Currently Lent' },
        requested: { color: 'bg-blue-100 text-blue-800', label: 'Requested' },
        active: { color: 'bg-purple-100 text-purple-800', label: 'Active' },
        returned: { color: 'bg-gray-100 text-gray-800', label: 'Returned' },
        declined: { color: 'bg-red-100 text-red-800', label: 'Declined' },
    }
    return badges[status] || { color: 'bg-gray-100 text-gray-800', label: status }
}

// Department list for dropdowns
export const DEPARTMENTS = [
    'CS', 'EE', 'ME', 'CE', 'CH', 'TT', 'AM', 'BB', 'ES', 'MS', 'MT', 'PH', 'Other',
] as const

// Subject options for books
export const SUBJECTS = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Computer Science',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Chemical Engineering',
    'Textile Engineering',
    'Biotechnology',
    'Humanities',
    'Economics',
    'Management',
    'Other',
] as const
