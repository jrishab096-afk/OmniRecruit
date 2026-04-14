import React, { useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Calendar, 
    Users, 
    History, 
    ChevronRight, 
    LogOut,
    Menu,
    X,
    Building2,
    PieChart,
    BrainCircuit
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Sync sidebar width with layout
    React.useEffect(() => {
        const width = isCollapsed ? '80px' : '280px';
        document.documentElement.style.setProperty('--sidebar-width', width);
    }, [isCollapsed]);

    const menuItems = [
        { 
            title: 'Intelligence Hub', 
            icon: <LayoutDashboard size={20} />, 
            path: '/',
            exact: true 
        },
        { 
            title: 'Active Cycles', 
            icon: <Calendar size={20} />, 
            path: '/drives' 
        },
        { 
            title: 'Recruitment Ops', 
            icon: <Users size={20} />, 
            path: '/admin',
            subItems: [
                { title: 'Live Pipeline', path: '/admin?tab=pipeline' },
                { title: 'Yield Analytics', path: '/admin?tab=analytics' }
            ]
        },
        { 
            title: 'Audit Vault', 
            icon: <History size={20} />, 
            path: '/history' 
        },
        { 
            title: 'Interviewers', 
            icon: <BrainCircuit size={20} />, 
            path: '/interviewers' 
        }
    ];

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path.split('?')[0]);
    };

    const NavItem = ({ item }) => {
        const active = isActive(item.path);
        const [isOpen, setIsOpen] = useState(active);

        return (
            <div style={{ marginBottom: '4px' }}>
                <Link 
                    to={item.path}
                    onClick={() => item.subItems && setIsOpen(!isOpen)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 16px',
                        borderRadius: '12px',
                        color: active ? 'var(--primary)' : 'var(--text-muted)',
                        background: active ? 'var(--primary-glow)' : 'transparent',
                        textDecoration: 'none',
                        fontSize: '0.9rem',
                        fontWeight: active ? 800 : 600,
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        position: 'relative',
                        justifyContent: isCollapsed ? 'center' : 'flex-start'
                    }}
                    className="sidebar-link"
                >
                    <div style={{ minWidth: '24px', display: 'flex', justifyContent: 'center' }}>{item.icon}</div>
                    {!isCollapsed && (
                        <>
                            <span style={{ marginLeft: '12px', flex: 1 }}>{item.title}</span>
                            {item.subItems && (
                                <ChevronRight 
                                    size={16} 
                                    style={{ 
                                        transform: isOpen ? 'rotate(90deg)' : 'none',
                                        transition: 'transform 0.2s',
                                        opacity: 0.5
                                    }} 
                                />
                            )}
                        </>
                    )}
                    {active && !isCollapsed && (
                        <div style={{ position: 'absolute', left: 0, top: '25%', height: '50%', width: '4px', background: 'var(--primary)', borderRadius: '0 4px 4px 0' }}></div>
                    )}
                </Link>
                {item.subItems && isOpen && !isCollapsed && (
                    <div style={{ marginLeft: '32px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {item.subItems.map((sub, idx) => (
                            <Link 
                                key={idx} 
                                to={sub.path}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    fontSize: '0.8rem',
                                    color: location.search.includes(sub.path.split('=')[1]) || (location.pathname === sub.path && !location.search) ? 'var(--text-main)' : 'var(--text-muted)',
                                    fontWeight: location.search.includes(sub.path.split('=')[1]) ? 800 : 500,
                                    textDecoration: 'none',
                                    transition: 'all 0.2s',
                                    opacity: 0.8
                                }}
                            >
                                {sub.title}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    if (!user) return null;

    return (
        <>
            {/* Mobile Toggle */}
            <button 
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                style={{ position: 'fixed', top: '20px', left: '20px', zIndex: 1000, background: '#fff', border: '1px solid #e2e8f0', padding: '10px', borderRadius: '12px', display: 'none' }}
                className="mobile-only-flex"
            >
                {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <aside 
                style={{
                    position: 'fixed',
                    left: 0,
                    top: 0,
                    height: '100vh',
                    width: isCollapsed ? '80px' : '280px',
                    background: '#fff',
                    borderRight: '1px solid rgba(0,0,0,0.06)',
                    padding: '2rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 900,
                    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '4px 0 20px rgba(0,0,0,0.02)'
                }}
                className={isMobileOpen ? 'mobile-sidebar-open' : 'sidebar-aside'}
            >
                {/* Brand & Toggle Hub */}
                <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: isCollapsed ? 0 : '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                            <Building2 size={24} />
                        </div>
                        {!isCollapsed && (
                            <div style={{ marginLeft: '12px' }}>
                                <div style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--text-main)', letterSpacing: '-0.02em', lineHeight: 1 }}>OmniRecruit</div>
                                <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px' }}>ERP Suite</div>
                            </div>
                        )}
                    </div>
                    
                    {/* Integrated Kinetic Toggle */}
                    <button 
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        style={{
                            background: '#fff',
                            border: '1.5px solid var(--primary-glow)',
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            color: 'var(--primary)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            marginLeft: isCollapsed ? '0' : '10px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                        }}
                        className="desktop-only"
                    >
                        <ChevronRight size={16} style={{ transform: isCollapsed ? 'none' : 'rotate(180deg)', transition: 'transform 0.3s' }} />
                    </button>
                </div>

                {/* Main Menu */}
                <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {menuItems.map((item, idx) => (
                        <NavItem key={idx} item={item} />
                    ))}
                </nav>

                {/* Footer Operations */}
                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                    <button 
                        onClick={logout}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: isCollapsed ? 'center' : 'flex-start',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            border: 'none',
                            background: 'transparent',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            transition: 'all 0.2s',
                            opacity: 0.8
                        }}
                    >
                        <LogOut size={20} />
                        {!isCollapsed && <span style={{ marginLeft: '12px' }}>Sign Out</span>}
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
