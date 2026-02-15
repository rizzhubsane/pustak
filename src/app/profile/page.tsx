'use client'

import { useEffect, useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import { DEPARTMENTS, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Profile {
    name: string; email: string; entry_number: string; contact_number: string
    department: string | null; hostel: string | null; created_at: string
}

const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', background: 'rgba(10,22,40,0.8)',
    border: '1px solid rgba(27,45,74,0.8)', borderRadius: '12px', color: '#F5F0E8',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
}

const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '13px', fontWeight: 500,
    color: 'rgba(245,240,232,0.7)', marginBottom: '8px',
}

export default function ProfilePage() {
    const supabase = getSupabaseBrowser()
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({ name: '', contact_number: '', department: '', hostel: '' })

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            const { data } = await supabase.from('users').select('*').eq('id', user.id).single()
            if (data) {
                setProfile(data)
                setForm({ name: data.name, contact_number: data.contact_number, department: data.department || '', hostel: data.hostel || '' })
            }
            setLoading(false)
        }
        load()
    }, [supabase])

    const handleSave = async () => {
        setSaving(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { error } = await supabase.from('users').update({
            name: form.name.trim(), contact_number: form.contact_number.trim(),
            department: form.department || null, hostel: form.hostel.trim() || null,
        }).eq('id', user.id)
        if (error) toast.error(error.message)
        else {
            toast.success('Profile updated! ✅')
            setEditing(false)
            setProfile({ ...profile!, name: form.name.trim(), contact_number: form.contact_number.trim(), department: form.department || null, hostel: form.hostel.trim() || null })
        }
        setSaving(false)
    }

    const focus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = '#F59E0B' }
    const blur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = 'rgba(27,45,74,0.8)' }

    if (loading) return (
        <><Navbar />
            <main style={{ maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ height: '32px', borderRadius: '8px', width: '200px', marginBottom: '32px' }} className="skeleton" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {[1, 2, 3, 4, 5].map(i => <div key={i} style={{ height: '64px', borderRadius: '12px' }} className="skeleton" />)}
                </div>
            </main></>
    )

    if (!profile) return null

    const cardStyle: React.CSSProperties = {
        background: 'rgba(19,32,57,0.7)', border: '1px solid rgba(27,45,74,0.7)',
        borderRadius: '20px', padding: '28px',
    }

    return (
        <><Navbar />
            <main style={{ maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                    <div>
                        <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8' }}>My Profile</h1>
                        <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '13px', marginTop: '4px' }}>Member since {formatDate(profile.created_at)}</p>
                    </div>
                    {!editing && (
                        <button onClick={() => setEditing(true)}
                            style={{ padding: '10px 20px', background: 'rgba(19,32,57,0.7)', border: '1px solid rgba(27,45,74,0.7)', borderRadius: '12px', color: '#F5F0E8', fontWeight: 500, fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,158,11,0.3)' }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,45,74,0.7)' }}>
                            Edit Profile
                        </button>
                    )}
                </div>

                <div style={cardStyle}>
                    {/* Avatar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingBottom: '20px', borderBottom: '1px solid rgba(27,45,74,0.6)', marginBottom: '20px' }}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B', fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '24px' }}>
                            {profile.name[0]?.toUpperCase()}
                        </div>
                        <div>
                            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '20px', color: '#F5F0E8' }}>{editing ? form.name : profile.name}</h2>
                            <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '13px' }}>{profile.entry_number}</p>
                        </div>
                    </div>

                    {editing ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div><label style={labelStyle}>Name</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} onFocus={focus} onBlur={blur} /></div>
                            <div><label style={labelStyle}>Contact Number</label><input type="tel" value={form.contact_number} onChange={e => setForm({ ...form, contact_number: e.target.value })} style={inputStyle} onFocus={focus} onBlur={blur} /></div>
                            <div><label style={labelStyle}>Department</label>
                                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focus as React.FocusEventHandler<HTMLSelectElement>} onBlur={blur as React.FocusEventHandler<HTMLSelectElement>}>
                                    <option value="">Select...</option>
                                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div><label style={labelStyle}>Hostel</label><input type="text" value={form.hostel} onChange={e => setForm({ ...form, hostel: e.target.value })} style={inputStyle} onFocus={focus} onBlur={blur} /></div>
                            <div style={{ display: 'flex', gap: '12px', paddingTop: '8px' }}>
                                <button onClick={() => setEditing(false)} style={{ flex: 1, padding: '12px', background: 'rgba(27,45,74,0.6)', border: '1px solid rgba(27,45,74,0.8)', borderRadius: '12px', color: '#F5F0E8', fontWeight: 500, cursor: 'pointer' }}>Cancel</button>
                                <button onClick={handleSave} disabled={saving} style={{ flex: 1, padding: '12px', background: '#F59E0B', border: 'none', borderRadius: '12px', color: '#0A1628', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}>{saving ? 'Saving...' : 'Save Changes'}</button>
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {[
                                { label: 'Email', value: profile.email, icon: '📧' },
                                { label: 'Entry Number', value: profile.entry_number, icon: '🎓' },
                                { label: 'Contact', value: profile.contact_number, icon: '📱' },
                                { label: 'Department', value: profile.department || 'Not set', icon: '🏛️' },
                                { label: 'Hostel', value: profile.hostel || 'Not set', icon: '🏠' },
                            ].map(field => (
                                <div key={field.label} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 0' }}>
                                    <span style={{ fontSize: '18px' }}>{field.icon}</span>
                                    <div>
                                        <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{field.label}</p>
                                        <p style={{ color: '#F5F0E8', fontSize: '14px' }}>{field.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main></>
    )
}
