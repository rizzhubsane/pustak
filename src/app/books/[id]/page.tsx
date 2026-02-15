'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import { getOpenLibraryCover, generatePlaceholderColor, getInitials, formatDate, getDaysRemaining, getDueDateLabel } from '@/lib/utils'
import toast from 'react-hot-toast'

interface BookDetail {
    id: string; title: string; author: string; isbn: string | null; cover_url: string | null
    condition: string; status: string; subject: string | null; edition: string | null
    description: string | null; created_at: string; owner_id: string
    owner: { id: string; name: string; department: string | null; hostel: string | null; contact_number: string } | null
}

interface BorrowRecord {
    id: string; status: string; due_date: string | null; requested_at: string
    returned_at: string | null; notes: string | null
    borrower: { id: string; name: string; contact_number: string } | null
    owner: { id: string; name: string; contact_number: string } | null
}

// Inline style helpers
const cardStyle: React.CSSProperties = {
    background: 'rgba(19, 32, 57, 0.7)',
    border: '1px solid rgba(27, 45, 74, 0.7)',
    borderRadius: '16px',
    padding: '20px',
}

const badgeStyle = (bg: string, text: string): React.CSSProperties => ({
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: 600,
    background: bg,
    color: text,
})

const conditionColors: Record<string, { bg: string; text: string; label: string }> = {
    new: { bg: 'rgba(16,185,129,0.15)', text: '#34D399', label: '✨ New' },
    like_new: { bg: 'rgba(52,211,153,0.15)', text: '#34D399', label: '👌 Like New' },
    good: { bg: 'rgba(59,130,246,0.15)', text: '#60A5FA', label: '👍 Good' },
    fair: { bg: 'rgba(245,158,11,0.15)', text: '#FCD34D', label: '📖 Fair' },
    poor: { bg: 'rgba(239,68,68,0.15)', text: '#F87171', label: '⚠️ Poor' },
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    available: { bg: 'rgba(16,185,129,0.15)', text: '#34D399', label: 'Available' },
    lent: { bg: 'rgba(245,158,11,0.15)', text: '#FCD34D', label: 'Currently Lent' },
    unavailable: { bg: 'rgba(239,68,68,0.15)', text: '#F87171', label: 'Unavailable' },
}

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    background: 'rgba(10, 22, 40, 0.8)',
    border: '1px solid rgba(27, 45, 74, 0.8)',
    borderRadius: '12px',
    color: '#F5F0E8',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
}

const btnPrimary: React.CSSProperties = {
    padding: '12px 20px',
    background: '#F59E0B',
    color: '#0A1628',
    fontWeight: 700,
    fontSize: '14px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s',
}

const btnSecondary: React.CSSProperties = {
    padding: '12px 20px',
    background: 'rgba(27, 45, 74, 0.6)',
    color: '#F5F0E8',
    fontWeight: 600,
    fontSize: '14px',
    borderRadius: '12px',
    border: '1px solid rgba(27, 45, 74, 0.8)',
    cursor: 'pointer',
    transition: 'all 0.2s',
}

export default function BookDetailPage() {
    const params = useParams()
    const router = useRouter()
    const supabase = getSupabaseBrowser()
    const [book, setBook] = useState<BookDetail | null>(null)
    const [borrows, setBorrows] = useState<BorrowRecord[]>([])
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [showRequestModal, setShowRequestModal] = useState(false)
    const [requestForm, setRequestForm] = useState({ due_date: '', notes: '' })
    const [requestLoading, setRequestLoading] = useState(false)
    const [imgError, setImgError] = useState(false)

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser()
            setCurrentUserId(user?.id || null)
            const { data: bookData } = await supabase
                .from('books')
                .select(`id, title, author, isbn, cover_url, condition, status, subject, edition, description, created_at, owner_id, owner:owner_id(id, name, department, hostel, contact_number)`)
                .eq('id', params.id as string)
                .single()
            setBook(bookData as unknown as BookDetail)
            if (bookData && user) {
                const { data: borrowData } = await supabase
                    .from('borrows')
                    .select(`id, status, due_date, requested_at, returned_at, notes, borrower:borrower_id(id, name, contact_number), owner:owner_id(id, name, contact_number)`)
                    .eq('book_id', bookData.id)
                    .order('requested_at', { ascending: false })
                setBorrows((borrowData as unknown as BorrowRecord[]) || [])
            }
            setLoading(false)
        }
        load()
    }, [supabase, params.id])

    const isOwner = currentUserId === book?.owner_id
    const coverSrc = book?.cover_url || getOpenLibraryCover(book?.isbn)
    const cond = book ? conditionColors[book.condition] || conditionColors.good : null
    const stat = book ? statusColors[book.status] || statusColors.available : null

    const handleRequest = async () => {
        if (!requestForm.due_date) { toast.error('Please select a desired due date'); return }
        setRequestLoading(true)
        const { error } = await supabase.from('borrows').insert({
            book_id: book!.id, borrower_id: currentUserId!, owner_id: book!.owner_id,
            notes: requestForm.notes.trim() || null, due_date: requestForm.due_date,
        })
        if (error) { toast.error(error.message) }
        else { toast.success('Borrow request sent! 🎉'); setShowRequestModal(false); router.refresh(); window.location.reload() }
        setRequestLoading(false)
    }

    const handleAccept = async (borrowId: string, dueDate: string) => {
        if (!dueDate) { toast.error('Please set a due date'); return }
        const { error } = await supabase.from('borrows').update({ status: 'active', due_date: dueDate }).eq('id', borrowId)
        if (!error) { await supabase.from('books').update({ status: 'lent' }).eq('id', book!.id); toast.success('Request accepted! 🤝'); window.location.reload() }
    }

    const handleDecline = async (borrowId: string) => {
        await supabase.from('borrows').update({ status: 'declined' }).eq('id', borrowId)
        toast.success('Request declined'); window.location.reload()
    }

    const handleReturn = async (borrowId: string) => {
        await supabase.from('borrows').update({ status: 'returned', returned_at: new Date().toISOString() }).eq('id', borrowId)
        await supabase.from('books').update({ status: 'available' }).eq('id', book!.id)
        toast.success('Book marked as returned! ✅'); window.location.reload()
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px' }}>
                        <div style={{ aspectRatio: '3/4', borderRadius: '16px' }} className="skeleton" />
                        <div>
                            <div style={{ height: '32px', borderRadius: '8px', width: '75%', marginBottom: '12px' }} className="skeleton" />
                            <div style={{ height: '20px', borderRadius: '8px', width: '50%', marginBottom: '16px' }} className="skeleton" />
                            <div style={{ height: '16px', borderRadius: '8px', width: '100%', marginBottom: '8px' }} className="skeleton" />
                            <div style={{ height: '16px', borderRadius: '8px', width: '66%' }} className="skeleton" />
                        </div>
                    </div>
                </main>
            </>
        )
    }

    if (!book) {
        return (
            <>
                <Navbar />
                <main style={{ maxWidth: '900px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
                    <span style={{ fontSize: '64px', display: 'block', marginBottom: '16px' }}>📕</span>
                    <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '24px', color: '#F5F0E8', marginBottom: '8px' }}>Book Not Found</h1>
                    <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '14px', marginBottom: '24px' }}>This book may have been removed</p>
                    <Link href="/books" style={{ color: '#F59E0B', fontSize: '14px', textDecoration: 'none' }}>← Back to Browse</Link>
                </main>
            </>
        )
    }

    return (
        <>
            <Navbar />
            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
                <Link href="/books" style={{ fontSize: '14px', color: 'rgba(245,240,232,0.4)', textDecoration: 'none', display: 'inline-block', marginBottom: '24px', transition: 'color 0.2s' }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'rgba(245,240,232,0.7)' }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'rgba(245,240,232,0.4)' }}
                >← Back to Browse</Link>

                <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '36px' }}>
                    {/* Cover */}
                    <div>
                        <div style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.3)', position: 'sticky', top: '96px' }}>
                            {coverSrc && !imgError ? (
                                <img src={coverSrc} alt={book.title} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }}
                                    onError={() => setImgError(true)} />
                            ) : (
                                <div style={{ width: '100%', aspectRatio: '3/4', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: generatePlaceholderColor(book.title) }}>
                                    <span style={{ fontSize: '56px', fontFamily: "'Syne', sans-serif", fontWeight: 700, color: 'rgba(255,255,255,0.9)', textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                                        {getInitials(book.title)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Details */}
                    <div>
                        {/* Title + Status */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8', marginBottom: '4px', lineHeight: 1.2 }}>{book.title}</h1>
                                <p style={{ color: 'rgba(245,240,232,0.6)', fontSize: '18px' }}>{book.author}</p>
                            </div>
                            {stat && (
                                <span style={{ ...badgeStyle(stat.bg, stat.text), flexShrink: 0, fontSize: '13px', padding: '6px 14px', borderRadius: '20px' }}>
                                    {stat.label}
                                </span>
                            )}
                        </div>

                        {/* Badges */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
                            {cond && <span style={badgeStyle(cond.bg, cond.text)}>{cond.label} condition</span>}
                            {book.subject && <span style={badgeStyle('rgba(245,240,232,0.05)', 'rgba(245,240,232,0.6)')}>{book.subject}</span>}
                            {book.edition && <span style={badgeStyle('rgba(245,240,232,0.05)', 'rgba(245,240,232,0.6)')}>{book.edition}</span>}
                            {book.isbn && <span style={badgeStyle('rgba(245,240,232,0.05)', 'rgba(245,240,232,0.4)')}>ISBN: {book.isbn}</span>}
                        </div>

                        {/* Description */}
                        {book.description && (
                            <div style={{ marginBottom: '24px' }}>
                                <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '14px', color: 'rgba(245,240,232,0.7)', marginBottom: '8px' }}>Description</h3>
                                <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '14px', lineHeight: 1.7 }}>{book.description}</p>
                            </div>
                        )}

                        {/* Owner */}
                        <div style={{ ...cardStyle, marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '11px', color: 'rgba(245,240,232,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Listed by</h3>
                            <Link href={`/users/${book.owner?.id}`} style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', padding: '8px', margin: '-8px', borderRadius: '12px', transition: 'background 0.15s' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(27,45,74,0.5)' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
                                <div style={{
                                    width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(245,158,11,0.2)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B',
                                    fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '16px',
                                }}>
                                    {book.owner?.name?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                    <p style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px' }}>{book.owner?.name}</p>
                                    <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '12px', marginTop: '2px' }}>
                                        {[book.owner?.department, book.owner?.hostel].filter(Boolean).join(' • ') || 'IIT Delhi'}
                                    </p>
                                </div>
                            </Link>
                            <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px', marginTop: '12px' }}>Listed on {formatDate(book.created_at)}</p>
                        </div>

                        {/* Request Button */}
                        {!isOwner && book.status === 'available' && (
                            <button
                                onClick={() => setShowRequestModal(true)}
                                style={{ ...btnPrimary, width: '100%', padding: '14px', fontSize: '15px', marginBottom: '24px', boxShadow: '0 4px 16px rgba(245,158,11,0.2)' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#D97706' }}
                                onMouseLeave={e => { e.currentTarget.style.background = '#F59E0B' }}
                            >
                                Request to Borrow 🤝
                            </button>
                        )}

                        {/* Owner Management */}
                        {isOwner && (
                            <div style={{ marginTop: '24px' }}>
                                <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '18px', color: '#F5F0E8', marginBottom: '16px' }}>Manage Requests</h3>
                                {borrows.filter(b => b.status === 'requested').length === 0 && borrows.filter(b => b.status === 'active').length === 0 ? (
                                    <p style={{ ...cardStyle, color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>No pending requests</p>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {borrows.filter(b => b.status === 'requested').map(borrow => (
                                            <div key={borrow.id} style={cardStyle}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                    <div>
                                                        <p style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px' }}>{borrow.borrower?.name} wants to borrow</p>
                                                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '12px', marginTop: '4px' }}>{formatDate(borrow.requested_at)}</p>
                                                        {borrow.notes && <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '12px', marginTop: '8px', fontStyle: 'italic' }}>&quot;{borrow.notes}&quot;</p>}
                                                    </div>
                                                    <span style={badgeStyle('rgba(59,130,246,0.15)', '#60A5FA')}>Pending</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <input type="date" defaultValue={borrow.due_date || ''} id={`due-${borrow.id}`} style={{ ...inputStyle, flex: 1 }} />
                                                    <button onClick={() => { const input = document.getElementById(`due-${borrow.id}`) as HTMLInputElement; handleAccept(borrow.id, input.value) }}
                                                        style={{ padding: '10px 16px', background: '#10B981', color: 'white', fontSize: '13px', fontWeight: 600, borderRadius: '10px', border: 'none', cursor: 'pointer' }}>Accept</button>
                                                    <button onClick={() => handleDecline(borrow.id)}
                                                        style={{ padding: '10px 16px', background: 'rgba(239,68,68,0.15)', color: '#F87171', fontSize: '13px', fontWeight: 600, borderRadius: '10px', border: 'none', cursor: 'pointer' }}>Decline</button>
                                                </div>
                                            </div>
                                        ))}
                                        {borrows.filter(b => b.status === 'active').map(borrow => (
                                            <div key={borrow.id} style={{ ...cardStyle, borderColor: 'rgba(16,185,129,0.25)' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                    <div>
                                                        <p style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px' }}>Lent to {borrow.borrower?.name}</p>
                                                        {borrow.due_date && (
                                                            <p style={{ fontSize: '12px', marginTop: '4px', color: getDaysRemaining(borrow.due_date) < 3 ? '#F87171' : '#FCD34D' }}>
                                                                ⏰ {getDueDateLabel(getDaysRemaining(borrow.due_date))} (Due: {formatDate(borrow.due_date)})
                                                            </p>
                                                        )}
                                                        <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '12px', marginTop: '4px' }}>📞 Borrower&apos;s contact: {borrow.borrower?.contact_number}</p>
                                                    </div>
                                                    <span style={badgeStyle('rgba(168,85,247,0.15)', '#C084FC')}>Active</span>
                                                </div>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button onClick={() => handleReturn(borrow.id)}
                                                        style={{ padding: '10px 16px', background: '#10B981', color: 'white', fontSize: '13px', fontWeight: 600, borderRadius: '10px', border: 'none', cursor: 'pointer' }}>
                                                        Mark as Returned ✅
                                                    </button>
                                                    <Link href={`/messages/${borrow.id}`}
                                                        style={{ padding: '10px 16px', background: 'rgba(27,45,74,0.6)', color: '#F5F0E8', fontSize: '13px', fontWeight: 600, borderRadius: '10px', textDecoration: 'none' }}>
                                                        Message 💬
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Request Modal */}
                {showRequestModal && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
                        <div style={{ background: 'rgba(19, 32, 57, 0.95)', border: '1px solid rgba(27, 45, 74, 0.7)', borderRadius: '20px', maxWidth: '440px', width: '100%', padding: '28px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
                            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '20px', color: '#F5F0E8', marginBottom: '8px' }}>Request to Borrow</h3>
                            <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '14px', marginBottom: '24px' }}>{book.title} by {book.author}</p>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'rgba(245,240,232,0.7)', marginBottom: '8px' }}>
                                    Desired Due Date <span style={{ color: '#F87171' }}>*</span>
                                </label>
                                <input type="date" value={requestForm.due_date}
                                    onChange={e => setRequestForm({ ...requestForm, due_date: e.target.value })}
                                    min={new Date().toISOString().split('T')[0]}
                                    style={inputStyle}
                                    onFocus={e => { e.target.style.borderColor = '#F59E0B' }}
                                    onBlur={e => { e.target.style.borderColor = 'rgba(27, 45, 74, 0.8)' }}
                                />
                            </div>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'rgba(245,240,232,0.7)', marginBottom: '8px' }}>
                                    Message to Owner <span style={{ color: 'rgba(245,240,232,0.3)' }}>(optional)</span>
                                </label>
                                <textarea
                                    value={requestForm.notes}
                                    onChange={e => setRequestForm({ ...requestForm, notes: e.target.value })}
                                    placeholder="e.g. I need this for my mid-semester exam..."
                                    rows={3}
                                    style={{ ...inputStyle, resize: 'none' }}
                                    onFocus={e => { e.target.style.borderColor = '#F59E0B' }}
                                    onBlur={e => { e.target.style.borderColor = 'rgba(27, 45, 74, 0.8)' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button onClick={() => setShowRequestModal(false)} style={{ ...btnSecondary, flex: 1 }}>Cancel</button>
                                <button onClick={handleRequest} disabled={requestLoading}
                                    style={{ ...btnPrimary, flex: 1, opacity: requestLoading ? 0.6 : 1 }}>
                                    {requestLoading ? 'Sending...' : 'Send Request'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </>
    )
}
