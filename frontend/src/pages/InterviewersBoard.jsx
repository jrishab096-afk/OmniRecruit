import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import { api } from '../api/apiService';

const InterviewersBoard = () => {
    const [interviewers, setInterviewers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [interviewerToDelete, setInterviewerToDelete] = useState(null);
    const [editingInt, setEditingInt] = useState(null);
    const [formData, setFormData] = useState({ name: '', email: '', department: '' });

    useEffect(() => { 
        fetchInterviewers(); 
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                setIsModalOpen(false);
                setIsConfirmOpen(false);
                setEditingInt(null);
                setInterviewerToDelete(null);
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
    }, [isModalOpen, isConfirmOpen]);

    const fetchInterviewers = async () => setInterviewers(await api.getInterviewers());

    const departments = ['Engineering', 'Management', 'QA', 'HR', 'Design', 'Infrastructure', 'Marketing', 'Finance'];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingInt) {
            await api.updateInterviewer(editingInt.id, formData);
        } else {
            await api.addInterviewer(formData);
        }
        setIsModalOpen(false);
        setEditingInt(null);
        setFormData({ name: '', email: '', department: '' });
        fetchInterviewers();
    };

    const handleDelete = async () => {
        if (interviewerToDelete) {
            await api.deleteInterviewer(interviewerToDelete);
            setIsConfirmOpen(false);
            setInterviewerToDelete(null);
            fetchInterviewers();
        }
    };

    return (
        <>
            <div className="container animate-fade-in" style={{ paddingTop: '6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <h1 style={{ fontSize: '3rem', fontWeight: 800 }}>Interviewer Registry</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Expert panel configuration for across departments.</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setEditingInt(null); setIsModalOpen(true); }}><Plus size={20} /> Register Expert</button>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden', borderRadius: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr 1fr', padding: '1.25rem 2rem', background: '#f8fafc', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <span>Interviewer</span>
                    <span>Dept</span>
                    <span>Email</span>
                    <span style={{ textAlign: 'right' }}>Actions</span>
                </div>
                {interviewers.map(int => (
                    <div 
                        key={int.id} 
                        style={{ 
                            display: 'grid', 
                            gridTemplateColumns: '2fr 1fr 2fr 1fr', 
                            padding: '1.25rem 2rem', 
                            borderBottom: '1px solid var(--border-main)', 
                            alignItems: 'center',
                            transition: 'background 0.2s ease',
                            cursor: 'default'
                        }}
                        onMouseOver={e => e.currentTarget.style.background = '#ffffff'}
                        onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ width: '40px', height: '40px', background: 'var(--primary-glow)', color: 'var(--primary)', fontWeight: 800, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{int.name.charAt(0)}</div>
                            <span style={{ fontWeight: 600 }}>{int.name}</span>
                        </div>
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{int.department}</span>
                        <span style={{ fontSize: '0.875rem' }}>{int.email}</span>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button onClick={() => { setEditingInt(int); setFormData(int); setIsModalOpen(true); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.2)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}><Edit3 size={18} /></button>
                            <button onClick={() => { setInterviewerToDelete(int.id); setIsConfirmOpen(true); }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.2)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}><Trash2 size={18} /></button>
                        </div>
                    </div>
                ))}
            </div>

        </div>
        
        {isModalOpen && (
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '2rem' }} onClick={() => { setIsModalOpen(false); setEditingInt(null); }}>
                <div className="modal-card animate-scale-up" style={{ width: '100%', maxWidth: '500px', position: 'relative' }} onClick={e => e.stopPropagation()}>
                    <button 
                        onClick={() => { setIsModalOpen(false); setEditingInt(null); }}
                        style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseOver={e => { e.currentTarget.style.color = 'var(--text-main)'; }}
                        onMouseOut={e => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                    >
                        <X size={24} />
                    </button>
                    <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '2.5rem', color: 'var(--text-main)' }}>{editingInt ? 'Edit Profile' : 'Register New Expert'}</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</label>
                            <input className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }} required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                        </div>
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
                            <input type="email" className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }} required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                        </div>
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Department Specialist</label>
                            <select className="form-input" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#fff' }} required value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
                                <option value="">Select Department</option>
                                {departments.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
                            <button type="button" className="btn btn-outline" style={{ flex: 1, padding: '14px', borderRadius: '14px' }} onClick={() => { setIsModalOpen(false); setEditingInt(null); }}>Discard</button>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '14px', borderRadius: '14px' }}>Save Profile</button>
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
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.75rem', color: 'var(--text-main)' }}>Remove Expert</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: 1.5, marginBottom: '2rem' }}>
                        Are you certain you want to remove this interviewer from the expert registry? This action cannot be undone and will affect scheduling.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn btn-outline" style={{ flex: 1, padding: '12px', borderRadius: '12px' }} onClick={() => setIsConfirmOpen(false)}>Cancel</button>
                        <button className="btn" style={{ flex: 1, background: '#ef4444', color: '#ffffff', padding: '12px', borderRadius: '12px' }} onClick={handleDelete}>Confirm Removal</button>
                    </div>
                </div>
            </div>
        )}
    </>
    );
};

export default InterviewersBoard;
