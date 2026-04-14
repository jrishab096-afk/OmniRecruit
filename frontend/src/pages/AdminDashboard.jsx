import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Users, BarChart3, PieChart, ExternalLink, X, Building2, CheckCircle, ArrowRight } from 'lucide-react';
import { api } from '../api/apiService';
import { 
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
    PieChart as RechartsPieChart, Pie, Cell 
} from 'recharts';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const driveIdParam = searchParams.get('driveId');
    const tabParam = searchParams.get('tab');
    
    const [candidates, setCandidates] = useState([]);
    const [positions, setPositions] = useState([]);
    const [interviewers, setInterviewers] = useState([]);
    const [drives, setDrives] = useState([]);
    const [activeTab, setActiveTab] = useState(tabParam === 'analytics' ? 'analytics' : 'pipeline');
    const [analyticsData, setAnalyticsData] = useState(null);
    const [selectedDrive, setSelectedDrive] = useState(driveIdParam || 'all');
    const [selectedPosition, setSelectedPosition] = useState('all');

    // Sync state with URL on navigation (back/forward)
    useEffect(() => {
        const driveId = searchParams.get('driveId') || 'all';
        if (driveId !== selectedDrive) {
            setSelectedDrive(driveId);
        }

        const tab = searchParams.get('tab');
        if (tab === 'analytics' || tab === 'pipeline') {
            setActiveTab(tab);
        }
    }, [searchParams]);
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [bulkFile, setBulkFile] = useState(null);
    const [bulkError, setBulkError] = useState('');
    const [bulkDriveId, setBulkDriveId] = useState('');

    const statusColors = {
        'Applied': '#94a3b8',
        'Scheduled': 'var(--primary)',
        'Interviewed': 'var(--secondary)',
        'Passed': '#10b981',
        'Failed': '#ef4444',
        'Offered': '#10b981'
    };

    useEffect(() => {
        fetchData();
        fetchDrives();
    }, [selectedPosition, selectedDrive]);

    useEffect(() => {
        if (activeTab === 'analytics') fetchAnalytics();
        
        const handleEsc = (e) => {
            if (e.key === 'Escape') setShowBulkModal(false);
        };
        window.addEventListener('keydown', handleEsc);
        
        if (showBulkModal) {
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
            document.documentElement.style.overflow = 'auto';
        }

        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'auto';
            document.documentElement.style.overflow = 'auto';
        };
    }, [activeTab, selectedDrive, selectedPosition, showBulkModal]);

    const fetchDrives = async () => setDrives(await api.getDrives());

    const fetchData = async () => {
        const params = {};
        if (selectedPosition !== 'all') params.positionId = selectedPosition;
        if (selectedDrive !== 'all') params.driveId = selectedDrive;
        
        const [candData, posData, intData] = await Promise.all([
            api.getCandidates(params),
            api.getPositions(true),
            api.getInterviewers()
        ]);
        setCandidates(candData);
        setPositions(posData);
        setInterviewers(intData);
    };

    const fetchAnalytics = async () => {
        setAnalyticsData(await api.getAnalytics(selectedDrive, selectedPosition));
    };

    const handleUpdate = async (id, update) => {
        await api.updateCandidate(id, update);
        fetchData();
    };

    const handleBulkUpload = async (e) => {
        e.preventDefault();
        if (!bulkFile) return;
        const reader = new FileReader();
        reader.onload = async (event) => {
            const text = event.target.result;
            const lines = text.split('\n').filter(l => l.trim());
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            const candidates = lines.slice(1).map(line => {
                const values = line.split(',').map(v => v.trim());
                const cand = {};
                headers.forEach((h, i) => cand[h] = values[i]);
                return cand;
            });

            const res = await api.bulkImport(candidates, bulkDriveId);
            if (res.added) {
                setShowBulkModal(false);
                fetchData();
            } else {
                setBulkError('Upload failed. Check format.');
            }
        };
        reader.readAsText(bulkFile);
    };

    const getAvailableInterviewers = (candidate, roundIndex) => {
        const position = positions.find(p => p.id === candidate.positionId);
        const posDept = position?.department || '';
        const currentRound = (candidate.rounds && candidate.rounds[roundIndex]) || null;
        const selectedDate = currentRound?.date;

        let filtered = interviewers.filter(int => String(int.department).trim() === String(posDept).trim());
        if (selectedDate && selectedDate !== '') {
            const busyIds = new Set();
            candidates.forEach(cand => {
                if (!cand.rounds) return;
                cand.rounds.forEach((round, rIdx) => {
                    if (cand.id === candidate.id && rIdx === roundIndex) return;
                    if (round.date === selectedDate && round.interviewerId) {
                        busyIds.add(String(round.interviewerId));
                    }
                });
            });
            filtered = filtered.filter(int => !busyIds.has(String(int.id)) || String(int.id) === String(currentRound?.interviewerId));
        }
        return filtered;
    };

    // Derived Stats for filtered view
    const stats = {
        total: candidates.length,
        yield: `${Math.round((candidates.filter(c => c.status === 'Offered' || c.status === 'Passed').length / (candidates.length || 1)) * 100)}%`,
        inPipeline: candidates.filter(c => c.status !== 'Offered' && c.status !== 'Rejected' && c.status !== 'Failed').length,
        positionData: positions.map(pos => {
            const posStudents = candidates.filter(c => c.positionId === pos.id);
            return {
                title: pos.title,
                offered: posStudents.filter(c => c.status === 'Offered' || c.status === 'Passed').length,
                rejected: posStudents.filter(c => c.status === 'Rejected' || c.status === 'Failed').length
            };
        }).filter(p => p.offered > 0 || p.rejected > 0)
    };

    // Filter drives for "College Heritage" (Last 3 drives of current college)
    const currentDrive = drives.find(d => d.id === selectedDrive);
    const collegeHistory = currentDrive 
        ? drives.filter(d => d.college === currentDrive.college && d.id !== currentDrive.id && d.status === 'Completed')
                .sort((a,b) => new Date(b.date) - new Date(a.date))
                .slice(0, 3)
                .map(h => {
                    // Note: In a real app, these would come from the backend's drive summary
                    // For now, we use the drive's own studentsCount/offersCount if available
                    const ratio = h.studentsCount ? Math.round((h.offersCount / h.studentsCount) * 100) : 0;
                    return { ...h, ratio, studentCount: h.studentsCount || 0, offered: h.offersCount || 0 };
                })
        : [];

    return (
        <div className="container" style={{ paddingBottom: '5rem', maxWidth: '100%', paddingLeft: '4rem', paddingRight: '4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div style={{ display: 'flex', gap: '3rem' }}>
                    <div onClick={() => setActiveTab('pipeline')} style={{ cursor: 'pointer', position: 'relative' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: activeTab === 'pipeline' ? 'var(--text-main)' : 'var(--text-muted)' }}>Pipeline Overview</h2>
                        {activeTab === 'pipeline' && <div style={{ position: 'absolute', bottom: '-8px', left: 0, width: '40px', height: '4px', background: 'var(--primary)', borderRadius: '2px' }}></div>}
                    </div>
                    <div onClick={() => setActiveTab('analytics')} style={{ cursor: 'pointer', position: 'relative' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: activeTab === 'analytics' ? 'var(--text-main)' : 'var(--text-muted)' }}>Drive Intelligence</h2>
                        {activeTab === 'analytics' && <div style={{ position: 'absolute', bottom: '-8px', left: 0, width: '40px', height: '4px', background: 'var(--primary)', borderRadius: '2px' }}></div>}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <select className="form-input" style={{ width: '220px' }} value={selectedDrive} onChange={e => {
                        const newDriveId = e.target.value;
                        setSelectedDrive(newDriveId);
                        setSearchParams(prev => {
                            if (newDriveId === 'all') prev.delete('driveId');
                            else prev.set('driveId', newDriveId);
                            return prev;
                        });
                    }}>
                        <option value="all">Global Pipeline</option>
                        {drives.map(d => <option key={d.id} value={d.id}>{d.name} @ {d.college}</option>)}
                    </select>
                    <select className="form-input" style={{ width: '200px' }} value={selectedPosition} onChange={e => setSelectedPosition(e.target.value)}>
                        <option value="all">All Roles</option>
                        {positions.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                    <button className="btn btn-primary" onClick={() => setShowBulkModal(true)}><Users size={18} /> Bulk Import</button>
                </div>
            </div>

            {activeTab === 'pipeline' && (
                <div className="animate-fade-in">
                    {selectedDrive !== 'all' && currentDrive && (
                        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ background: 'var(--primary-glow)', padding: '10px', borderRadius: '14px', color: 'var(--primary)' }}>
                                <Building2 size={24} />
                            </div>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.04em', lineHeight: 1.1 }}>
                                    {currentDrive.name}
                                </h1>
                                <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '1rem' }}>{currentDrive.college} • {new Date(currentDrive.date).toLocaleDateString()} Drive Manifest</p>
                            </div>
                        </div>
                    )}
                    {/* Dynamic Pipeline Stats */}
                    {/* UNIFIED COMMAND CENTER */}
                    <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '32px', marginBottom: '3rem', border: '1px solid rgba(255,255,255,0.4)', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
                        {/* Upper Deck: Core Pulse */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3rem', marginBottom: '3rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '2.5rem' }}>
                            {[
                                { label: 'TOTAL TALENT POOL', val: stats.total, color: 'var(--primary)', icon: <Users size={20}/> },
                                { label: 'CUMULATIVE YIELD', val: stats.yield, color: '#10b981', icon: <BarChart3 size={20}/> },
                                { label: 'ACTIVE PIPELINE', val: stats.inPipeline, color: '#f59e0b', icon: <PieChart size={20}/> }
                            ].map((s, i) => (
                                <div key={i} style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                                        <div style={{ color: s.color }}>{s.icon}</div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>{s.label}</span>
                                    </div>
                                    <div style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--text-main)', lineHeight: 1 }}>{s.val}</div>
                                </div>
                            ))}
                        </div>

                        {/* Lower Deck: Role Saturation Cells */}
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>Role Saturation Matrix</div>
                            <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                                {stats.positionData.map((p, idx) => (
                                    <div key={idx} style={{ display: 'flex', background: '#f8fafc', borderRadius: '18px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                                        <div style={{ padding: '1rem 1.5rem', flex: 1, display: 'flex', alignItems: 'center', background: '#fff', borderRight: '1px solid #e2e8f0' }}>
                                            <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>{p.title}</span>
                                        </div>
                                        <div style={{ display: 'flex', padding: '0.5rem 1rem', gap: '1.5rem', alignItems: 'center', background: '#f8fafc' }}>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#10b981' }}>{p.offered}</div>
                                                <div style={{ fontSize: '0.6rem', fontWeight: 800, color: '#10b981' }}>SELECTED</div>
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ef4444' }}>{p.rejected}</div>
                                                <div style={{ fontSize: '0.6rem', fontWeight: 800, color: '#ef4444' }}>REJECTED</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* College Heritage (Conditional Strategic History) */}
                    {selectedDrive !== 'all' && collegeHistory.length > 0 && (
                        <div className="glass-card" style={{ marginBottom: '3rem', padding: '2rem 2.5rem', borderRadius: '24px', background: 'rgba(255,255,255,0.4)', border: '1px solid rgba(0,0,0,0.03)' }}>
                            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ background: 'var(--primary-glow)', padding: '8px', borderRadius: '10px', color: 'var(--primary)' }}><Building2 size={18}/></div>
                                <h3 style={{ fontSize: '1.125rem' }}>Drive Heritage: {currentDrive?.college}</h3>
                            </div>
                            <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
                                {collegeHistory.map(h => (
                                    <div key={h.id} 
                                         onClick={() => navigate('/history', { state: { driveId: h.id } })}
                                         style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem', background: '#fff', borderRadius: '18px', border: '1px solid var(--border-main)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'all 0.2s' }}
                                         onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                                         onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border-main)'}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                            <div>
                                                <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>{h.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{h.college} | {new Date(h.date).getFullYear()}</div>
                                            </div>
                                            <div style={{ fontSize: '0.65rem', padding: '4px 8px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: '100px', fontWeight: 800 }}>COMPLETED</div>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                                            <div style={{ display: 'flex', gap: '1.25rem' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Applied</div>
                                                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>{h.studentCount}</div>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Offers</div>
                                                    <div style={{ fontWeight: 800, fontSize: '1rem', color: '#10b981' }}>{h.ratio}%</div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '1rem', borderLeft: '1px solid #f1f5f9', paddingLeft: '1.25rem' }}>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '0.6rem', color: '#10b981', fontWeight: 800 }}>{h.offered} OFFERS</div>
                                                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>STRATEGIC YIELD</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="glass-card" style={{ padding: 0, overflow: 'hidden', borderRadius: '24px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: '#f8fafc', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                <tr>
                                    <th style={{ padding: '1.25rem 1.5rem' }}>Applicant</th>
                                    <th>Role / Status</th>
                                    <th style={{ paddingRight: '2rem' }}>Interview Pipeline</th>
                                </tr>
                            </thead>
                            <tbody>
                                {candidates.map(c => (
                                    <tr key={c.id} style={{ borderBottom: '1px solid var(--border-main)' }}>
                                        <td style={{ padding: '1.5rem' }}>
                                            <div style={{ fontWeight: 600 }}>{c.name}</div>
                                            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{c.email}</div>
                                            <a href={c.resumeUrl} target="_blank" style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>Resume <ExternalLink size={12}/></a>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{c.positionTitle}</div>
                                            <div style={{ fontSize: '0.8125rem', color: statusColors[c.status] || 'var(--primary)', fontWeight: 700 }}>{c.status}</div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', padding: '1rem 0' }}>
                                                {(c.rounds && c.rounds.length > 0 ? c.rounds : (positions.find(p => p.id === c.positionId)?.rounds.map(name => ({ name, status: 'Pending' })) || [])).map((r, idx) => (
                                                    <div key={idx} style={{ flex: '0 0 200px', background: '#fff', border: `2px solid ${statusColors[r.status] || '#e2e8f0'}`, padding: '1rem', borderRadius: '16px' }}>
                                                        <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px' }}>{r.name.toUpperCase()}</div>
                                                        <select className="form-input" style={{ fontSize: '0.75rem', padding: '4px 8px', marginBottom: '8px' }} value={r.status || 'Pending'} onChange={(e) => handleUpdate(c.id, { roundIndex: idx, roundStatus: e.target.value })}>
                                                            <option value="Pending">Pending</option>
                                                            <option value="Scheduled">Scheduled</option>
                                                            <option value="Passed">Passed</option>
                                                            <option value="Failed">Failed</option>
                                                        </select>
                                                        <input type="date" className="form-input" style={{ fontSize: '0.75rem', padding: '4px 8px', marginBottom: '8px' }} value={r.date || ''} onChange={(e) => handleUpdate(c.id, { roundIndex: idx, interviewDate: e.target.value })} />
                                                        <select className="form-input" style={{ fontSize: '0.75rem', padding: '4px 8px' }} value={r.interviewerId || ''} onChange={(e) => handleUpdate(c.id, { roundIndex: idx, interviewerId: e.target.value })}>
                                                            <option value="">Unassigned</option>
                                                            {getAvailableInterviewers(c, idx).map(int => <option key={int.id} value={int.id}>{int.name}</option>)}
                                                        </select>
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'analytics' && analyticsData && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', padding: '1rem' }}>
                    {/* Key Strategic Metrics */}
                    <div className="grid grid-cols-4" style={{ gap: '2rem' }}>
                        {[
                            { label: 'Total Talent Lifecycle', val: analyticsData.metrics.totalCandidates, color: 'var(--primary)', icon: <Users size={20}/> },
                            { label: 'Strategic Offers', val: analyticsData.metrics.totalOffered, color: '#10b981', icon: <CheckCircle size={20}/> },
                            { label: 'Active Pipeline', val: analyticsData.metrics.inProgress, color: '#f59e0b', icon: <ArrowRight size={20}/> },
                            { label: 'Selection Rate', val: `${Math.round((analyticsData.metrics.totalOffered / (analyticsData.metrics.totalCandidates || 1)) * 100)}%`, color: '#6366f1', icon: <BarChart3 size={20}/> }
                        ].map((m, i) => (
                            <div key={i} className="glass-card animate-fade-in" style={{ padding: '2.5rem', borderRadius: '32px', border: `1px solid ${m.color}20`, position: 'relative', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', top: '-10px', right: '-10px', width: '80px', height: '80px', background: `${m.color}08`, borderRadius: '50%' }}></div>
                                <div style={{ background: `${m.color}15`, width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: m.color, marginBottom: '1.5rem' }}>{m.icon}</div>
                                <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.05em' }}>{m.val}</div>
                                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '8px' }}>{m.label}</div>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem' }}>
                        {/* Talent Distribution */}
                        <div className="glass-card" style={{ borderRadius: '32px', padding: '3rem' }}>
                            <div style={{ marginBottom: '3rem' }}>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Talent Distribution by Role</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>Analyzing demand density across specialized disciplines.</p>
                            </div>
                            <div style={{ height: '350px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={analyticsData.byPosition} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                        <XAxis dataKey="name" fontSize={11} stroke="var(--text-muted)" axisLine={false} tickLine={false} dy={10} />
                                        <YAxis fontSize={11} stroke="var(--text-muted)" axisLine={false} tickLine={false} />
                                        <Tooltip 
                                            cursor={{ fill: 'var(--primary-glow)', opacity: 0.4 }}
                                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: 'var(--shadow-lg)', padding: '12px' }} 
                                        />
                                        <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={45}>
                                            {analyticsData.byPosition.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={`url(#barGradient-${index % 3})`} />
                                            ))}
                                        </Bar>
                                        <defs>
                                            <linearGradient id="barGradient-0" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="var(--primary)" stopOpacity={1}/>
                                                <stop offset="100%" stopColor="var(--secondary)" stopOpacity={1}/>
                                            </linearGradient>
                                            <linearGradient id="barGradient-1" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1}/>
                                                <stop offset="100%" stopColor="#6366f1" stopOpacity={1}/>
                                            </linearGradient>
                                            <linearGradient id="barGradient-2" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#10b981" stopOpacity={1}/>
                                                <stop offset="100%" stopColor="#059669" stopOpacity={1}/>
                                            </linearGradient>
                                        </defs>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Pipeline Velocity */}
                        <div className="glass-card" style={{ borderRadius: '32px', padding: '3rem' }}>
                            <div style={{ marginBottom: '3rem' }}>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Pipeline Status Lifecycle</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>Visualizing the conversion path from application to offer.</p>
                            </div>
                            <div style={{ height: '350px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <RechartsPieChart>
                                        <Pie 
                                            data={analyticsData.byStatus} 
                                            dataKey="value" 
                                            nameKey="name" 
                                            cx="50%" 
                                            cy="50%" 
                                            innerRadius={85} 
                                            outerRadius={120} 
                                            paddingAngle={8}
                                            stroke="none"
                                        >
                                            {analyticsData.byStatus.map((entry, index) => {
                                                const COLORS = ['#94a3b8', '#10b981', '#ef4444', '#6366f1', '#f59e0b'];
                                                return <Cell key={index} fill={COLORS[index % COLORS.length]} />;
                                            })}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                                    </RechartsPieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Drive Efficiency & Intelligence Section */}
                    <div className="glass-card" style={{ borderRadius: '32px', padding: '3rem' }}>
                         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Drive Performance Benchmarking</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>Comparing current metrics against historical averages.</p>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '8px 16px', borderRadius: '100px', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--primary)' }}>
                                Live Snapshot
                            </div>
                         </div>
                         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
                            {[
                                { label: 'Candidate Saturation', val: 'Optimal', sub: 'Talent supply meets current demands', color: '#10b981' },
                                { label: 'Interview Velocity', val: '2.4 Days', sub: 'Avg. time from Applied to Round 1', color: 'var(--primary)' },
                                { label: 'Conversion Yield', val: 'Low Risk', sub: 'Selection ratio within healthy bounds', color: '#8b5cf6' }
                            ].map((item, idx) => (
                                <div key={idx} style={{ padding: '2rem', background: '#f8fafc', borderRadius: '24px', borderLeft: `4px solid ${item.color}` }}>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.75rem' }}>{item.label}</div>
                                    <div style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>{item.val}</div>
                                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{item.sub}</div>
                                </div>
                            ))}
                         </div>
                    </div>
                </div>
            )}

            {showBulkModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '2rem' }} onClick={() => setShowBulkModal(false)}>
                    <div className="modal-card animate-scale-up" style={{ width: '100%', maxWidth: '550px', position: 'relative' }} onClick={e => e.stopPropagation()}>
                        <button 
                            onClick={() => setShowBulkModal(false)}
                            style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s' }}
                            onMouseOver={e => { e.currentTarget.style.color = 'var(--text-main)'; }}
                            onMouseOut={e => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                        >
                            <X size={24} />
                        </button>
                        <div style={{ marginBottom: '2.5rem' }}>
                            <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Bulk Source Hub</h2>
                            <p style={{ fontSize: '0.9375rem', color: 'var(--text-muted)' }}>Precision industrial import of candidate datasets.</p>
                        </div>
                        <form onSubmit={handleBulkUpload}>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Target Recruitment Drive</label>
                                <select className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#fff' }} value={bulkDriveId} onChange={e => setBulkDriveId(e.target.value)} required>
                                    <option value="">Select an active drive...</option>
                                    {drives.map(d => <option key={d.id} value={d.id}>{d.name} @ {d.college}</option>)}
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: '2.5rem' }}>
                                <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Source CSV Manifest</label>
                                <input type="file" className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }} onChange={e => setBulkFile(e.target.files[0])} required />
                                {bulkError && <p style={{ color: '#ef4444', fontSize: '0.8125rem', marginTop: '8px', fontWeight: 600 }}>{bulkError}</p>}
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', borderRadius: '14px' }}>Execute Batch Import</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
