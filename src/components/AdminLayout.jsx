import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth.js';
import { fullName, initials } from '../utils/format.js';
import {
  ArrowUpRightIcon,
  BellIcon,
  BuildingIcon,
  ChartIcon,
  ClipboardIcon,
  CloseIcon,
  LifeBuoyIcon,
  MenuIcon,
  UsersIcon,
  CheckCircleIcon,
} from './Icons.jsx';

const ADMIN_NAV = [
  { to: '/users', label: 'User Management', icon: UsersIcon },
  { to: '/buildings', label: 'Building management', icon: BuildingIcon },
  { to: '/reports', label: 'Reports management', icon: ClipboardIcon },
  { to: '/statistics', label: 'Statistics', icon: ChartIcon },
];

const TECHNICIAN_NAV = [
  { to: '/Technician/PendingReports', label: 'View Pending Reports', icon: ClipboardIcon },
  { to: '/Technician/AssignedReports', label: 'View Assigned Reports', icon: CheckCircleIcon },
];

export function Logo({ light = false }) {
  return (
    <span className={`logo ${light ? 'logo--light' : ''}`}>
      <span className="logo__mark">
        <BuildingIcon size={light ? 30 : 20} />
      </span>
      Maintenance
    </span>
  );
}

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const isTechnician = user?.role === 'Technician';
  const navItems = isTechnician ? TECHNICIAN_NAV : ADMIN_NAV;
  const homePath = isTechnician ? '/Technician/PendingReports' : '/users';
  const section = navItems.find((item) => pathname.startsWith(item.to));

  function handleSignOut() {
    signOut();
    navigate(isTechnician ? '/technician/login' : '/login', { replace: true });
  }

  return (
    <div className="shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__top">
          <Link to={homePath} className="sidebar__brand" onClick={() => setMenuOpen(false)}>
            <Logo />
          </Link>
          <button className="icon-btn sidebar__close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="org-card">
          <strong>KFUPM Maintenance</strong>
          <span>Building services · {user.role}</span>
        </div>

        <nav className="nav" aria-label="Workspace">
          <p className="nav__label">WORKSPACE</p>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav__item ${isActive ? 'is-active' : ''}`}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__bottom">
          <div className="help-card">
            <LifeBuoyIcon size={18} className="help-card__icon" />
            <strong>Need a hand?</strong>
            <p>Contact the building services support team.</p>
            <a href="mailto:support@kfupm.edu.sa" className="link">
              Open help center <ArrowUpRightIcon size={12} />
            </a>
          </div>
          <div className="me">
            <span className="avatar avatar--sm">{initials(user)}</span>
            <div>
              <strong>{fullName(user)}</strong>
              <span>{user.role}</span>
            </div>
          </div>
        </div>
      </aside>
      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn topbar__menu" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <MenuIcon size={20} />
          </button>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb__sep">/</span>
            <span>{section ? section.label : isTechnician ? 'Technician workspace' : ''}</span>
          </nav>
          <div className="topbar__right">
            <span className="pill pill--brand">{isTechnician ? 'Technician access' : 'Admin access'}</span>
            <button className="icon-btn" aria-label="Notifications">
              <BellIcon size={18} />
            </button>
            <button className="text-btn" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
