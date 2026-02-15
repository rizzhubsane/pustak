'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import { formatDate, getDaysRemaining, getDueDateLabel } from '@/lib/utils'

interface BorrowItem {
    id: string; status: string; due_date: string | null; requested_at: string
    returned_at: string | null; notes: string | null
    books: { id: string; title: string; author: string } | null
    owner: { id: string; name: string; contact_number: string } | null
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    requested: { bg: 'rgba(245,158,11,0.15)', text: '#FCD34D', label: 'Requested' },
    active: { bg: 'rgba(16,185,129,0.15)', text: '#34D399', label: 'Active' },
    returned: { bg: 'rgba(59,130,246,0.15)', text: '#60A5FA', label: 'Returned' },
    declined: { bg: 'rgba(239,68,68,0.15)', text: '#F87171', label: 'Declined' },
}

const cardStyle: React.CSSProperties = {
    background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)',
    borderRadius: '14px', padding: '18px', transition: 'all 0.2s',
}

export default function MyBorrowsPage() {
    const supabase = getSupabaseBrowser()
    const [borrows, setBorrows] = useState<BorrowItem[]>([])
    const [loading, setLoading] = useState(true)
    const [tab, setTab] = useState<'active' | 'requested' | 'history'>('active')

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            const { data } = await supabase.from('borrows')
                .select(`id, status, due_date, requested_at, returned_at, notes, books:book_id(id, title, author), owner:owner_id(id, name, contact_number)`)
                .eq('borrower_id', user.id).order('requested_at', { ascending: false })
            setBorrows((data as unknown as BorrowItem[]) || [])
            setLoading(false)
        }
        load()
    }, [supabase])

    const filtered = borrows.filter(b => {
        if (tab === 'active') return b.status === 'active'
        if (tab === 'requested') return b.status === 'requested'
        return b.status === 'returned' || b.status === 'declined'
    })

    const tabs = [
        { key: 'active' as const, label: 'Active', icon: '📗', count: borrows.filter(b => b.status === 'active').length },
        { key: 'requested' as const, label: 'Pending', icon: '⏳', count: borrows.filter(b => b.status === 'requested').length },
        { key: 'history' as const, label: 'History', icon: '📜', count: borrows.filter(b => ['returned', 'declined'].includes(b.status)).length },
    ]

    return (
        <><Navbar />
            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8', marginBottom: '4px' }}>My Borrows</h1>
                    <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>Track your borrowing activity</p>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '4px', background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '14px', padding: '5px', marginBottom: '28px' }}>
                    {tabs.map(t => (
                        <button key={t.key} onClick={() => setTab(t.key)}
                            style={{
                                flex: 1, padding: '10px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 500,
                                border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                background: tab === t.key ? 'rgba(245,158,11,0.1)' : 'transparent',
                                color: tab === t.key ? '#F59E0B' : 'rgba(245,240,232,0.4)',
                            }}>
                            <span>{t.icon}</span> {t.label}
                            {t.count > 0 && (
                                <span style={{
                                    padding: '1px 6px', borderRadius: '10px', fontSize: '10px', fontWeight: 700,
                                    background: tab === t.key ? 'rgba(245,158,11,0.2)' : 'rgba(27,45,74,0.6)',
                                    color: tab === t.key ? '#F59E0B' : 'rgba(245,240,232,0.3)',
                                }}>{t.count}</span>
                            )}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {[1, 2, 3].map(i => <div key={i} style={{ height: '96px', borderRadius: '14px' }} className="skeleton" />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '16px' }}>
                        <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }}>
                            {tab === 'active' ? '📭' : tab === 'requested' ? '⏳' : '📜'}
                        </span>
                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>
                            {tab === 'active' ? 'No active borrows' : tab === 'requested' ? 'No pending requests' : 'No borrowing history'}
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {filtered.map(borrow => {
                            const badge = statusColors[borrow.status] || statusColors.requested
                            return (
                                <div key={borrow.id} style={cardStyle}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,158,11,0.3)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,45,74,0.7)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <Link href={`/books/${borrow.books?.id}`} style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px', textDecoration: 'none', transition: 'color 0.2s' }}
                                                onMouseEnter={e => { e.currentTarget.style.color = '#F59E0B' }}
                                                onMouseLeave={e => { e.currentTarget.style.color = '#F5F0E8' }}>
                                                {borrow.books?.title}
                                            </Link>
                                            <p style={{ color: 'rgba(245,240,232,0.35)', fontSize: '13px', marginTop: '2px' }}>{borrow.books?.author}</p>
                                            <p style={{ color: 'rgba(245,240,232,0.35)', fontSize: '12px', marginTop: '8px' }}>
                                                Owner: <Link href={`/users/${borrow.owner?.id}`} style={{ color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>{borrow.owner?.name}</Link>
                                            </p>
                                            {borrow.status === 'active' && borrow.owner?.contact_number && (
                                                <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '12px', marginTop: '4px' }}>📞 Owner&apos;s contact: <strong>{borrow.owner.contact_number}</strong></p>
                                            )}
                                            {borrow.due_date && borrow.status === 'active' && (
                                                <p style={{ fontSize: '12px', marginTop: '8px', fontWeight: 500, color: getDaysRemaining(borrow.due_date) < 3 ? '#F87171' : '#FCD34D' }}>
                                                    ⏰ {getDueDateLabel(getDaysRemaining(borrow.due_date))}
                                                </p>
                                            )}
                                            {borrow.notes && <p style={{ color: 'rgba(245,240,232,0.25)', fontSize: '12px', marginTop: '8px', fontStyle: 'italic' }}>&quot;{borrow.notes}&quot;</p>}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                                            <span style={{ padding: '4px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 500, background: badge.bg, color: badge.text }}>{badge.label}</span>
                                            <span style={{ color: 'rgba(245,240,232,0.25)', fontSize: '11px' }}>{formatDate(borrow.requested_at)}</span>
                                            {borrow.status === 'active' && (
                                                <Link href={`/messages/${borrow.id}`} style={{
                                                    fontSize: '12px', color: 'rgba(245,158,11,0.8)', fontWeight: 500,
                                                    padding: '4px 10px', borderRadius: '8px', background: 'rgba(245,158,11,0.05)',
                                                    textDecoration: 'none', transition: 'all 0.2s',
                                                }}>💬 Message</Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </main></>
    )
}
