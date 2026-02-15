'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import BookCard from '@/components/BookCard'
import { formatDate } from '@/lib/utils'

interface UserProfile { id: string; name: string; department: string | null; hostel: string | null; created_at: string }
interface UserBook { id: string; title: string; author: string; isbn: string | null; cover_url: string | null; condition: string; status: string; subject: string | null }

export default function UserProfilePage() {
    const params = useParams()
    const supabase = getSupabaseBrowser()
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [books, setBooks] = useState<UserBook[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            const userId = params.id as string
            const { data: p } = await supabase.from('users').select('id, name, department, hostel, created_at').eq('id', userId).single()
            setProfile(p)
            const { data: b } = await supabase.from('books').select('id, title, author, isbn, cover_url, condition, status, subject').eq('owner_id', userId).eq('status', 'available').order('created_at', { ascending: false })
            setBooks(b || [])
            setLoading(false)
        }
        load()
    }, [supabase, params.id])

    if (loading) return (
        <><Navbar />
            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ height: '80px', borderRadius: '16px' }} className="skeleton" />
            </main></>
    )

    if (!profile) return (
        <><Navbar />
            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
                <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>👤</span>
                <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '24px', color: '#F5F0E8', marginBottom: '8px' }}>User Not Found</h1>
                <Link href="/books" style={{ color: '#F59E0B', fontSize: '14px', textDecoration: 'none' }}>← Browse Books</Link>
            </main></>
    )

    return (
        <><Navbar />
            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
                {/* Profile Card */}
                <div style={{ background: 'rgba(19,32,57,0.7)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '20px', padding: '24px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{
                            width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(245,158,11,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B',
                            fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '24px',
                        }}>{profile.name[0]?.toUpperCase()}</div>
                        <div>
                            <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '24px', color: '#F5F0E8' }}>{profile.name}</h1>
                            <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>{[profile.department, profile.hostel].filter(Boolean).join(' • ') || 'IIT Delhi'}</p>
                            <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px', marginTop: '4px' }}>Member since {formatDate(profile.created_at)}</p>
                        </div>
                    </div>
                </div>

                <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '20px', color: '#F5F0E8', marginBottom: '16px' }}>
                    Available Books ({books.length})
                </h2>

                {books.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px 20px', background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '16px' }}>
                        <span style={{ fontSize: '40px', display: 'block', marginBottom: '12px' }}>📚</span>
                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>No available books</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                        {books.map(book => <BookCard key={book.id} {...book} />)}
                    </div>
                )}
            </main></>
    )
}
