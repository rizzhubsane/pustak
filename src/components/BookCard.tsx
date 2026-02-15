'use client'

import Link from 'next/link'
import { useState } from 'react'
import { getOpenLibraryCover, generatePlaceholderColor, getInitials } from '@/lib/utils'

interface BookCardProps {
    id: string; title: string; author: string; isbn?: string | null
    cover_url?: string | null; condition: string; status: string
    owner_name?: string; subject?: string | null
}

const conditionMap: Record<string, { bg: string; text: string; label: string }> = {
    new: { bg: 'rgba(16,185,129,0.15)', text: '#34D399', label: '✨ New' },
    like_new: { bg: 'rgba(52,211,153,0.15)', text: '#34D399', label: '👌 Like New' },
    good: { bg: 'rgba(59,130,246,0.15)', text: '#60A5FA', label: '👍 Good' },
    fair: { bg: 'rgba(245,158,11,0.15)', text: '#FCD34D', label: '📖 Fair' },
    poor: { bg: 'rgba(239,68,68,0.15)', text: '#F87171', label: '⚠️ Poor' },
    worn: { bg: 'rgba(239,68,68,0.12)', text: '#F87171', label: '📄 Worn' },
}

const statusMap: Record<string, { bg: string; text: string; label: string }> = {
    available: { bg: 'rgba(16,185,129,0.2)', text: '#34D399', label: 'Available' },
    lent: { bg: 'rgba(245,158,11,0.2)', text: '#FCD34D', label: 'Lent' },
    unavailable: { bg: 'rgba(239,68,68,0.2)', text: '#F87171', label: 'Unavailable' },
}

export default function BookCard({ id, title, author, isbn, cover_url, condition, status, owner_name, subject }: BookCardProps) {
    const [imgError, setImgError] = useState(false)
    const [imgLoaded, setImgLoaded] = useState(false)
    const [hover, setHover] = useState(false)
    const coverSrc = cover_url || getOpenLibraryCover(isbn)
    const cond = conditionMap[condition] || conditionMap.good
    const stat = statusMap[status] || statusMap.available

    return (
        <Link href={`/books/${id}`} style={{ textDecoration: 'none', display: 'block' }}
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            <div style={{
                background: 'rgba(19, 32, 57, 0.6)',
                border: hover ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(27, 45, 74, 0.7)',
                borderRadius: '16px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                transform: hover ? 'translateY(-6px)' : 'none',
                boxShadow: hover ? '0 12px 30px rgba(0,0,0,0.25)' : '0 2px 8px rgba(0,0,0,0.1)',
            }}>
                {/* Cover */}
                <div style={{ position: 'relative', aspectRatio: '3/4', overflow: 'hidden', background: '#132039' }}>
                    {coverSrc && !imgError ? (
                        <>
                            {!imgLoaded && <div style={{ position: 'absolute', inset: 0 }} className="skeleton" />}
                            <img src={coverSrc} alt={title}
                                style={{
                                    width: '100%', height: '100%', objectFit: 'cover', display: 'block',
                                    transition: 'transform 0.5s ease, opacity 0.3s',
                                    transform: hover ? 'scale(1.08)' : 'scale(1)',
                                    opacity: imgLoaded ? 1 : 0,
                                }}
                                onError={() => setImgError(true)} onLoad={() => setImgLoaded(true)} />
                        </>
                    ) : (
                        <div style={{
                            width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center', gap: '8px',
                            backgroundColor: generatePlaceholderColor(title),
                            transition: 'transform 0.5s', transform: hover ? 'scale(1.05)' : 'scale(1)',
                        }}>
                            <span style={{ fontSize: '48px', fontFamily: "'Syne', sans-serif", fontWeight: 700, color: 'rgba(255,255,255,0.9)', textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                                {getInitials(title)}
                            </span>
                            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 500, maxWidth: '80%', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{author}</span>
                        </div>
                    )}
                    {/* Status badge */}
                    <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                        <span style={{
                            padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600,
                            background: stat.bg, color: stat.text, backdropFilter: 'blur(8px)',
                        }}>{stat.label}</span>
                    </div>
                    {/* Bottom gradient */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px', background: 'linear-gradient(to top, rgba(19,32,57,0.95), transparent)' }} />
                </div>

                {/* Info */}
                <div style={{ padding: '14px 14px 16px', marginTop: '-4px', position: 'relative' }}>
                    <h3 style={{
                        fontFamily: "'Syne', sans-serif", fontWeight: 600, color: hover ? '#F59E0B' : '#F5F0E8',
                        fontSize: '14px', lineHeight: 1.4, marginBottom: '4px', transition: 'color 0.3s',
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}>{title}</h3>
                    <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '13px', marginBottom: '10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{author}</p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 500, background: cond.bg, color: cond.text }}>{cond.label}</span>
                        {subject && <span style={{ fontSize: '11px', color: 'rgba(245,240,232,0.3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100px' }}>{subject}</span>}
                    </div>

                    {owner_name && (
                        <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(27,45,74,0.5)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                                width: '20px', height: '20px', borderRadius: '50%',
                                background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#0A1628', fontSize: '9px', fontWeight: 700,
                            }}>{owner_name[0]?.toUpperCase()}</div>
                            <span style={{ fontSize: '12px', color: 'rgba(245,240,232,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{owner_name}</span>
                        </div>
                    )}
                </div>
            </div>
        </Link>
    )
}
