'use client'

import { useEffect, useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface User { id: string; name: string; email: string; entry_number: string; created_at: string }
interface Book { id: string; title: string; author: string; status: string; owner: { name: string } | null }

export default function AdminPage() {
    const supabase = getSupabaseBrowser()
    const [isAdmin, setIsAdmin] = useState(false)
    const [users, setUsers] = useState<User[]>([])
    const [books, setBooks] = useState<Book[]>([])
    const [loading, setLoading] = useState(true)
    const [tab, setTab] = useState<'users' | 'books'>('users')

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || process.env.ADMIN_EMAIL
            if (user.email !== adminEmail) { setLoading(false); return }
            setIsAdmin(true)

            const [usersRes, booksRes] = await Promise.all([
                supabase.from('users').select('id, name, email, entry_number, created_at').order('created_at', { ascending: false }),
                supabase.from('books').select('id, title, author, status, owner:owner_id(name)').order('created_at', { ascending: false }),
            ])
            setUsers(usersRes.data || [])
            setBooks((booksRes.data as unknown as Book[]) || [])
            setLoading(false)
        }
        load()
    }, [supabase])

    const deleteUser = async (id: string) => {
        if (!confirm('Delete this user and all their data?')) return
        await supabase.from('users').delete().eq('id', id)
        setUsers(users.filter(u => u.id !== id))
        toast.success('User deleted')
    }

    const deleteBook = async (id: string) => {
        if (!confirm('Delete this book?')) return
        await supabase.from('books').delete().eq('id', id)
        setBooks(books.filter(b => b.id !== id))
        toast.success('Book deleted')
    }

    if (loading) return <><Navbar /><main className="max-w-5xl mx-auto px-4 py-8"><div className="h-8 skeleton w-48 mb-4" /><div className="h-64 skeleton rounded-xl" /></main></>
    if (!isAdmin) return <><Navbar /><main className="max-w-5xl mx-auto px-4 py-20 text-center"><span className="text-5xl block mb-4">🔒</span><h1 className="font-heading font-bold text-2xl text-cream mb-2">Access Denied</h1><p className="text-cream/50 text-sm">Admin access only</p></main></>

    return (
        <><Navbar />
            <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="font-heading font-bold text-3xl text-cream mb-6">Admin Panel</h1>
                <div className="flex gap-2 mb-6">
                    {(['users', 'books'] as const).map(t => (
                        <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t ? 'bg-amber/10 text-amber' : 'text-cream/50 hover:text-cream bg-navy-light'}`}>
                            {t === 'users' ? `👤 Users (${users.length})` : `📚 Books (${books.length})`}
                        </button>
                    ))}
                </div>

                {tab === 'users' ? (
                    <div className="space-y-2">
                        {users.map(u => (
                            <div key={u.id} className="bg-navy-light rounded-xl border border-navy-lighter p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-cream font-medium text-sm">{u.name}</p>
                                    <p className="text-cream/40 text-xs">{u.email} · {u.entry_number} · {formatDate(u.created_at)}</p>
                                </div>
                                <button onClick={() => deleteUser(u.id)} className="text-xs text-red-400 hover:text-red-300 px-3 py-1 rounded-lg hover:bg-red-500/10 transition-colors">Delete</button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {books.map(b => (
                            <div key={b.id} className="bg-navy-light rounded-xl border border-navy-lighter p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-cream font-medium text-sm">{b.title}</p>
                                    <p className="text-cream/40 text-xs">{b.author} · {b.status} · by {b.owner?.name}</p>
                                </div>
                                <button onClick={() => deleteBook(b.id)} className="text-xs text-red-400 hover:text-red-300 px-3 py-1 rounded-lg hover:bg-red-500/10 transition-colors">Delete</button>
                            </div>
                        ))}
                    </div>
                )}
            </main></>
    )
}
