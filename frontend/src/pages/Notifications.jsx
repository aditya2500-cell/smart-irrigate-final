import React, { useState, useEffect } from 'react';
import { notificationsAPI } from '../api/api';
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  CloudRain, 
  Thermometer, 
  Droplet, 
  CheckCircle2, 
  Info, 
  AlertCircle 
} from 'lucide-react';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getAll();
      if (res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (err) {
      setError('Failed to fetch notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      fetchNotifications();
    } catch (err) {
      setError('Failed to mark notification read.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      fetchNotifications();
    } catch (err) {
      setError('Failed to mark all as read.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationsAPI.delete(id);
      fetchNotifications();
    } catch (err) {
      setError('Failed to delete notification.');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'heavy_rain':
        return <CloudRain size={20} color="#60a5fa" />;
      case 'high_temperature':
        return <Thermometer size={20} color="#ef4444" />;
      case 'irrigation_due':
        return <Droplet size={20} color="#10b981" />;
      case 'water_saving':
        return <CheckCircle2 size={20} color="#34d399" />;
      default:
        return <Info size={20} color="#a78bfa" />;
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Bell size={28} color="#a78bfa" />
            <span>Alerts & Notifications</span>
          </h1>
          <p className="page-subtitle">Real-time alerts for weather changes, irrigation deadlines & water optimization</p>
        </div>

        {notifications.some(n => !n.read) && (
          <button className="btn btn-secondary" onClick={handleMarkAllRead}>
            <CheckCheck size={18} />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => setFilter('all')}
        >
          All ({notifications.length})
        </button>
        <button
          className={`btn ${filter === 'unread' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => setFilter('unread')}
        >
          Unread ({notifications.filter(n => !n.read).length})
        </button>
        <button
          className={`btn ${filter === 'read' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => setFilter('read')}
        >
          Read ({notifications.filter(n => n.read).length})
        </button>
      </div>

      {loading ? (
        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem 0' }}>Loading notifications...</p>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <Bell size={48} color="#6b7280" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No Notifications</h3>
          <p style={{ color: '#9ca3af' }}>You have no alerts matching the selected filter.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{
                padding: '1.25rem',
                borderLeft: !item.read ? '4px solid #10b981' : '1px solid var(--border-color)',
                opacity: item.read ? 0.75 : 1
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.625rem', borderRadius: '10px', marginTop: '0.1rem' }}>
                    {getNotificationIcon(item.type)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {item.title}
                      {item.farm_name && (
                        <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#9ca3af', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '4px' }}>
                          {item.farm_name}
                        </span>
                      )}
                    </h3>
                    <p style={{ fontSize: '0.875rem', color: '#d1d5db', marginTop: '0.25rem' }}>
                      {item.message}
                    </p>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem', display: 'block' }}>
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {!item.read && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleMarkRead(item.id)}
                      title="Mark as read"
                    >
                      <CheckCheck size={14} /> Read
                    </button>
                  )}
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(item.id)}
                    title="Delete notification"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
