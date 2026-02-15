'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import { SUBJECTS, getOpenLibraryCover } from '@/lib/utils'
import toast from 'react-hot-toast'

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '14px 16px',
    background: 'rgba(10, 22, 40, 0.8)',
    border: '1px solid rgba(27, 45, 74, 0.8)',
    borderRadius: '12px',
    color: '#F5F0E8',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
}

const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 500,
    color: 'rgba(245,240,232,0.6)',
    marginBottom: '8px',
}

const conditionEmoji: Record<string, string> = { new: '✨', good: '👍', fair: '👌', worn: '📄' }

export default function NewBookPage() {
    const router = useRouter()
    const supabase = getSupabaseBrowser()
    const [loading, setLoading] = useState(false)
    const [coverPreview, setCoverPreview] = useState<string | null>(null)
    const [form, setForm] = useState({
        title: '', author: '', isbn: '', subject: '', edition: '',
        condition: 'good', description: '', cover_url: '',
    })

    const handleIsbnBlur = () => {
        if (form.isbn.trim()) {
            const url = getOpenLibraryCover(form.isbn)
            setCoverPreview(url)
            setForm({ ...form, cover_url: url || '' })
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { toast.error('Not authenticated'); router.push('/auth'); return }
        const coverUrl = form.cover_url || getOpenLibraryCover(form.isbn) || null
        const { data, error } = await supabase.from('books').insert({
            owner_id: user.id, title: form.title.trim(), author: form.author.trim(),
            isbn: form.isbn.trim() || null, subject: form.subject || null,
            edition: form.edition.trim() || null, condition: form.condition,
            description: form.description.trim() || null, cover_url: coverUrl,
        }).select('id').single()
        if (error) { toast.error(error.message) }
        else { toast.success('Book listed successfully! 📚'); router.push(`/books/${data.id}`) }
        setLoading(false)
    }

    const focusHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { e.target.style.borderColor = '#F59E0B' }
    const blurHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { e.target.style.borderColor = 'rgba(27, 45, 74, 0.8)' }

    return (
        <>
            <Navbar />
            <main style={{ maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8', marginBottom: '4px' }}>List a Book</h1>
                    <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>Share a book with the IIT Delhi community</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{
                        background: 'rgba(19, 32, 57, 0.6)',
                        border: '1px solid rgba(27, 45, 74, 0.7)',
                        borderRadius: '20px',
                        padding: '28px',
                        marginBottom: '20px',
                    }}>
                        <h2 style={{
                            fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '16px',
                            color: 'rgba(245,240,232,0.8)', marginBottom: '24px',
                            display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                            <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>📖</span>
                            Book Details
                        </h2>

                        {/* Title */}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>Book Title <span style={{ color: '#F59E0B' }}>*</span></label>
                            <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                placeholder="e.g. Introduction to Algorithms" style={inputStyle} onFocus={focusHandler} onBlur={blurHandler} />
                        </div>

                        {/* Author */}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>Author <span style={{ color: '#F59E0B' }}>*</span></label>
                            <input type="text" required value={form.author} onChange={e => setForm({ ...form, author: e.target.value })}
                                placeholder="e.g. Thomas H. Cormen" style={inputStyle} onFocus={focusHandler} onBlur={blurHandler} />
                        </div>

                        {/* ISBN */}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>ISBN <span style={{ color: 'rgba(245,240,232,0.2)' }}>(auto-loads cover image)</span></label>
                            <input type="text" value={form.isbn} onChange={e => setForm({ ...form, isbn: e.target.value })}
                                onBlur={() => { blurHandler({ target: document.activeElement } as React.FocusEvent<HTMLInputElement>); handleIsbnBlur() }}
                                placeholder="e.g. 978-0262033848" style={inputStyle} onFocus={focusHandler} />
                        </div>

                        {/* Cover Preview */}
                        {coverPreview && (
                            <div style={{
                                display: 'flex', alignItems: 'flex-start', gap: '14px', padding: '14px',
                                background: 'rgba(16,185,129,0.05)', borderRadius: '12px',
                                border: '1px solid rgba(16,185,129,0.2)', marginBottom: '18px',
                            }}>
                                <img src={coverPreview} alt="Cover preview"
                                    style={{ width: '60px', height: '80px', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
                                    onError={() => setCoverPreview(null)} />
                                <div>
                                    <p style={{ fontSize: '14px', color: '#34D399', fontWeight: 500 }}>✓ Cover loaded</p>
                                    <p style={{ fontSize: '12px', color: 'rgba(245,240,232,0.35)', marginTop: '4px' }}>From Open Library</p>
                                </div>
                            </div>
                        )}

                        {/* Cover URL */}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>Cover URL <span style={{ color: 'rgba(245,240,232,0.2)' }}>(or paste manually)</span></label>
                            <input type="url" value={form.cover_url}
                                onChange={e => { setForm({ ...form, cover_url: e.target.value }); setCoverPreview(e.target.value) }}
                                placeholder="https://..." style={inputStyle} onFocus={focusHandler} onBlur={blurHandler} />
                        </div>

                        {/* Subject + Edition Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px' }}>
                            <div>
                                <label style={labelStyle}>Subject</label>
                                <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                                    style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focusHandler as React.FocusEventHandler<HTMLSelectElement>} onBlur={blurHandler as React.FocusEventHandler<HTMLSelectElement>}>
                                    <option value="">Select subject...</option>
                                    {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={labelStyle}>Edition</label>
                                <input type="text" value={form.edition} onChange={e => setForm({ ...form, edition: e.target.value })}
                                    placeholder="e.g. 3rd Edition" style={inputStyle} onFocus={focusHandler} onBlur={blurHandler} />
                            </div>
                        </div>

                        {/* Condition */}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>Condition</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                                {(['new', 'good', 'fair', 'worn'] as const).map(c => {
                                    const isActive = form.condition === c
                                    return (
                                        <button key={c} type="button" onClick={() => setForm({ ...form, condition: c })}
                                            style={{
                                                padding: '12px 8px', borderRadius: '12px', fontSize: '13px', fontWeight: 500,
                                                border: isActive ? '1px solid #F59E0B' : '1px solid rgba(27,45,74,0.8)',
                                                background: isActive ? 'rgba(245,158,11,0.1)' : 'rgba(10,22,40,0.6)',
                                                color: isActive ? '#F59E0B' : 'rgba(245,240,232,0.4)',
                                                cursor: 'pointer', transition: 'all 0.2s',
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                                            }}>
                                            <span style={{ fontSize: '18px' }}>{conditionEmoji[c]}</span>
                                            {c.charAt(0).toUpperCase() + c.slice(1)}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label style={labelStyle}>Description <span style={{ color: 'rgba(245,240,232,0.2)' }}>(optional)</span></label>
                            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                placeholder="Any notes about the book — highlights, missing pages, etc." rows={3}
                                style={{ ...inputStyle, resize: 'none' }} onFocus={focusHandler as React.FocusEventHandler<HTMLTextAreaElement>} onBlur={blurHandler as React.FocusEventHandler<HTMLTextAreaElement>} />
                        </div>
                    </div>

                    {/* Submit */}
                    <button type="submit" disabled={loading}
                        style={{
                            width: '100%', padding: '16px', background: '#F59E0B', color: '#0A1628',
                            fontWeight: 700, fontSize: '15px', borderRadius: '14px', border: 'none',
                            cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1,
                            transition: 'all 0.2s', boxShadow: '0 4px 16px rgba(245,158,11,0.2)',
                        }}
                        onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#D97706' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#F59E0B' }}>
                        {loading ? 'Listing Book...' : 'List Book 📚'}
                    </button>
                </form>
            </main>
        </>
    )
}
