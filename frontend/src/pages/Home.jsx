import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, CheckCircle, ArrowRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { api } from '../api/apiService';

const Home = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [drives, setDrives] = useState([]);

    useEffect(() => {
        api.getAnalytics().then(setStats);
        api.getDrives().then(setDrives);
    }, []);

    return (
        <div className="container animate-fade-in" style={{ paddingTop: '6rem' }}>
            {/* HERO SECTION */}
            <div style={{ padding: '4rem 0 6rem', textAlign: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '0', left: '50%', transform: 'translateX(-50%)', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(255, 255, 255, 0) 70%)', zIndex: -1 }}></div>
                <h1 style={{ fontSize: '5rem', fontWeight: 900, marginBottom: '1.5rem', letterSpacing: '-0.04em', lineHeight: 1, color: 'var(--text-main)' }}>
                    Talent <span style={{ background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Intelligence Hub.</span>
                </h1>
                <p style={{ fontSize: '1.35rem', color: 'var(--text-muted)', maxWidth: '750px', margin: '0 auto 4rem', lineHeight: 1.6, fontWeight: 500 }}>
                    Precision-engineered recruitment auditing and high-fidelity campus placement automation.
                </p>

                {/* QUICK KPI STRIP */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '4rem', padding: '1.5rem 3rem', background: '#fff', borderRadius: '100px', border: '1px solid #e2e8f0', width: 'fit-content', margin: '0 auto', boxShadow: '0 10px 25px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)' }}>{stats?.metrics?.totalCandidates || 0}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Talent</div>
                    </div>
                    <div style={{ width: '1px', background: '#e2e8f0' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10b981' }}>{stats?.metrics?.totalOffered || 0}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Selections</div>
                    </div>
                    <div style={{ width: '1px', background: '#e2e8f0' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#f59e0b' }}>{drives.filter(d => d.status === 'Active').length}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Live Drives</div>
                    </div>
                </div>
            </div>

            {/* ACTION GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '5rem' }}>
                {[
                    { title: 'Drive Velocity', desc: 'Real-time orchestration of campus recruitment cycles.', icon: <Building2 />, count: drives.length, link: '/drives', label: 'Manage Cycle' },
                    { title: 'Funnel Integrity', desc: 'Granular status tracking from application to offer.', icon: <Users />, count: stats?.metrics?.totalCandidates || 0, link: '/admin', label: 'Audit Pipeline' },
                    { title: 'Placement Analytics', desc: 'Strategic data visualization for yield optimization.', icon: <CheckCircle />, count: stats?.metrics?.totalOffered || 0, link: '/admin?tab=analytics', label: 'Analyze Impact' }
                ].map((item, i) => (
                    <div key={i} onClick={() => navigate(item.link)} className="glass-card" style={{ padding: '3rem 2.5rem', borderRadius: '32px', cursor: 'pointer', border: '1px solid rgba(0,0,0,0.05)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                            <div style={{ background: 'var(--primary-glow)', width: '56px', height: '56px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                                {React.cloneElement(item.icon, { size: 28 })}
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#6366f1', lineHeight: 1, opacity: 0.9 }}>{item.count}</div>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--text-main)' }}>{item.title}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: 1.5, marginBottom: '2rem' }}>{item.desc}</p>
                        <div style={{ marginTop: 'auto', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {item.label} <ArrowRight size={16} />
                        </div>
                    </div>
                ))}
            </div>

            {/* STRATEGIC HISTORY */}
            <div 
                className="glass-card" 
                onClick={() => navigate('/history')}
                style={{ padding: '3rem', borderRadius: '32px', marginBottom: '4rem', cursor: 'pointer', transition: 'all 0.3s' }}
                onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.2)'; e.currentTarget.style.boxShadow = '0 20px 40px -20px rgba(0,0,0,0.05)'; }}
                onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.05)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                            <h3 style={{ fontSize: '1.5rem', margin: 0 }}>Strategic History: Last 3 Drives</h3>
                            <ArrowRight size={20} style={{ color: 'var(--primary)', opacity: 0.6 }} />
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>High-fidelity performance metrics from your most recent successful recruitments.</p>
                    </div>
                    <button className="btn btn-outline" style={{ borderRadius: '12px', fontSize: '0.8rem' }}>View Full History</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                    {drives.filter(d => d.status === 'Completed')
                        .sort((a, b) => new Date(b.date) - new Date(a.date))
                        .slice(0, 3).map(d => (
                        <div key={d.id} 
                             onClick={(e) => {
                                 e.stopPropagation();
                                 navigate('/history', { state: { driveId: d.id } });
                             }} 
                             style={{ padding: '2.5rem', background: '#fff', borderRadius: '32px', border: '1px solid var(--border-main)', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', minHeight: '220px', zIndex: 10, position: 'relative' }} 
                             onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-12px)'; e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0,0,0,0.05)'; e.currentTarget.style.borderColor = 'var(--primary)'; }} 
                             onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.02)'; e.currentTarget.style.borderColor = 'var(--border-main)'; }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#8b5cf6', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{d.college}</div>
                            <div style={{ fontWeight: 900, fontSize: '1.5rem', marginBottom: 'auto', color: 'var(--text-main)', lineHeight: 1.2 }}>{d.name}</div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '2rem' }}>
                                <div style={{ display: 'flex', gap: '2rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>Pipeline</div>
                                        <div style={{ fontWeight: 900, fontSize: '1.25rem', color: 'var(--text-main)' }}>{d.studentsCount || 0}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>Offers</div>
                                        <div style={{ fontWeight: 900, fontSize: '1.25rem', color: '#10b981' }}>{d.offersCount || 0}</div>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--primary)' }}>{d.studentsCount ? Math.round((d.offersCount / d.studentsCount) * 100) : 0}% Yield</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>{new Date(d.date).getFullYear()} Batch</div>
                                </div>
                            </div>
                        </div>
                        ))}
                </div>
            </div>
        </div>
    );
};

export default Home;
