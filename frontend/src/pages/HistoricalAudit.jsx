import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building2, Calendar, Users, CheckCircle, XCircle, Search, ArrowLeft, Download, ChevronRight } from 'lucide-react';
import { api } from '../api/apiService';

const HistoricalAudit = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [drives, setDrives] = useState([]);
    const [selectedDrive, setSelectedDrive] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedYear, setSelectedYear] = useState('2025');

    const handleExportCSV = () => {
        if (!filteredCandidates.length) return;
        const headers = ['Name', 'Email', 'Position', 'Status'];
        const rows = filteredCandidates.map(c => [
            `"${c.name}"`,
            `"${c.email}"`,
            `"${c.positionTitle}"`,
            `"${c.status}"`
        ]);
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `Audit_Manifest_${selectedDrive.college}_${selectedYear}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        const fetchDrives = async () => {
            const allDrives = await api.getDrives();
            const completed = allDrives.filter(d => d.status === 'Completed');
            setDrives(completed);
            
            // Re-evaluating selection based on latest navigation state
            const stateDriveId = location.state?.driveId;
            if (stateDriveId) {
                const targetDrive = completed.find(d => d.id === stateDriveId);
                if (targetDrive) {
                    setSelectedDrive(targetDrive);
                    setSelectedYear(new Date(targetDrive.date).getFullYear().toString());
                }
            } else if (!selectedDrive && completed.length > 0) {
                // Initial default selection if no state provided
                const defaultDrive = completed[0];
                setSelectedDrive(defaultDrive);
                setSelectedYear(new Date(defaultDrive.date).getFullYear().toString());
            }
            setLoading(false);
        };
        fetchDrives();
    }, [location.state]); // Re-run when navigation state changes

    useEffect(() => {
        if (selectedDrive) {
            setLoading(true);
            api.getCandidates({ driveId: selectedDrive.id }).then(data => {
                setCandidates(data);
                setLoading(false);
            });
        }
    }, [selectedDrive]);

    const filteredColleges = [...new Set(drives.map(d => d.college))];
    const filteredCandidates = candidates.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.positionTitle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDriveChange = (college, year) => {
        const drive = drives.find(d => d.college === college && new Date(d.date).getFullYear().toString() === year);
        if (drive) setSelectedDrive(drive);
        setSelectedYear(year);
    };

    if (!selectedDrive && !loading) return <div className="container">No historical data found.</div>;

    return (
        <div className="container animate-fade-in" style={{ paddingTop: '6rem', maxWidth: '1400px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <button onClick={() => navigate(-1)} style={{ background: '#fff', border: '1px solid #e2e8f0', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary)'} onMouseOut={e => e.currentTarget.style.borderColor = '#e2e8f0'}>
                    <ArrowLeft size={18} />
                </button>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>Historical Intelligence</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Institutional yield auditing and candidate manifest verification.</p>
                </div>
            </div>

            {/* TOP TASKBAR */}
            <div style={{ position: 'sticky', top: '5.5rem', zIndex: 50, marginBottom: '2rem' }}>
                <div className="glass-card" style={{ padding: '1rem 2rem', borderRadius: '20px', border: '1px solid rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '2rem', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Building2 size={18} style={{ color: 'var(--primary)' }} />
                        <select 
                            value={selectedDrive?.college || ''} 
                            onChange={(e) => {
                                const year = selectedYear;
                                const college = e.target.value;
                                const drive = drives.find(d => d.college === college && new Date(d.date).getFullYear().toString() === year);
                                if (drive) {
                                    setSelectedDrive(drive);
                                } else {
                                    // Find any drive for this college if the specific year doesn't exist
                                    const anyDrive = drives.find(d => d.college === college);
                                    if (anyDrive) {
                                        setSelectedDrive(anyDrive);
                                        setSelectedYear(new Date(anyDrive.date).getFullYear().toString());
                                    }
                                }
                            }}
                            style={{ background: 'none', border: 'none', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', cursor: 'pointer', outline: 'none' }}
                        >
                            {filteredColleges.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div style={{ width: '1px', height: '24px', background: '#e2e8f0' }}></div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Calendar size={18} style={{ color: 'var(--primary)' }} />
                        <select 
                            value={selectedYear} 
                            onChange={(e) => handleDriveChange(selectedDrive?.college, e.target.value)}
                            style={{ background: 'none', border: 'none', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', cursor: 'pointer', outline: 'none' }}
                        >
                            {['2025', '2024', '2023'].map(y => {
                                const hasDrive = drives.some(d => d.college === selectedDrive?.college && new Date(d.date).getFullYear().toString() === y);
                                return <option key={y} value={y} disabled={!hasDrive}>{y} Drive {!hasDrive ? '(No Data)' : ''}</option>
                            })}
                        </select>
                    </div>

                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pipeline</div>
                            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-main)' }}>{candidates.length}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Yield</div>
                            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#10b981' }}>{candidates.filter(c => c.status === 'Offered').length}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'block' }}>
                {/* Main Content Area */}
                <div className="glass-card" style={{ padding: '3rem', borderRadius: '32px', minHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                    {loading ? (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="animate-spin" style={{ width: '48px', height: '48px', border: '4px solid var(--primary-glow)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
                        </div>
                    ) : (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem', paddingBottom: '2.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                                        <div style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '4px 12px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase' }}>{selectedYear} Drive Audit</div>
                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#cbd5e1' }}></div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>{selectedDrive.college}</div>
                                    </div>
                                    <h2 style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.04em', lineHeight: 1.1 }}>{selectedDrive.name}</h2>
                                </div>
                                <div style={{ display: 'flex', gap: '2.5rem' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>Pipeline</div>
                                        <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-main)' }}>{candidates.length}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>Yield</div>
                                        <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#10b981' }}>{candidates.filter(c => c.status === 'Offered').length}</div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <div style={{ position: 'relative', width: '400px' }}>
                                    <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input 
                                        type="text" 
                                        placeholder="Search candidates or roles..." 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="form-input"
                                        style={{ paddingLeft: '3rem', borderRadius: '14px', height: '48px', border: '1px solid #e2e8f0' }}
                                    />
                                </div>
                                <button 
                                    onClick={handleExportCSV}
                                    className="btn btn-outline" 
                                    style={{ height: '48px', borderRadius: '14px' }}
                                >
                                    Export CSV <Download size={16} />
                                </button>
                            </div>

                            <div style={{ flex: 1 }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ textAlign: 'left', borderBottom: '2px solid #f1f5f9' }}>
                                            <th style={{ padding: '1.25rem 0', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Candidate</th>
                                            <th style={{ padding: '1.25rem 0', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Position</th>
                                            <th style={{ padding: '1.25rem 0', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'right' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCandidates.map(c => (
                                            <tr key={c.id} style={{ borderBottom: '1px solid #f8fafc' }} className="hover-row">
                                                <td style={{ padding: '1.5rem 0' }}>
                                                    <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '1rem' }}>{c.name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.email}</div>
                                                </td>
                                                <td style={{ fontSize: '0.9rem', fontWeight: 600, color: '#4b5563' }}>{c.positionTitle}</td>
                                                <td style={{ padding: '1.5rem 0', textAlign: 'right' }}>
                                                    <span style={{ 
                                                        padding: '6px 16px', 
                                                        borderRadius: '100px', 
                                                        fontSize: '0.65rem', 
                                                        fontWeight: 900, 
                                                        background: c.status === 'Offered' ? '#ecfdf5' : '#fff1f2',
                                                        color: c.status === 'Offered' ? '#10b981' : '#ef4444',
                                                        border: `1.5px solid ${c.status === 'Offered' ? '#dcfce7' : '#ffe4e6'}`,
                                                        display: 'inline-block',
                                                        minWidth: '100px',
                                                        textAlign: 'center'
                                                    }}>
                                                        {c.status.toUpperCase()}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredCandidates.length === 0 && (
                                    <div style={{ padding: '5rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No candidates found matching your search.
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HistoricalAudit;
