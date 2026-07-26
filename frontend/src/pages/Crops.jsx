import React, { useState, useEffect } from 'react';
import { cropsAPI, farmsAPI, irrigationAPI } from '../api/api';
import Modal from '../components/Modal';
import { Sprout, Plus, Edit, Trash2, Calendar, Sparkles, AlertCircle } from 'lucide-react';

export default function Crops() {
  const [crops, setCrops] = useState([]);
  const [farms, setFarms] = useState([]);
  const [supportedCrops, setSupportedCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);

  // Recommendation Modal
  const [recommendationModalOpen, setRecommendationModalOpen] = useState(false);
  const [recommendationData, setRecommendationData] = useState(null);

  // Form State
  const [farmId, setFarmId] = useState('');
  const [name, setName] = useState('Rice');
  const [plantingDate, setPlantingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [growthStage, setGrowthStage] = useState('mid');
  const [status, setStatus] = useState('active');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cropsRes, farmsRes, supportedRes] = await Promise.all([
        cropsAPI.getAll(),
        farmsAPI.getAll(),
        cropsAPI.getSupported()
      ]);

      if (cropsRes.data.success) setCrops(cropsRes.data.crops);
      if (farmsRes.data.success) {
        setFarms(farmsRes.data.farms);
        if (farmsRes.data.farms.length > 0 && !farmId) {
          setFarmId(farmsRes.data.farms[0].id);
        }
      }
      if (supportedRes.data.success) setSupportedCrops(supportedRes.data.crops);
    } catch (err) {
      setError('Failed to fetch crops data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingCrop(null);
    setName(supportedCrops[0]?.name || 'Rice');
    setPlantingDate(new Date().toISOString().split('T')[0]);
    setGrowthStage('mid');
    setStatus('active');
    setModalOpen(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);
    setFarmId(crop.farm_id);
    setName(crop.name);
    setPlantingDate(crop.planting_date);
    setGrowthStage(crop.growth_stage);
    setStatus(crop.status);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      farm_id: farmId,
      name,
      planting_date: plantingDate,
      growth_stage: growthStage,
      status
    };

    try {
      if (editingCrop) {
        await cropsAPI.update(editingCrop.id, payload);
      } else {
        await cropsAPI.create(payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save crop.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this crop?')) return;
    try {
      await cropsAPI.delete(id);
      fetchData();
    } catch (err) {
      setError('Failed to delete crop.');
    }
  };

  const handleInspectRecommendation = async (cropId) => {
    try {
      const res = await irrigationAPI.getRecommendation(cropId);
      if (res.data.success) {
        setRecommendationData(res.data);
        setRecommendationModalOpen(true);
      }
    } catch (err) {
      setError('Failed to calculate crop recommendation.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Sprout size={28} color="#06b6d4" />
            <span>Crop Management</span>
          </h1>
          <p className="page-subtitle">Track planting dates, FAO growth stages & crop water coefficients</p>
        </div>

        <button className="btn btn-primary" onClick={openCreateModal} disabled={farms.length === 0}>
          <Plus size={18} />
          <span>Add New Crop</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {farms.length === 0 && (
        <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={18} />
          <span>You must create at least one farm before adding crops.</span>
        </div>
      )}

      {loading ? (
        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem 0' }}>Loading crops...</p>
      ) : crops.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <Sprout size={48} color="#6b7280" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No Crops Registered</h3>
          <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
            Register your active crops (Wheat, Rice, Maize, Cotton, Sugarcane, Tomato, Potato) to get personalized FAO-56 irrigation guidance.
          </p>
          <button className="btn btn-primary" onClick={openCreateModal} disabled={farms.length === 0}>
            <Plus size={18} />
            <span>Add First Crop</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {crops.map((crop) => (
            <div key={crop.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>{crop.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                      Farm: <strong>{crop.farm_name}</strong>
                    </p>
                  </div>
                  <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                    {crop.growth_stage} stage
                  </span>
                </div>

                <div style={{ background: 'rgba(11, 19, 30, 0.5)', padding: '0.875rem', borderRadius: '8px', margin: '1rem 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                    <span style={{ color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} /> Planting Date:
                    </span>
                    <span style={{ fontWeight: 600, color: '#ffffff' }}>{crop.planting_date}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: '#9ca3af' }}>Soil / Area:</span>
                    <span style={{ color: '#ffffff' }}>{crop.soil_type} ({crop.area} {crop.area_unit})</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', justifyContent: 'center', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                  onClick={() => handleInspectRecommendation(crop.id)}
                >
                  <Sparkles size={14} /> Calculate Water Requirement
                </button>

                <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => openEditModal(crop)}
                  >
                    <Edit size={14} /> Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(crop.id)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCrop ? 'Edit Crop' : 'Add New Crop'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Farm</label>
            <select
              className="form-select"
              value={farmId}
              onChange={(e) => setFarmId(e.target.value)}
              required
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.location_name})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Supported Crop Type</label>
            <select
              className="form-select"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            >
              {supportedCrops.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Planting Date</label>
              <input
                type="date"
                className="form-input"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Growth Stage</label>
              <select
                className="form-select"
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value)}
              >
                <option value="initial">Initial Stage</option>
                <option value="development">Crop Development</option>
                <option value="mid">Mid-Season (Peak)</option>
                <option value="late">Late Season (Harvest)</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {editingCrop ? 'Save Changes' : 'Add Crop'}
          </button>
        </form>
      </Modal>

      {/* Recommendation Detailed Modal */}
      <Modal isOpen={recommendationModalOpen} onClose={() => setRecommendationModalOpen(false)} title="Irrigation Calculation Breakdown">
        {recommendationData && (
          <div>
            <div style={{ padding: '1rem', background: 'rgba(11, 19, 30, 0.6)', borderRadius: '12px', marginBottom: '1.25rem', borderLeft: recommendationData.no_irrigation_needed ? '4px solid #f59e0b' : '4px solid #10b981' }}>
              <h4 style={{ fontSize: '1.1rem', color: recommendationData.no_irrigation_needed ? '#f59e0b' : '#10b981', marginBottom: '0.5rem' }}>
                {recommendationData.recommendation}
              </h4>
              <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
                Location: {recommendationData.location_name} | Temperature: {recommendationData.weather_summary.temp}°C
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: '#9ca3af' }}>Reference Evapotranspiration (ETo):</span>
                <strong>{recommendationData.eto} mm/day</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: '#9ca3af' }}>Crop Coefficient (Kc):</span>
                <strong>{recommendationData.kc} ({recommendationData.crop} - {recommendationData.growth_stage})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: '#9ca3af' }}>Crop Water Demand (ETo × Kc):</span>
                <strong>{recommendationData.crop_water_requirement_mm} mm</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: '#9ca3af' }}>Effective Rainfall Discount:</span>
                <strong style={{ color: '#60a5fa' }}>-{recommendationData.effective_rainfall_mm} mm</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: '#9ca3af' }}>Soil Factor ({recommendationData.soil_type}):</span>
                <strong>{recommendationData.soil_adjustment_factor}x multiplier</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', fontSize: '1rem', color: '#10b981' }}>
                <span>Final Water Volume:</span>
                <strong>{recommendationData.water_amount_liters.toLocaleString()} Liters ({recommendationData.water_amount_mm} mm)</strong>
              </div>
            </div>

            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setRecommendationModalOpen(false)}>
              Close Breakdown
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
