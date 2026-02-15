'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import { SUBJECTS, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface WishlistItem {
    id: string; title: string; author: string | null; subject: string | null
    notes: string | null; is_fulfilled: boolean; created_at: string; user_id: string
    user?: { name: string } | null
}

const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', background: 'rgba(10,22,40,0.8)',
    border: '1px solid rgba(27,45,74,0.8)', borderRadius: '12px', color: '#F5F0E8',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
}

const cardStyle: React.CSSProperties = {
    background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)',
    borderRadius: '14px', padding: '16px', transition: 'all 0.2s',
}

export default function WishlistPage() {
    const supabase = getSupabaseBrowser()
    const [myWishlist, setMyWishlist] = useState<WishlistItem[]>([])
    const [communityWishlist, setCommunityWishlist] = useState<WishlistItem[]>([])
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [form, setForm] = useState({ title: '', author: '', subject: '', notes: '' })
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            setCurrentUserId(user.id)
            const [myRes, communityRes] = await Promise.all([
                supabase.from('wishlists').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
                supabase.from('wishlists').select('*, user:user_id(name)').neq('user_id', user.id).eq('is_fulfilled', false).order('created_at', { ascending: false }).limit(50),
            ])
            setMyWishlist(myRes.data || [])
            setCommunityWishlist((communityRes.data as unknown as WishlistItem[]) || [])
            setLoading(false)
        }
        load()
    }, [supabase])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!form.title.trim()) return
        setSubmitting(true)
        const { error } = await supabase.from('wishlists').insert({
            user_id: currentUserId!, title: form.title.trim(), author: form.author.trim() || null,
            subject: form.subject || null, notes: form.notes.trim() || null,
        })
        if (error) toast.error(error.message)
        else { toast.success('Added to wishlist! ⭐'); setForm({ title: '', author: '', subject: '', notes: '' }); window.location.reload() }
        setSubmitting(false)
    }

    const handleDelete = async (id: string) => {
        await supabase.from('wishlists').delete().eq('id', id)
        setMyWishlist(myWishlist.filter(w => w.id !== id))
        toast.success('Removed from wishlist')
    }

    const focus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = '#F59E0B' }
    const blur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = 'rgba(27,45,74,0.8)' }

    return (
        <><Navbar />
            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8', marginBottom: '4px' }}>Wishlist</h1>
                    <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>Post books you&apos;re looking for — someone might have them!</p>
                </div>

                {/* Add Form */}
                <div style={{ background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '20px', padding: '24px', marginBottom: '36px' }}>
                    <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '16px', color: '#F5F0E8', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>📝</span>
                        Post a Wish
                    </h2>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                            <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                placeholder="Book title *" style={inputStyle} onFocus={focus} onBlur={blur} />
                            <input type="text" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })}
                                placeholder="Author (optional)" style={inputStyle} onFocus={focus} onBlur={blur} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                                style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focus as React.FocusEventHandler<HTMLSelectElement>} onBlur={blur as React.FocusEventHandler<HTMLSelectElement>}>
                                <option value="">Subject (optional)</option>
                                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <input type="text" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                                placeholder="Any notes (optional)" style={inputStyle} onFocus={focus} onBlur={blur} />
                        </div>
                        <button type="submit" disabled={submitting} style={{
                            padding: '10px 24px', background: '#F59E0B', color: '#0A1628', fontWeight: 700, fontSize: '13px',
                            borderRadius: '12px', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer',
                            opacity: submitting ? 0.6 : 1, boxShadow: '0 4px 12px rgba(245,158,11,0.2)',
                        }}>{submitting ? 'Adding...' : 'Add to Wishlist ⭐'}</button>
                    </form>
                </div>

                {/* My Wishlist */}
                <div style={{ marginBottom: '36px' }}>
                    <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '20px', color: '#F5F0E8', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>⭐</span>
                        My Wishlist
                    </h2>
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[1, 2].map(i => <div key={i} style={{ height: '64px', borderRadius: '12px' }} className="skeleton" />)}
                        </div>
                    ) : myWishlist.length === 0 ? (
                        <p style={{ ...cardStyle, color: 'rgba(245,240,232,0.3)', fontSize: '14px', textAlign: 'center' }}>
                            Your wishlist is empty. Post a book you&apos;re looking for above!
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {myWishlist.map(item => (
                                <div key={item.id} style={{ ...cardStyle, opacity: item.is_fulfilled ? 0.4 : 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                                        <div>
                                            <p style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px' }}>{item.is_fulfilled && '✅ '}{item.title}</p>
                                            {item.author && <p style={{ color: 'rgba(245,240,232,0.35)', fontSize: '12px', marginTop: '2px' }}>{item.author}</p>}
                                            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                                                {item.subject && <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '11px', background: 'rgba(245,240,232,0.03)', color: 'rgba(245,240,232,0.35)', border: '1px solid rgba(27,45,74,0.5)' }}>{item.subject}</span>}
                                                <span style={{ color: 'rgba(245,240,232,0.25)', fontSize: '11px' }}>{formatDate(item.created_at)}</span>
                                            </div>
                                        </div>
                                        <button onClick={() => handleDelete(item.id)} style={{
                                            color: 'rgba(248,113,113,0.5)', fontSize: '12px', background: 'transparent',
                                            border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: '6px', transition: 'all 0.2s',
                                        }}
                                            onMouseEnter={e => { e.currentTarget.style.color = '#F87171'; e.currentTarget.style.background = 'rgba(239,68,68,0.05)' }}
                                            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(248,113,113,0.5)'; e.currentTarget.style.background = 'transparent' }}>
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Community Wishlist */}
                <div>
                    <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '20px', color: '#F5F0E8', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>🌍</span>
                        Community Wishlist
                    </h2>
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[1, 2, 3].map(i => <div key={i} style={{ height: '64px', borderRadius: '12px' }} className="skeleton" />)}
                        </div>
                    ) : communityWishlist.length === 0 ? (
                        <p style={{ ...cardStyle, color: 'rgba(245,240,232,0.3)', fontSize: '14px', textAlign: 'center' }}>
                            No one has posted any wishes yet
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {communityWishlist.map(item => (
                                <div key={item.id} style={cardStyle}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,158,11,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,45,74,0.7)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                                        <div>
                                            <p style={{ color: '#F5F0E8', fontWeight: 500, fontSize: '14px' }}>{item.title}</p>
                                            {item.author && <p style={{ color: 'rgba(245,240,232,0.35)', fontSize: '12px', marginTop: '2px' }}>{item.author}</p>}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(245,240,232,0.2), rgba(245,240,232,0.05))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: 'rgba(245,240,232,0.5)', fontWeight: 700 }}>
                                                        {item.user?.name?.[0]?.toUpperCase() || '?'}
                                                    </div>
                                                    <span style={{ color: 'rgba(245,240,232,0.25)', fontSize: '11px' }}>{item.user?.name || 'Unknown'}</span>
                                                </div>
                                                {item.subject && <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '11px', background: 'rgba(245,240,232,0.03)', color: 'rgba(245,240,232,0.35)', border: '1px solid rgba(27,45,74,0.5)' }}>{item.subject}</span>}
                                            </div>
                                            {item.notes && <p style={{ color: 'rgba(245,240,232,0.2)', fontSize: '12px', marginTop: '8px', fontStyle: 'italic' }}>&quot;{item.notes}&quot;</p>}
                                        </div>
                                        <Link href="/books/new" style={{
                                            fontSize: '12px', color: 'rgba(245,158,11,0.7)', fontWeight: 500, whiteSpace: 'nowrap',
                                            padding: '4px 10px', borderRadius: '8px', background: 'rgba(245,158,11,0.05)',
                                            textDecoration: 'none', alignSelf: 'flex-start', transition: 'all 0.2s',
                                        }}
                                            onMouseEnter={e => { e.currentTarget.style.color = '#F59E0B'; e.currentTarget.style.background = 'rgba(245,158,11,0.1)' }}
                                            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(245,158,11,0.7)'; e.currentTarget.style.background = 'rgba(245,158,11,0.05)' }}>
                                            List it →
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main></>
    )
}
