'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'

interface UserProfile {
    id: string
    name: string
    email: string
}

interface BorrowActivity {
    id: string
    status: string
    due_date: string | null
    requested_at: string
    notes: string | null
    books: { id: string; title: string; author: string } | null
    borrower: { id: string; name: string } | null
    owner: { id: string; name: string } | null
}

interface WishlistMatch {
    wishlist_title: string
    book_id: string
    book_title: string
    book_author: string
}

export default function DashboardPage() {
    const supabase = getSupabaseBrowser()
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [stats, setStats] = useState({ listed: 0, lending: 0, borrowing: 0 })
    const [activity, setActivity] = useState<BorrowActivity[]>([])
    const [wishlistMatches, setWishlistMatches] = useState<WishlistMatch[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadDashboard() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const { data: profileData } = await supabase
                .from('users')
                .select('id, name, email')
                .eq('id', user.id)
                .single()
            setProfile(profileData)

            const [listedRes, lendingRes, borrowingRes] = await Promise.all([
                supabase.from('books').select('id', { count: 'exact', head: true }).eq('owner_id', user.id),
                supabase.from('borrows').select('id', { count: 'exact', head: true }).eq('owner_id', user.id).eq('status', 'active'),
                supabase.from('borrows').select('id', { count: 'exact', head: true }).eq('borrower_id', user.id).eq('status', 'active'),
            ])
            setStats({
                listed: listedRes.count || 0,
                lending: lendingRes.count || 0,
                borrowing: borrowingRes.count || 0,
            })

            const { data: activityData } = await supabase
                .from('borrows')
                .select(`
                    id, status, due_date, requested_at, notes,
                    books:book_id(id, title, author),
                    borrower:borrower_id(id, name),
                    owner:owner_id(id, name)
                `)
                .or(`owner_id.eq.${user.id},borrower_id.eq.${user.id}`)
                .in('status', ['requested', 'active'])
                .order('requested_at', { ascending: false })
                .limit(10)

            setActivity((activityData as unknown as BorrowActivity[]) || [])

            const { data: wishlistData } = await supabase
                .from('wishlists')
                .select('title, subject')
                .eq('user_id', user.id)
                .eq('is_fulfilled', false)

            if (wishlistData && wishlistData.length > 0) {
                const matches: WishlistMatch[] = []
                for (const item of wishlistData) {
                    const { data: matchedBooks } = await supabase
                        .from('books')
                        .select('id, title, author')
                        .eq('status', 'available')
                        .ilike('title', `%${item.title}%`)
                        .limit(3)
                    if (matchedBooks) {
                        matchedBooks.forEach((book: { id: string; title: string; author: string }) => {
                            matches.push({
                                wishlist_title: item.title,
                                book_id: book.id,
                                book_title: book.title,
                                book_author: book.author,
                            })
                        })
                    }
                }
                setWishlistMatches(matches)
            }

            setLoading(false)
        }
        loadDashboard()
    }, [supabase])

    const getGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Good Morning'
        if (hour < 17) return 'Good Afternoon'
        return 'Good Evening'
    }

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    }

    // Styles
    const cardStyle: React.CSSProperties = {
        background: 'rgba(19, 32, 57, 0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(27, 45, 74, 0.7)',
        borderRadius: '16px',
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
                    <div style={{ height: '40px', background: 'rgba(19,32,57,0.6)', borderRadius: '8px', width: '250px', marginBottom: '8px' }} className="skeleton" />
                    <div style={{ height: '20px', background: 'rgba(19,32,57,0.6)', borderRadius: '8px', width: '160px', marginBottom: '32px' }} className="skeleton" />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
                        {[1, 2, 3].map((i) => <div key={i} style={{ height: '140px', borderRadius: '16px' }} className="skeleton" />)}
                    </div>
                </main>
            </>
        )
    }

    const statCards = [
        { icon: '📚', label: 'Books Listed', value: stats.listed, color: 'rgba(59, 130, 246, 0.15)', borderColor: 'rgba(59, 130, 246, 0.25)' },
        { icon: '📤', label: 'Currently Lending', value: stats.lending, color: 'rgba(245, 158, 11, 0.15)', borderColor: 'rgba(245, 158, 11, 0.25)' },
        { icon: '📥', label: 'Currently Borrowing', value: stats.borrowing, color: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.25)' },
    ]

    return (
        <>
            <Navbar />
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
                {/* Greeting */}
                <div style={{ marginBottom: '32px' }}>
                    <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>
                        {getGreeting()}
                    </p>
                    <h1
                        style={{
                            fontFamily: "'Syne', sans-serif",
                            fontWeight: 700,
                            fontSize: '32px',
                            color: '#F5F0E8',
                        }}
                    >
                        {profile?.name?.split(' ')[0]} 👋
                    </h1>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
                    {statCards.map((stat) => (
                        <div
                            key={stat.label}
                            style={{
                                position: 'relative',
                                borderRadius: '16px',
                                border: `1px solid ${stat.borderColor}`,
                                overflow: 'hidden',
                                padding: '24px',
                                transition: 'transform 0.3s, box-shadow 0.3s',
                                cursor: 'default',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.2)' }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none' }}
                        >
                            {/* Background gradient */}
                            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${stat.color}, transparent)` }} />
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <span style={{ fontSize: '24px', display: 'block', marginBottom: '8px' }}>{stat.icon}</span>
                                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '36px', color: '#F5F0E8', marginTop: '4px' }}>
                                    {stat.value}
                                </div>
                                <div style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px', marginTop: '4px' }}>
                                    {stat.label}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '40px' }}>
                    <Link
                        href="/books/new"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '14px 24px',
                            background: '#F59E0B',
                            color: '#0A1628',
                            fontWeight: 700,
                            fontSize: '15px',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            transition: 'all 0.2s',
                            boxShadow: '0 4px 16px rgba(245,158,11,0.2)',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#D97706'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#F59E0B'; e.currentTarget.style.transform = 'translateY(0)' }}
                    >
                        <span>📝</span> List a Book
                    </Link>
                    <Link
                        href="/books"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '14px 24px',
                            ...cardStyle,
                            color: '#F5F0E8',
                            fontWeight: 600,
                            fontSize: '15px',
                            textDecoration: 'none',
                            transition: 'all 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,158,11,0.3)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,45,74,0.7)'; e.currentTarget.style.transform = 'translateY(0)' }}
                    >
                        <span>🔍</span> Find a Book
                    </Link>
                </div>

                {/* Wishlist Matches */}
                {wishlistMatches.length > 0 && (
                    <div style={{ marginBottom: '40px' }}>
                        <h2
                            style={{
                                fontFamily: "'Syne', sans-serif",
                                fontWeight: 700,
                                fontSize: '20px',
                                color: '#F5F0E8',
                                marginBottom: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                            }}
                        >
                            <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>🎯</span>
                            Wishlist Matches
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {wishlistMatches.map((match, i) => (
                                <Link
                                    key={i}
                                    href={`/books/${match.book_id}`}
                                    style={{
                                        ...cardStyle,
                                        borderColor: 'rgba(16,185,129,0.2)',
                                        padding: '16px',
                                        textDecoration: 'none',
                                        transition: 'all 0.2s',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(16,185,129,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(16,185,129,0.2)'; e.currentTarget.style.transform = 'translateY(0)' }}
                                >
                                    <div>
                                        <p style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px' }}>
                                            Your wishlist item &quot;{match.wishlist_title}&quot; has a match!
                                        </p>
                                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px', marginTop: '4px' }}>
                                            📖 {match.book_title} by {match.book_author}
                                        </p>
                                    </div>
                                    <span style={{ color: '#34D399', fontSize: '12px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', background: 'rgba(16,185,129,0.1)' }}>View →</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recent Activity */}
                <div>
                    <h2
                        style={{
                            fontFamily: "'Syne', sans-serif",
                            fontWeight: 700,
                            fontSize: '20px',
                            color: '#F5F0E8',
                            marginBottom: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                        }}
                    >
                        <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(245,240,232,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>📋</span>
                        Recent Activity
                    </h2>
                    {activity.length === 0 ? (
                        <div
                            style={{
                                ...cardStyle,
                                padding: '48px',
                                textAlign: 'center',
                            }}
                        >
                            <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>📭</span>
                            <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>No recent activity. Start by listing or borrowing a book!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {activity.map((item) => {
                                const isOwner = item.owner?.id === profile?.id
                                const statusColors: Record<string, { bg: string; text: string; label: string }> = {
                                    requested: { bg: 'rgba(245,158,11,0.1)', text: '#FCD34D', label: 'Requested' },
                                    active: { bg: 'rgba(16,185,129,0.1)', text: '#34D399', label: 'Active' },
                                    returned: { bg: 'rgba(59,130,246,0.1)', text: '#60A5FA', label: 'Returned' },
                                }
                                const badge = statusColors[item.status] || { bg: 'rgba(245,240,232,0.05)', text: 'rgba(245,240,232,0.5)', label: item.status }

                                return (
                                    <Link
                                        key={item.id}
                                        href={`/books/${item.books?.id}`}
                                        style={{
                                            ...cardStyle,
                                            padding: '16px',
                                            textDecoration: 'none',
                                            transition: 'all 0.2s',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            gap: '16px',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,158,11,0.3)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,45,74,0.7)'; e.currentTarget.style.transform = 'translateY(0)' }}
                                    >
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {item.books?.title}
                                            </p>
                                            <p style={{ color: 'rgba(245,240,232,0.35)', fontSize: '13px', marginTop: '4px' }}>
                                                {isOwner
                                                    ? `📥 ${item.borrower?.name} wants to borrow`
                                                    : `📤 Requested from ${item.owner?.name}`}
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                                            <span style={{ padding: '3px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 500, background: badge.bg, color: badge.text }}>
                                                {badge.label}
                                            </span>
                                            <span style={{ color: 'rgba(245,240,232,0.25)', fontSize: '11px' }}>{formatDate(item.requested_at)}</span>
                                        </div>
                                    </Link>
                                )
                            })}
                        </div>
                    )}
                </div>
            </main>
        </>
    )
}
