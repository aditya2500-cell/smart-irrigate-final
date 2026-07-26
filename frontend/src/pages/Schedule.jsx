import React, { useState, useEffect } from 'react';
import { schedulesAPI, farmsAPI, irrigationAPI } from '../api/api';
import { CalendarDays, Clock, CheckCircle2, XCircle, Trash2, Sparkles, AlertCircle, Filter } from 'lucide-react';

export default function Schedule() {
  const [schedules, setSchedules] = useState([]);
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const [schedulesRes, farmsRes] = await Promise.all([
        schedulesAPI.getAll(),
        farmsAPI.getAll()
      ]);

      if (schedulesRes.data.success) {
        setSchedules(schedulesRes.data.schedules);
      }
      if (farmsRes.data.success) {
        setFarms(farmsRes.data.farms);
      }
    } catch (err) {
      setError('Failed to fetch schedule data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleGenerateToday = async () => {
    if (farms.length === 0) return;
    const farmToGen = selectedFarmId || farms[0].id;
    setGenerating(true);
    try {
      await irrigationAPI.generateSchedule(farmToGen);
      fetchSchedules();
    } catch (err) {
      setError('Failed to generate irrigation schedule.');
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await schedulesAPI.updateStatus(id, status);
      fetchSchedules();
    } catch (err) {
      setError('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this schedule entry?')) return;
    try {
      await schedulesAPI.delete(id);
      fetchSchedules();
    } catch (err) {
      setError('Failed to delete schedule.');
    }
  };

  // Filter schedules
  const filteredSchedules = schedules.filter((s) => {
    const matchesFarm = !selectedFarmId || s.farm_id === parseInt(selectedFarmId);
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesFarm && matchesStatus;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <CalendarDays size={28} color="#10b981" />
            <span>Irrigation Schedules</span>
          </h1>
          <p className="page-subtitle">Automated daily water delivery timelines & execution logs</p>
        </div>

        <button className="btn btn-primary" onClick={handleGenerateToday} disabled={generating || farms.length === 0}>
          <Sparkles size={18} />
          <span>{generating ? 'Calculating...' : 'Generate Today\'s Schedule'}</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#9ca3af', fontSize: '0.85rem' }}>
              <Filter size={16} />
              <span>Filters:</span>
            </div>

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

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: '150px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="skipped">Skipped</option>
            </select>
          </div>

          <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
            Showing {filteredSchedules.length} of {schedules.length} entries
          </span>
        </div>
      </div>

      {/* Schedule Items List */}
      {loading ? (
        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem 0' }}>Loading schedules...</p>
      ) : filteredSchedules.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <CalendarDays size={48} color="#6b7280" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No Schedules Found</h3>
          <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
            Generate today's schedule for your active crops to automatically calculate recommended watering times and amounts.
          </p>
          <button className="btn btn-primary" onClick={handleGenerateToday} disabled={farms.length === 0}>
            <Sparkles size={18} />
            <span>Generate Today's Schedule</span>
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {filteredSchedules.map((item) => (
            <div key={item.id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <div style={{ textAlign: 'center', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '0.75rem 1rem', borderRadius: '10px', minWidth: '90px' }}>
                    <Clock size={16} style={{ marginBottom: '0.2rem' }} />
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{item.time}</div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>{item.date}</div>
                  </div>

                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
                      {item.crop_name} <span style={{ fontSize: '0.85rem', fontWeight: 400, color: '#9ca3af' }}>({item.farm_name})</span>
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                      {item.reason}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
                      {item.water_amount_mm} mm
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#10b981' }}>
                      {item.water_amount_liters.toLocaleString()} Liters
                    </div>
                  </div>

                  <span className={`badge badge-${item.status}`} style={{ minWidth: '90px', justifyContent: 'center' }}>
                    {item.status}
                  </span>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {item.status !== 'completed' && (
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                        onClick={() => handleUpdateStatus(item.id, 'completed')}
                        title="Mark Completed & Log Water Usage"
                      >
                        <CheckCircle2 size={16} /> Complete
                      </button>
                    )}

                    {item.status !== 'skipped' && (
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#9ca3af' }}
                        onClick={() => handleUpdateStatus(item.id, 'skipped')}
                        title="Mark Skipped"
                      >
                        <XCircle size={16} /> Skip
                      </button>
                    )}

                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(item.id)}
                      title="Delete Schedule"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
