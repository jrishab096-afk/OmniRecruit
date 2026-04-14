import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Lock, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    return (
        <nav className="animate-fade-in" style={{ position: 'sticky', top: '1.5rem', zIndex: 1000, padding: '0 2.5rem' }}>
            <div className="glass nav-inner">
                <Link to="/" className="logo">PLACEMENT <span style={{opacity: 0.6, fontWeight: 400}}>AI</span></Link>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    {user ? (
                        <>
                            <Link to="/admin" className="nav-link" style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-main)' }}>Global Pipeline</Link>
                            <Link to="/drives" className="nav-link" style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-main)' }}>Placement Drives</Link>
                            <Link to="/interviewers" className="nav-link" style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-main)' }}>Interviewers</Link>
                            <button onClick={logout} className="btn btn-outline" style={{ padding: '0.625rem', marginLeft: '1rem', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' }}>
                                <LogOut size={18} />
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="btn btn-primary" style={{ padding: '0.625rem 1.5rem', fontSize: '0.875rem' }}>
                            <Lock size={18} /> Internal Access
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
