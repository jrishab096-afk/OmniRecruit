import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit3, Trash2, Building2, X } from 'lucide-react';
import { api } from '../api/apiService';

const Drives = () => {
    const navigate = useNavigate();
    const [drives, setDrives] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [driveToDelete, setDriveToDelete] = useState(null);
    const [editingDrive, setEditingDrive] = useState(null);
    const [collegeSearch, setCollegeSearch] = useState('');
    const [formData, setFormData] = useState({ name: '', college: '', date: '', status: 'Upcoming' });

    useEffect(() => { 
        fetchDrives(); 
        
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                setIsModalOpen(false);
                setIsConfirmOpen(false);
                setEditingDrive(null);
                setDriveToDelete(null);
            }
        };
        window.addEventListener('keydown', handleEsc);
        
        if (isModalOpen || isConfirmOpen) {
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
    }, [isModalOpen]);

    const fetchDrives = async () => {
        setDrives(await api.getDrives());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingDrive) {
            await api.updateDrive(editingDrive.id, formData);
        } else {
            await api.createDrive(formData);
        }
        setIsModalOpen(false);
        setEditingDrive(null);
        setFormData({ name: '', college: '', date: '', status: 'Upcoming' });
        fetchDrives();
    };

    const handleDelete = async () => {
        if (driveToDelete) {
            await api.deleteDrive(driveToDelete);
            setIsConfirmOpen(false);
            setDriveToDelete(null);
            fetchDrives();
        }
    };

    return (
        <>
            <div className="container animate-fade-in" style={{ paddingTop: '6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '0.5rem' }}>Drive Registry</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Institutional heritage and active campus recruitment orchestration.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <input 
                        type="text" 
                        placeholder="Search Institution..." 
                        className="form-input" 
                        style={{ width: '300px' }}
                        value={collegeSearch}
                        onChange={e => setCollegeSearch(e.target.value)}
                    />
                    <button className="btn btn-primary" onClick={() => { setEditingDrive(null); setIsModalOpen(true); }}>
                        <Plus size={20} /> Create New Drive
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2.5rem' }}>
                {drives.filter(d => d.college.toLowerCase().includes(collegeSearch.toLowerCase())).map(drive => (
                    <div 
                        key={drive.id} 
                        onClick={() => navigate(`/admin?driveId=${drive.id}`)} 
                        className="glass-card animate-fade-in" 
                        style={{ 
                            borderRadius: '32px', 
                            padding: '2.5rem', 
                            cursor: 'pointer', 
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                            position: 'relative' 
                        }} 
                        onMouseOver={e => {
                            e.currentTarget.style.transform = 'translateY(-12px) scale(1.01)';
                            e.currentTarget.style.background = '#ffffff';
                            e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.06)';
                        }} 
                        onMouseOut={e => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
                            e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(31, 38, 135, 0.05)';
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
                            <div style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '6px 16px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                {drive.status}
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }} onClick={e => e.stopPropagation()}>
                                <button onClick={() => { setEditingDrive(drive); setFormData(drive); setIsModalOpen(true); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color = 'var(--primary)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}><Edit3 size={18} /></button>
                                <button onClick={() => { setDriveToDelete(drive.id); setIsConfirmOpen(true); }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s', opacity: 0.7 }} onMouseOver={e => e.currentTarget.style.opacity = '1'} onMouseOut={e => e.currentTarget.style.opacity = '0.7'}><Trash2 size={18} /></button>
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{drive.name}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Building2 size={16} /> {drive.college}
                        </p>
                        
                        <div style={{ marginBottom: '1.5rem', background: '#f8fafc', padding: '12px', borderRadius: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                                <span>DRIVE HEALTH</span>
                                <span style={{ color: 'var(--primary)' }}>{drive.id.startsWith('drive-hist') ? '100% Finalized' : 'Optimal'}</span>
                            </div>
                            <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px' }}>
                                <div style={{ width: drive.id.startsWith('drive-hist') ? '100%' : '65%', height: '100%', background: 'var(--primary)', borderRadius: '3px' }}></div>
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--border-main)', paddingTop: '2rem', marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px' }}>Drive Date</div>
                                <div style={{ fontWeight: 800, fontSize: '1.125rem' }}>{new Date(drive.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                            </div>
                            <div className="btn btn-outline" style={{ padding: '10px 20px', fontSize: '0.875rem', borderRadius: '12px' }}>View Students</div>
                        </div>
                    </div>
                ))}
                </div>
            </div>

            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '2rem' }} onClick={() => setIsModalOpen(false)}>
                    <div className="modal-card animate-scale-up" style={{ width: '100%', maxWidth: '550px', position: 'relative' }} onClick={e => e.stopPropagation()}>
                        <button 
                            onClick={() => { setIsModalOpen(false); setEditingDrive(null); }}
                            style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s' }}
                            onMouseOver={e => { e.currentTarget.style.color = 'var(--text-main)'; }}
                            onMouseOut={e => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                        >
                            <X size={24} />
                        </button>
                        <div style={{ marginBottom: '2.5rem' }}>
                            <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem', color: 'var(--text-main)' }}>{editingDrive ? 'Update Configuration' : 'Initiate New Drive'}</h2>
                            <p style={{ fontSize: '0.9375rem', color: 'var(--text-muted)' }}>Configure the institutional parameters for your next campus engagement.</p>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Drive Identifier</label>
                                <input className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }} placeholder="e.g. Batch 2026 Phase 1" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            </div>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Target Institution</label>
                                <input className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }} placeholder="e.g. IIT Bombay" required value={formData.college} onChange={e => setFormData({...formData, college: e.target.value})} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                <div className="form-group">
                                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Drive Date</label>
                                    <input type="date" className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }} required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lifecycle Status</label>
                                    <select className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#fff' }} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                        <option value="Upcoming">Upcoming</option>
                                        <option value="Active">Active</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
                                <button type="button" className="btn btn-outline" style={{ flex: 1, padding: '14px', borderRadius: '14px' }} onClick={() => { setIsModalOpen(false); setEditingDrive(null); }}>Discard</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '14px', borderRadius: '14px' }}>{editingDrive ? 'Update Drive' : 'Initiate Engagement'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {isConfirmOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '2rem' }} onClick={() => setIsConfirmOpen(false)}>
                    <div className="modal-card animate-scale-up" style={{ width: '100%', maxWidth: '400px', textAlign: 'center', position: 'relative' }} onClick={e => e.stopPropagation()}>
                        <button 
                            onClick={() => setIsConfirmOpen(false)}
                            style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                        >
                            <X size={20} />
                        </button>
                        <div style={{ width: '64px', height: '64px', background: '#fee2e2', color: '#ef4444', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                            <Trash2 size={32} />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.75rem', color: 'var(--text-main)' }}>Confirm Deletion</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: 1.5, marginBottom: '2rem' }}>
                            Are you sure you want to decouple this drive? This will permanently unlink all student applications from this institutional record.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn btn-outline" style={{ flex: 1, padding: '12px', borderRadius: '12px' }} onClick={() => setIsConfirmOpen(false)}>Cancel</button>
                            <button className="btn" style={{ flex: 1, background: '#ef4444', color: '#ffffff', padding: '12px', borderRadius: '12px' }} onClick={handleDelete}>Delete Permanently</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Drives;
