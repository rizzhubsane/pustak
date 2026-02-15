'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import { getDaysRemaining, getDueDateLabel } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Message { id: string; content: string; created_at: string; sender_id: string; sender?: { name: string } | null }
interface BorrowContext {
    id: string; status: string; due_date: string | null
    books: { id: string; title: string; author: string } | null
    borrower: { id: string; name: string; contact_number: string } | null
    owner: { id: string; name: string; contact_number: string } | null
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    requested: { bg: 'rgba(245,158,11,0.15)', text: '#FCD34D', label: 'Requested' },
    active: { bg: 'rgba(16,185,129,0.15)', text: '#34D399', label: 'Active' },
    returned: { bg: 'rgba(59,130,246,0.15)', text: '#60A5FA', label: 'Returned' },
    declined: { bg: 'rgba(239,68,68,0.15)', text: '#F87171', label: 'Declined' },
}

export default function MessagesPage() {
    const params = useParams()
    const borrowId = params.borrowId as string
    const supabase = getSupabaseBrowser()
    const [messages, setMessages] = useState<Message[]>([])
    const [borrowCtx, setBorrowCtx] = useState<BorrowContext | null>(null)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            setCurrentUserId(user.id)
            const { data: borrowData } = await supabase.from('borrows')
                .select(`id, status, due_date, books:book_id(id, title, author), borrower:borrower_id(id, name, contact_number), owner:owner_id(id, name, contact_number)`)
                .eq('id', borrowId).single()
            setBorrowCtx(borrowData as unknown as BorrowContext)
            const { data: msgData } = await supabase.from('messages')
                .select('id, content, created_at, sender_id, sender:sender_id(name)')
                .eq('borrow_id', borrowId).order('created_at', { ascending: true })
            setMessages((msgData as unknown as Message[]) || [])
            setLoading(false)
        }
        load()
    }, [supabase, borrowId])

    useEffect(() => {
        const channel = supabase.channel(`messages:${borrowId}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `borrow_id=eq.${borrowId}` },
                async (payload: { new: Record<string, unknown> }) => {
                    const newMsg = payload.new as unknown as Message
                    const { data: sender } = await supabase.from('users').select('name').eq('id', newMsg.sender_id).single()
                    setMessages(prev => [...prev, { ...newMsg, sender }])
                }).subscribe()
        return () => { supabase.removeChannel(channel) }
    }, [supabase, borrowId])

    useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }) }, [messages])

    const handleSend = async () => {
        if (!newMessage.trim() || !currentUserId) return
        setSending(true)
        const { error } = await supabase.from('messages').insert({ borrow_id: borrowId, sender_id: currentUserId, content: newMessage.trim() })
        if (error) toast.error(error.message)
        else setNewMessage('')
        setSending(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }

    const otherParty = borrowCtx ? (currentUserId === borrowCtx.borrower?.id ? borrowCtx.owner : borrowCtx.borrower) : null

    if (loading) return (
        <><Navbar />
            <main style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ height: '96px', borderRadius: '14px', marginBottom: '16px' }} className="skeleton" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {[1, 2, 3].map(i => <div key={i} style={{ height: '48px', borderRadius: '12px' }} className="skeleton" />)}
                </div>
            </main></>
    )

    if (!borrowCtx) return (
        <><Navbar />
            <main style={{ maxWidth: '720px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
                <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>💬</span>
                <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '20px', color: '#F5F0E8', marginBottom: '8px' }}>Conversation Not Found</h1>
                <Link href="/my-borrows" style={{ color: '#F59E0B', fontSize: '14px', textDecoration: 'none' }}>← Back to My Borrows</Link>
            </main></>
    )

    const badge = statusColors[borrowCtx.status] || statusColors.requested

    return (
        <><Navbar />
            <main style={{ maxWidth: '720px', margin: '0 auto', padding: '24px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
                {/* Header */}
                <div style={{ background: 'rgba(19,32,57,0.7)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '14px', padding: '16px', marginBottom: '16px', flexShrink: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <Link href={`/books/${borrowCtx.books?.id}`} style={{ color: '#F5F0E8', fontWeight: 500, textDecoration: 'none', transition: 'color 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.color = '#F59E0B' }}
                                onMouseLeave={e => { e.currentTarget.style.color = '#F5F0E8' }}>
                                {borrowCtx.books?.title}
                            </Link>
                            <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '12px', marginTop: '2px' }}>{borrowCtx.books?.author}</p>
                            <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '12px', marginTop: '8px' }}>
                                Chatting with <strong style={{ color: 'rgba(245,240,232,0.7)' }}>{otherParty?.name}</strong>
                            </p>
                            {borrowCtx.status === 'active' && otherParty?.contact_number && (
                                <p style={{ color: 'rgba(245,240,232,0.6)', fontSize: '12px', marginTop: '4px' }}>📞 {otherParty.contact_number}</p>
                            )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                            <span style={{ padding: '4px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, background: badge.bg, color: badge.text }}>{badge.label}</span>
                            {borrowCtx.due_date && borrowCtx.status === 'active' && (
                                <span style={{ fontSize: '12px', color: getDaysRemaining(borrowCtx.due_date) < 3 ? '#F87171' : '#FCD34D' }}>
                                    {getDueDateLabel(getDaysRemaining(borrowCtx.due_date))}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px', paddingRight: '4px' }}>
                    {messages.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '48px 0' }}>
                            <span style={{ fontSize: '40px', display: 'block', marginBottom: '8px' }}>💬</span>
                            <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>No messages yet. Start the conversation!</p>
                        </div>
                    ) : messages.map(msg => {
                        const isMine = msg.sender_id === currentUserId
                        return (
                            <div key={msg.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                                <div style={{
                                    maxWidth: '75%', borderRadius: '16px', padding: '10px 16px',
                                    ...(isMine
                                        ? { background: 'rgba(245,158,11,0.2)', color: '#F5F0E8', borderBottomRightRadius: '6px' }
                                        : { background: 'rgba(19,32,57,0.7)', border: '1px solid rgba(27,45,74,0.7)', color: '#F5F0E8', borderBottomLeftRadius: '6px' }
                                    ),
                                }}>
                                    {!isMine && <p style={{ fontSize: '12px', color: '#F59E0B', fontWeight: 500, marginBottom: '4px' }}>{msg.sender?.name}</p>}
                                    <p style={{ fontSize: '14px', lineHeight: 1.5 }}>{msg.content}</p>
                                    <p style={{ fontSize: '11px', marginTop: '4px', color: isMine ? 'rgba(245,240,232,0.3)' : 'rgba(245,240,232,0.2)' }}>
                                        {new Date(msg.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Input */}
                <div style={{ flexShrink: 0, display: 'flex', gap: '10px' }}>
                    <input type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown} placeholder="Type a message..."
                        style={{
                            flex: 1, padding: '12px 16px', background: 'rgba(19,32,57,0.7)',
                            border: '1px solid rgba(27,45,74,0.7)', borderRadius: '12px',
                            color: '#F5F0E8', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s',
                        }}
                        onFocus={e => { e.target.style.borderColor = '#F59E0B' }}
                        onBlur={e => { e.target.style.borderColor = 'rgba(27,45,74,0.7)' }} />
                    <button onClick={handleSend} disabled={sending || !newMessage.trim()} style={{
                        padding: '12px 20px', background: '#F59E0B', color: '#0A1628', fontWeight: 700,
                        fontSize: '14px', borderRadius: '12px', border: 'none',
                        cursor: (sending || !newMessage.trim()) ? 'not-allowed' : 'pointer',
                        opacity: (sending || !newMessage.trim()) ? 0.5 : 1, transition: 'all 0.2s',
                    }}>Send</button>
                </div>
            </main></>
    )
}
