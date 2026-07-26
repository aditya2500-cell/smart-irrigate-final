import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dashboardAPI, schedulesAPI, irrigationAPI } from '../api/api';
import { 
  CloudSun, 
  Droplets, 
  Wind, 
  CloudRain, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Tractor, 
  Sprout, 
  Bell, 
  Clock, 
  ArrowRight,
  TrendingDown
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [selectedFarmId, setSelectedFarmId] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [generating, setGenerating] = useState(false);

  const fetchDashboardData = async (farmId = null) => {
    setLoading(true);
    try {
      const res = await dashboardAPI.getSummary(farmId);
      if (res.data.success) {
        setData(res.data);
        if (res.data.primary_farm && !selectedFarmId) {
          setSelectedFarmId(res.data.primary_farm.id);
        }
        // If crops exist, fetch detailed recommendation for the first crop
        if (res.data.crops && res.data.crops.length > 0) {
          fetchRecommendation(res.data.crops[0].id);
        } else {
          setRecommendation(null);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendation = async (cropId) => {
    try {
      const res = await irrigationAPI.getRecommendation(cropId);
      if (res.data.success) {
        setRecommendation(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch recommendation:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData(selectedFarmId);
  }, [selectedFarmId]);

  const handleGenerateSchedules = async () => {
    if (!selectedFarmId) return;
    setGenerating(true);
    try {
      await irrigationAPI.generateSchedule(selectedFarmId);
      fetchDashboardData(selectedFarmId);
    } catch (err) {
      console.error('Error generating schedule:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await schedulesAPI.updateStatus(id, status);
      fetchDashboardData(selectedFarmId);
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: '#9ca3af' }}>
        <p>Loading your farm dashboard...</p>
      </div>
    );
  }

  if (!data?.has_farms) {
    return (
      <div style={{ maxWidth: '600px', margin: '3rem auto', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem 2rem' }}>
          <div className="brand-icon" style={{ margin: '0 auto 1.5rem', width: '64px', height: '64px' }}>
            <Tractor size={36} />
          </div>
          <h2 className="page-title" style={{ justifyContent: 'center' }}>Welcome to SmartIrrigate!</h2>
          <p style={{ color: '#9ca3af', margin: '1rem 0 2rem' }}>
            You haven't added any farms yet. Create your first farm to unlock automated Hargreaves FAO-56 irrigation recommendations, weather forecasts, and schedules.
          </p>
          <Link to="/farms" className="btn btn-primary">
            <Plus size={18} />
            <span>Add Your First Farm</span>
          </Link>
        </div>
      </div>
    );
  }

  const { farms, primary_farm, weather, crops, today_schedules, water_summary, unread_notifications } = data;

  return (
    <div>
      {/* Top Header & Farm Selector */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span>Irrigation Overview</span>
          </h1>
          <p className="page-subtitle">Real-time weather analytics & FAO-56 crop demand</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ minWidth: '200px' }}
            value={selectedFarmId || ''}
            onChange={(e) => setSelectedFarmId(Number(e.target.value))}
          >
            {farms.map((farm) => (
              <option key={farm.id} value={farm.id}>
                🚜 {farm.name} ({farm.area} {farm.area_unit})
              </option>
            ))}
          </select>

          <button
            className="btn btn-primary"
            onClick={handleGenerateSchedules}
            disabled={generating}
          >
            <Sparkles size={16} />
            <span>{generating ? 'Calculating...' : 'Generate Today\'s Schedule'}</span>
          </button>
        </div>
      </div>

      {/* Top Weather & Recommendation Grid */}
      <div className="grid grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        {/* Weather Card */}
        <div className="card" style={{ background: 'linear-gradient(145deg, #132235 0%, #0d1a29 100%)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                CURRENT WEATHER
              </span>
              <h3 style={{ fontSize: '1.25rem', color: '#ffffff', marginTop: '0.25rem' }}>
                {primary_farm?.location_name || 'Farm Location'}
              </h3>
            </div>
            <CloudSun size={36} style={{ color: '#06b6d4' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '2.75rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-display)' }}>
              {weather?.temp}°C
            </span>
            <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>{weather?.description}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#9ca3af', fontSize: '0.75rem' }}>
                <Droplets size={14} color="#60a5fa" />
                <span>Humidity</span>
              </div>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{weather?.humidity}%</span>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#9ca3af', fontSize: '0.75rem' }}>
                <Wind size={14} color="#34d399" />
                <span>Wind</span>
              </div>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{weather?.wind_speed} m/s</span>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#9ca3af', fontSize: '0.75rem' }}>
                <CloudRain size={14} color="#a78bfa" />
                <span>Rain Forecast</span>
              </div>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{weather?.rain_probability}%</span>
            </div>
          </div>
        </div>

        {/* FAO-56 Engine Recommendation Card */}
        <div className="card" style={{ gridColumn: 'span 2', border: '1px solid rgba(16, 185, 129, 0.25)', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(6, 182, 212, 0.05) 100%)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={20} style={{ color: '#10b981' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>FAO-56 Irrigation Engine Recommendation</h3>
            </div>
            {recommendation && (
              <span className="badge badge-info">ETo: {recommendation.eto} mm/day</span>
            )}
          </div>

          {recommendation ? (
            <div>
              <div style={{ padding: '1rem', background: 'rgba(11, 19, 30, 0.6)', borderRadius: '12px', marginBottom: '1rem', borderLeft: recommendation.no_irrigation_needed ? '4px solid #f59e0b' : '4px solid #10b981' }}>
                <p style={{ fontWeight: 700, fontSize: '1.05rem', color: recommendation.no_irrigation_needed ? '#f59e0b' : '#10b981' }}>
                  {recommendation.recommendation}
                </p>
                <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem', fontSize: '0.85rem', color: '#9ca3af' }}>
                  <span>Crop: <strong>{recommendation.crop}</strong> ({recommendation.growth_stage} stage)</span>
                  <span>Kc factor: <strong>{recommendation.kc}</strong></span>
                  <span>Soil adjustment: <strong>{recommendation.soil_type} ({recommendation.soil_adjustment_factor}x)</strong></span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block' }}>WATER REQ</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>{recommendation.crop_water_requirement_mm} mm</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block' }}>EFFECTIVE RAIN</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#60a5fa' }}>{recommendation.effective_rainfall_mm} mm</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block' }}>TOTAL LITERS</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#10b981' }}>{recommendation.water_amount_liters.toLocaleString()} L</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block' }}>EST. DURATION</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fbbf24' }}>{recommendation.duration_hours} hrs</span>
                </div>
              </div>
            </div>
          ) : (
            <p style={{ color: '#9ca3af', fontStyle: 'italic', padding: '1rem 0' }}>
              Add a crop to this farm to generate instant FAO-56 irrigation requirement calculations.
            </p>
          )}
        </div>
      </div>

      {/* Main Content Grid: Today's Schedule & Crop Status */}
      <div className="grid grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        {/* Today's Schedules */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} color="#10b981" />
              <span>Today's Irrigation Schedules</span>
            </h3>
            <Link to="/schedule" style={{ fontSize: '0.85rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {today_schedules && today_schedules.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {today_schedules.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    background: 'rgba(11, 19, 30, 0.5)',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '0.5rem 0.75rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.85rem' }}>
                      {item.time}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{item.crop_name}</h4>
                      <p style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{item.reason}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ display: 'block', fontWeight: 700, fontSize: '0.95rem' }}>
                        {item.water_amount_mm} mm
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                        {item.water_amount_liters.toLocaleString()} L
                      </span>
                    </div>

                    <span className={`badge badge-${item.status}`}>
                      {item.status}
                    </span>

                    {item.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          className="btn btn-sm btn-secondary"
                          style={{ padding: '4px 8px', color: '#10b981' }}
                          onClick={() => handleUpdateStatus(item.id, 'completed')}
                          title="Mark Complete"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                        <button
                          className="btn btn-sm btn-secondary"
                          style={{ padding: '4px 8px', color: '#6b7280' }}
                          onClick={() => handleUpdateStatus(item.id, 'skipped')}
                          title="Mark Skipped"
                        >
                          <XCircle size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlignment: 'center', padding: '2rem', color: '#9ca3af', textAlign: 'center' }}>
              <p>No schedules generated for today yet.</p>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }} onClick={handleGenerateSchedules}>
                Generate Schedules Now
              </button>
            </div>
          )}
        </div>

        {/* Active Crops List */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sprout size={18} color="#06b6d4" />
              <span>Active Crops</span>
            </h3>
            <Link to="/crops" className="btn btn-secondary btn-sm">
              <Plus size={14} /> Add
            </Link>
          </div>

          {crops && crops.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {crops.map((crop) => (
                <div
                  key={crop.id}
                  style={{
                    padding: '0.875rem',
                    background: 'rgba(11, 19, 30, 0.5)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{crop.name}</h4>
                    <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                      Planted: {crop.planting_date}
                    </span>
                  </div>
                  <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                    {crop.growth_stage}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#9ca3af', fontSize: '0.875rem', textAlign: 'center', padding: '1.5rem 0' }}>
              No crops added to this farm yet.
            </p>
          )}
        </div>
      </div>

      {/* Bottom Summary Stats Grid */}
      <div className="grid grid-cols-4">
        <div className="card stat-card">
          <div className="stat-icon stat-icon-blue">
            <Droplets size={24} />
          </div>
          <div>
            <div className="stat-value">{water_summary.today_used.toLocaleString()} L</div>
            <div className="stat-label">Water Used Today</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-green">
            <TrendingDown size={24} />
          </div>
          <div>
            <div className="stat-value">{water_summary.total_saved.toLocaleString()} L</div>
            <div className="stat-label">Total Water Saved</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-amber">
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-value">{water_summary.week_used.toLocaleString()} L</div>
            <div className="stat-label">7-Day Usage</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-purple">
            <Bell size={24} />
          </div>
          <div>
            <div className="stat-value">{unread_notifications?.length || 0}</div>
            <div className="stat-label">Unread Alerts</div>
          </div>
        </div>
      </div>
    </div>
  );
}
