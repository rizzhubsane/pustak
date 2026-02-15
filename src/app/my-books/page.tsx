'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import BookCard from '@/components/BookCard'
import { BookGridSkeleton } from '@/components/LoadingSkeleton'
import toast from 'react-hot-toast'

interface MyBook {
    id: string; title: string; author: string; isbn: string | null; cover_url: string | null
    condition: string; status: string; subject: string | null; pending_requests: number
}

export default function MyBooksPage() {
    const supabase = getSupabaseBrowser()
    const [books, setBooks] = useState<MyBook[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            const { data: booksData } = await supabase.from('books')
                .select('id, title, author, isbn, cover_url, condition, status, subject')
                .eq('owner_id', user.id).order('created_at', { ascending: false })
            if (booksData) {
                const booksWithRequests = await Promise.all(
                    booksData.map(async (book: { id: string; title: string; author: string; isbn: string | null; cover_url: string | null; condition: string; status: string; subject: string | null }) => {
                        const { count } = await supabase.from('borrows').select('id', { count: 'exact', head: true }).eq('book_id', book.id).eq('status', 'requested')
                        return { ...book, pending_requests: count || 0 }
                    })
                )
                setBooks(booksWithRequests)
            }
            setLoading(false)
        }
        load()
    }, [supabase])

    const handleDelete = async (bookId: string) => {
        if (!confirm('Are you sure you want to delete this book?')) return
        const { error } = await supabase.from('books').delete().eq('id', bookId)
        if (error) toast.error(error.message)
        else { toast.success('Book deleted'); setBooks(books.filter(b => b.id !== bookId)) }
    }

    return (
        <><Navbar />
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                    <div>
                        <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8' }}>My Books</h1>
                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '13px', marginTop: '4px' }}>{books.length} book{books.length !== 1 ? 's' : ''} listed</p>
                    </div>
                    <Link href="/books/new" style={{
                        padding: '10px 20px', background: '#F59E0B', color: '#0A1628', fontWeight: 700,
                        fontSize: '13px', borderRadius: '12px', textDecoration: 'none', transition: 'all 0.2s',
                        boxShadow: '0 4px 12px rgba(245,158,11,0.2)',
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#D97706'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#F59E0B'; e.currentTarget.style.transform = 'translateY(0)' }}>
                        + Add Book
                    </Link>
                </div>

                {loading ? <BookGridSkeleton count={4} /> : books.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '16px' }}>
                        <span style={{ fontSize: '56px', display: 'block', marginBottom: '16px' }}>📚</span>
                        <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '20px', color: '#F5F0E8', marginBottom: '8px' }}>No Books Listed Yet</h3>
                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px', marginBottom: '24px' }}>Share your first book with the community!</p>
                        <Link href="/books/new" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: '#F59E0B', color: '#0A1628', fontWeight: 700, borderRadius: '12px', textDecoration: 'none' }}>List a Book 📝</Link>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                        {books.map(book => (
                            <div key={book.id} style={{ position: 'relative' }}>
                                {book.pending_requests > 0 && (
                                    <div style={{
                                        position: 'absolute', top: '-8px', right: '-8px', zIndex: 10,
                                        width: '24px', height: '24px', background: 'linear-gradient(135deg, #F87171, #DC2626)',
                                        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: 'white', fontSize: '11px', fontWeight: 700, boxShadow: '0 2px 8px rgba(239,68,68,0.4)',
                                    }}>{book.pending_requests}</div>
                                )}
                                <BookCard id={book.id} title={book.title} author={book.author} isbn={book.isbn}
                                    cover_url={book.cover_url} condition={book.condition} status={book.status} subject={book.subject} />
                                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                                    <Link href={`/books/${book.id}`} style={{
                                        flex: 1, padding: '8px', background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)',
                                        borderRadius: '8px', color: 'rgba(245,240,232,0.7)', fontSize: '12px', fontWeight: 500,
                                        textDecoration: 'none', textAlign: 'center', transition: 'all 0.2s',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,158,11,0.3)'; e.currentTarget.style.color = '#F5F0E8' }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,45,74,0.7)'; e.currentTarget.style.color = 'rgba(245,240,232,0.7)' }}>
                                        Manage
                                    </Link>
                                    <button onClick={() => handleDelete(book.id)} style={{
                                        padding: '8px 12px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.1)',
                                        borderRadius: '8px', color: 'rgba(248,113,113,0.7)', fontSize: '12px', fontWeight: 500,
                                        cursor: 'pointer', transition: 'all 0.2s',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; e.currentTarget.style.color = '#F87171' }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.05)'; e.currentTarget.style.color = 'rgba(248,113,113,0.7)' }}>
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main></>
    )
}
