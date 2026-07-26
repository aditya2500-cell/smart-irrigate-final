import React, { useState, useEffect } from 'react';
import { waterUsageAPI, farmsAPI } from '../api/api';
import Modal from '../components/Modal';
import { 
  BarChart3, 
  Plus, 
  Droplets, 
  TrendingDown, 
  Calendar, 
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Manual Log Form State
  const [farmId, setFarmId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [litersUsed, setLitersUsed] = useState('');
  const [litersSaved, setLitersSaved] = useState('0');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [summaryRes, farmsRes] = await Promise.all([
        waterUsageAPI.getSummary(selectedFarmId),
        farmsAPI.getAll()
      ]);

      if (summaryRes.data.success) {
        setSummary(summaryRes.data.summary);
      }
      if (farmsRes.data.success) {
        setFarms(farmsRes.data.farms);
        if (farmsRes.data.farms.length > 0 && !farmId) {
          setFarmId(farmsRes.data.farms[0].id);
        }
      }
    } catch (err) {
      setError('Failed to load water usage summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedFarmId]);

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await waterUsageAPI.logUsage({
        farm_id: farmId,
        date,
        liters_used: parseFloat(litersUsed),
        liters_saved: parseFloat(litersSaved || 0),
        source: 'manual'
      });
      setModalOpen(false);
      setLitersUsed('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log water usage.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <BarChart3 size={28} color="#3b82f6" />
            <span>Water Analytics & Reports</span>
          </h1>
          <p className="page-subtitle">Track consumption trends, conservation metrics, and manual irrigation logs</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '180px' }}
            value={selectedFarmId}
            onChange={(e) => setSelectedFarmId(e.target.value)}
          >
            <option value="">All Farms</option>
            {farms.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>

          <button className="btn btn-primary" onClick={() => setModalOpen(true)} disabled={farms.length === 0}>
            <Plus size={18} />
            <span>Log Water Usage</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4" style={{ marginBottom: '1.5rem' }}>
          <div className="card stat-card">
            <div className="stat-icon stat-icon-blue">
              <Droplets size={24} />
            </div>
            <div>
              <div className="stat-value">{summary.today_used.toLocaleString()} L</div>
              <div className="stat-label">Used Today</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon stat-icon-amber">
              <Calendar size={24} />
            </div>
            <div>
              <div className="stat-value">{summary.week_used.toLocaleString()} L</div>
              <div className="stat-label">Last 7 Days</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon stat-icon-purple">
              <TrendingUp size={24} />
            </div>
            <div>
              <div className="stat-value">{summary.month_used.toLocaleString()} L</div>
              <div className="stat-label">Last 30 Days</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon stat-icon-green">
              <TrendingDown size={24} />
            </div>
            <div>
              <div className="stat-value">{summary.total_saved.toLocaleString()} L</div>
              <div className="stat-label">Total Water Saved</div>
            </div>
          </div>
        </div>
      )}

      {/* Recharts Section */}
      <div className="grid grid-cols-2" style={{ marginBottom: '1.5rem' }}>
        {/* Line Chart: Daily Water Consumption */}
        <div className="card" style={{ height: '380px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#ffffff' }}>
            Daily Water Consumption Trend (Liters)
          </h3>
          {summary?.daily_trend && summary.daily_trend.length > 0 ? (
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={summary.daily_trend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#132235', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                />
                <Legend />
                <Line type="monotone" dataKey="liters_used" name="Liters Used" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '4rem' }}>No consumption trend data yet.</p>
          )}
        </div>

        {/* Bar Chart: Water Used vs Water Saved */}
        <div className="card" style={{ height: '380px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#ffffff' }}>
            Water Conservation Comparison
          </h3>
          {summary?.daily_trend && summary.daily_trend.length > 0 ? (
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={summary.daily_trend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#132235', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="liters_used" name="Liters Used" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="liters_saved" name="Liters Saved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '4rem' }}>No comparison data yet.</p>
          )}
        </div>
      </div>

      {/* Manual Usage Log Entry Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Log Manual Water Usage">
        <form onSubmit={handleLogSubmit}>
          <div className="form-group">
            <label className="form-label">Select Farm</label>
            <select
              className="form-select"
              value={farmId}
              onChange={(e) => setFarmId(e.target.value)}
              required
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Log Date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Liters Used</label>
            <input
              type="number"
              step="1"
              min="0"
              className="form-input"
              value={litersUsed}
              onChange={(e) => setLitersUsed(e.target.value)}
              placeholder="e.g. 15000"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Liters Saved (Optional)</label>
            <input
              type="number"
              step="1"
              min="0"
              className="form-input"
              value={litersSaved}
              onChange={(e) => setLitersSaved(e.target.value)}
              placeholder="e.g. 2000"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Save Water Log Entry
          </button>
        </form>
      </Modal>
    </div>
  );
}
