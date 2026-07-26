import React, { useState, useEffect } from 'react';
import { farmsAPI } from '../api/api';
import Modal from '../components/Modal';
import { Tractor, Plus, Edit, Trash2, MapPin, Layers, AlertCircle } from 'lucide-react';

export default function Farms() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [areaUnit, setAreaUnit] = useState('acre');
  const [soilType, setSoilType] = useState('Loamy');
  const [locationName, setLocationName] = useState('');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');

  const fetchFarms = async () => {
    setLoading(true);
    try {
      const res = await farmsAPI.getAll();
      if (res.data.success) {
        setFarms(res.data.farms);
      }
    } catch (err) {
      setError('Failed to fetch farms.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  const openCreateModal = () => {
    setEditingFarm(null);
    setName('');
    setArea('');
    setAreaUnit('acre');
    setSoilType('Loamy');
    setLocationName('');
    setLat('');
    setLon('');
    setModalOpen(true);
  };

  const openEditModal = (farm) => {
    setEditingFarm(farm);
    setName(farm.name);
    setArea(farm.area);
    setAreaUnit(farm.area_unit);
    setSoilType(farm.soil_type);
    setLocationName(farm.location_name);
    setLat(farm.lat || '');
    setLon(farm.lon || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      name,
      area: parseFloat(area),
      area_unit: areaUnit,
      soil_type: soilType,
      location_name: locationName,
      lat: lat ? parseFloat(lat) : null,
      lon: lon ? parseFloat(lon) : null
    };

    try {
      if (editingFarm) {
        await farmsAPI.update(editingFarm.id, payload);
      } else {
        await farmsAPI.create(payload);
      }
      setModalOpen(false);
      fetchFarms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save farm.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deleting this farm will also delete all associated crops, schedules, and water logs. Continue?')) {
      return;
    }
    try {
      await farmsAPI.delete(id);
      fetchFarms();
    } catch (err) {
      setError('Failed to delete farm.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Tractor size={28} color="#10b981" />
            <span>Farm Management</span>
          </h1>
          <p className="page-subtitle">Configure land area, soil composition, and geographical location</p>
        </div>

        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} />
          <span>Add New Farm</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem 0' }}>Loading farms...</p>
      ) : farms.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <Tractor size={48} color="#6b7280" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No Farms Created Yet</h3>
          <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
            Add your farm details to start calculating smart irrigation requirements based on soil type and location weather.
          </p>
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} />
            <span>Add Farm</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {farms.map((farm) => (
            <div key={farm.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff' }}>{farm.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
                      <MapPin size={14} color="#06b6d4" />
                      <span>{farm.location_name}</span>
                    </p>
                  </div>
                  <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                    {farm.soil_type} Soil
                  </span>
                </div>

                <div style={{ background: 'rgba(11, 19, 30, 0.5)', padding: '0.875rem', borderRadius: '8px', margin: '1rem 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                    <span style={{ color: '#9ca3af' }}>Total Area:</span>
                    <span style={{ fontWeight: 700, color: '#ffffff' }}>{farm.area} {farm.area_unit}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: '#9ca3af' }}>Coordinates:</span>
                    <span style={{ color: '#ffffff' }}>
                      {farm.lat && farm.lon ? `${farm.lat}, ${farm.lon}` : 'Auto-Geocoded'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => openEditModal(farm)}
                >
                  <Edit size={14} /> Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(farm.id)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Farm Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingFarm ? 'Edit Farm' : 'Add New Farm'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Farm Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Green Valley Farm"
              required
            />
          </div>

          <div className="grid grid-cols-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Land Area</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="form-input"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. 5.0"
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Area Unit</label>
              <select
                className="form-select"
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value)}
              >
                <option value="acre">Acre</option>
                <option value="hectare">Hectare</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Soil Type</label>
            <select
              className="form-select"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            >
              <option value="Sandy">Sandy (+15% Water Retention Need)</option>
              <option value="Clay">Clay (-15% Water Retention Need)</option>
              <option value="Loamy">Loamy (Standard Ideal Soil)</option>
              <option value="Silty">Silty (-5% Water Retention Need)</option>
              <option value="Peaty">Peaty (+5% Water Retention Need)</option>
              <option value="Chalky">Chalky (+10% Water Retention Need)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Location / City Name</label>
            <input
              type="text"
              className="form-input"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g. Fresno, CA"
              required
            />
          </div>

          <div className="grid grid-cols-2" style={{ gap: '1rem', marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Latitude (Optional)</label>
              <input
                type="number"
                step="any"
                className="form-input"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="36.7469"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Longitude (Optional)</label>
              <input
                type="number"
                step="any"
                className="form-input"
                value={lon}
                onChange={(e) => setLon(e.target.value)}
                placeholder="-119.7726"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {editingFarm ? 'Save Changes' : 'Create Farm'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
