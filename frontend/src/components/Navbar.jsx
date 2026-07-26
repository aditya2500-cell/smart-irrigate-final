import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../api/api';
import { 
  Droplet, 
  LayoutDashboard, 
  Tractor, 
  Sprout, 
  CalendarDays, 
  BarChart3, 
  Bell, 
  LogOut,
  User as UserIcon
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      notificationsAPI.getAll()
        .then(res => {
          if (res.data.success) {
            const unread = res.data.notifications.filter(n => !n.read).length;
            setUnreadCount(unread);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/dashboard" className="brand">
          <div className="brand-icon">
            <Droplet size={22} />
          </div>
          <span>SmartIrrigate</span>
        </NavLink>

        {user && (
          <ul className="nav-links">
            <li className="nav-item">
              <NavLink to="/dashboard">
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/farms">
                <Tractor size={18} />
                <span>Farms</span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/crops">
                <Sprout size={18} />
                <span>Crops</span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/schedule">
                <CalendarDays size={18} />
                <span>Schedule</span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/reports">
                <BarChart3 size={18} />
                <span>Reports</span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/notifications">
                <Bell size={18} />
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span className="badge-count">{unreadCount}</span>
                )}
              </NavLink>
            </li>
          </ul>
        )}

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#9ca3af', fontSize: '0.85rem' }}>
              <UserIcon size={16} />
              <span>{user.name}</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout} title="Log out">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <NavLink to="/login" className="btn btn-secondary btn-sm">Login</NavLink>
            <NavLink to="/register" className="btn btn-primary btn-sm">Register</NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}
