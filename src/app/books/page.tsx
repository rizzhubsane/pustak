'use client'

import { useEffect, useState, useCallback } from 'react'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import BookCard from '@/components/BookCard'
import { BookGridSkeleton } from '@/components/LoadingSkeleton'
import { SUBJECTS } from '@/lib/utils'

interface Book {
    id: string; title: string; author: string; isbn: string | null
    cover_url: string | null; condition: string; status: string
    subject: string | null; owner: { name: string } | null
}

const inputStyle: React.CSSProperties = {
    padding: '12px 16px',
    background: 'rgba(19, 32, 57, 0.7)',
    border: '1px solid rgba(27, 45, 74, 0.7)',
    borderRadius: '12px',
    color: '#F5F0E8',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s',
}

export default function BrowseBooksPage() {
    const supabase = getSupabaseBrowser()
    const [books, setBooks] = useState<Book[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [subjectFilter, setSubjectFilter] = useState('')
    const [conditionFilter, setConditionFilter] = useState('')
    const [availableOnly, setAvailableOnly] = useState(false)

    const fetchBooks = useCallback(async () => {
        setLoading(true)
        let query = supabase
            .from('books')
            .select('id, title, author, isbn, cover_url, condition, status, subject, owner:owner_id(name)')
            .order('created_at', { ascending: false })

        if (search.trim()) query = query.or(`title.ilike.%${search.trim()}%,author.ilike.%${search.trim()}%,subject.ilike.%${search.trim()}%`)
        if (subjectFilter) query = query.eq('subject', subjectFilter)
        if (conditionFilter) query = query.eq('condition', conditionFilter)
        if (availableOnly) query = query.eq('status', 'available')

        const { data } = await query.limit(50)
        setBooks((data as unknown as Book[]) || [])
        setLoading(false)
    }, [supabase, search, subjectFilter, conditionFilter, availableOnly])

    useEffect(() => {
        const timer = setTimeout(fetchBooks, 300)
        return () => clearTimeout(timer)
    }, [fetchBooks])

    const hasFilters = search || subjectFilter || conditionFilter || availableOnly

    return (
        <>
            <Navbar />
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
                {/* Header */}
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8', marginBottom: '4px' }}>Browse Books</h1>
                    <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>Find the book you need from fellow students</p>
                </div>

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: '16px' }}>
                    <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '18px', height: '18px', color: 'rgba(245,240,232,0.25)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search by title, author, or subject..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ ...inputStyle, width: '100%', paddingLeft: '44px', boxSizing: 'border-box' }}
                        onFocus={e => { e.target.style.borderColor = '#F59E0B' }}
                        onBlur={e => { e.target.style.borderColor = 'rgba(27, 45, 74, 0.7)' }}
                    />
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '28px' }}>
                    <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}
                        style={{ ...inputStyle, cursor: 'pointer', paddingRight: '32px' }}>
                        <option value="">All Subjects</option>
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>

                    <select value={conditionFilter} onChange={e => setConditionFilter(e.target.value)}
                        style={{ ...inputStyle, cursor: 'pointer', paddingRight: '32px' }}>
                        <option value="">Any Condition</option>
                        <option value="new">New</option>
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                        <option value="worn">Worn</option>
                    </select>

                    <button onClick={() => setAvailableOnly(!availableOnly)}
                        style={{
                            ...inputStyle,
                            cursor: 'pointer',
                            fontWeight: 500,
                            background: availableOnly ? 'rgba(245,158,11,0.1)' : inputStyle.background,
                            color: availableOnly ? '#F59E0B' : 'rgba(245,240,232,0.5)',
                            borderColor: availableOnly ? 'rgba(245,158,11,0.3)' : inputStyle.borderColor as string,
                        }}>
                        {availableOnly ? '✓ Available Only' : 'Available Only'}
                    </button>

                    {hasFilters && (
                        <button onClick={() => { setSearch(''); setSubjectFilter(''); setConditionFilter(''); setAvailableOnly(false) }}
                            style={{ ...inputStyle, cursor: 'pointer', color: '#F87171', background: 'transparent', border: 'none' }}>
                            ✕ Clear
                        </button>
                    )}
                </div>

                {/* Count */}
                {!loading && (
                    <p style={{ color: 'rgba(245,240,232,0.25)', fontSize: '12px', fontWeight: 500, marginBottom: '16px' }}>
                        {books.length} book{books.length !== 1 ? 's' : ''} found{hasFilters ? ' (filtered)' : ''}
                    </p>
                )}

                {/* Grid */}
                {loading ? (
                    <BookGridSkeleton count={8} />
                ) : books.length === 0 ? (
                    <div style={{
                        textAlign: 'center', padding: '60px 20px', background: 'rgba(19,32,57,0.6)',
                        border: '1px solid rgba(27,45,74,0.7)', borderRadius: '16px',
                    }}>
                        <span style={{ fontSize: '56px', display: 'block', marginBottom: '16px' }}>📚</span>
                        <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '20px', color: '#F5F0E8', marginBottom: '8px' }}>No Books Found</h3>
                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px', maxWidth: '400px', margin: '0 auto' }}>
                            {hasFilters ? 'Try adjusting your filters or search terms' : 'No books have been listed yet. Be the first to share!'}
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                        {books.map(book => (
                            <BookCard key={book.id} id={book.id} title={book.title} author={book.author}
                                isbn={book.isbn} cover_url={book.cover_url} condition={book.condition}
                                status={book.status} subject={book.subject} owner_name={book.owner?.name} />
                        ))}
                    </div>
                )}
            </main>
        </>
    )
}
