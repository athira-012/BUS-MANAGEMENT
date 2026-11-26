import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { ArrowLeft, MapPin, RefreshCw, Bus as BusIcon, Phone } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const LiveLocation = () => {
  const [busData, setBusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchBusLocation();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchBusLocation, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchBusLocation = async () => {
    try {
      setRefreshing(true);
      const response = await api.get('/student/bus-location');
      setBusData(response.data);
      setError('');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to fetch bus location');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) return <Loading message="Loading bus location..." />;

  if (error) {
    return (
      <div className="container">
        <button className="btn btn-secondary mb-3" onClick={() => navigate('/student')}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="card text-center">
          <MapPin size={48} style={{ margin: '0 auto 16px', color: '#6b7280' }} />
          <h2>Bus Location Not Available</h2>
          <p style={{ color: '#6b7280', marginTop: '8px' }}>{error}</p>
          <button className="btn btn-primary mt-2" onClick={fetchBusLocation}>
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const hasLocation = busData?.currentLocation?.latitude && busData?.currentLocation?.longitude;
  const center = hasLocation 
    ? [busData.currentLocation.latitude, busData.currentLocation.longitude]
    : [20.5937, 78.9629]; // Default to India center

  return (
    <div className="container">
      <button className="btn btn-secondary mb-3" onClick={() => navigate('/student')}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="grid grid-2 mb-3">
        <div className="card">
          <h2 className="mb-2">Bus Information</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '4px' }}>
                Bus Number
              </p>
              <p style={{ fontWeight: 'bold', fontSize: '18px' }}>
                {busData?.bus?.busNumber}
              </p>
            </div>
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '4px' }}>
                Bus Name
              </p>
              <p style={{ fontWeight: 'bold' }}>
                {busData?.bus?.busName}
              </p>
            </div>
            {busData?.bus?.driver && (
              <>
                <div>
                  <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '4px' }}>
                    Driver Name
                  </p>
                  <p style={{ fontWeight: 'bold' }}>
                    {busData.bus.driver.name}
                  </p>
                </div>
                {busData.bus.driver.phone && (
                  <div>
                    <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '4px' }}>
                      Driver Contact
                    </p>
                    <p style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Phone size={16} />
                      {busData.bus.driver.phone}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="mb-2">Location Status</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '4px' }}>
                Status
              </p>
              <span className={`badge ${hasLocation ? 'badge-success' : 'badge-warning'}`}>
                {hasLocation ? 'Location Available' : 'Location Not Updated'}
              </span>
            </div>
            {hasLocation && busData.currentLocation.lastUpdated && (
              <div>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '4px' }}>
                  Last Updated
                </p>
                <p style={{ fontWeight: 'bold' }}>
                  {new Date(busData.currentLocation.lastUpdated).toLocaleString()}
                </p>
              </div>
            )}
            <button 
              className="btn btn-primary" 
              onClick={fetchBusLocation}
              disabled={refreshing}
            >
              <RefreshCw size={18} className={refreshing ? 'spinning' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh Location'}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="mb-2">Live Map</h2>
        <div style={{ height: '500px', borderRadius: '8px', overflow: 'hidden' }}>
          <MapContainer 
            center={center} 
            zoom={hasLocation ? 15 : 5} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {hasLocation && (
              <Marker position={center}>
                <Popup>
                  <div style={{ textAlign: 'center' }}>
                    <BusIcon size={24} style={{ marginBottom: '8px' }} />
                    <p style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                      {busData.bus.busNumber}
                    </p>
                    <p style={{ fontSize: '12px', color: '#6b7280' }}>
                      {busData.bus.busName}
                    </p>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>
        {!hasLocation && (
          <p style={{ textAlign: 'center', marginTop: '16px', color: '#6b7280' }}>
            Bus location will appear here once the driver updates it
          </p>
        )}
      </div>

      {busData?.bus?.route && busData.bus.route.length > 0 && (
        <div className="card mt-3">
          <h2 className="mb-2">Bus Route Stops</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {busData.bus.route.map((stop, index) => (
              <div 
                key={stop._id}
                style={{
                  padding: '12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <div 
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold'
                  }}
                >
                  {index + 1}
                </div>
                <div>
                  <p style={{ fontWeight: 'bold' }}>{stop.stopName}</p>
                  <p style={{ fontSize: '12px', color: '#6b7280' }}>{stop.stopCode}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveLocation;
