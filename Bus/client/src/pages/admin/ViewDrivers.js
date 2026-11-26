import React, { useState, useEffect } from 'react';
import { Users, Phone, CreditCard, Bus as BusIcon } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';

const ViewDrivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      const response = await api.get('/admin/users?role=driver');
      setDrivers(response.data);
    } catch (error) {
      console.error('Failed to fetch drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="card">
      <h2 className="mb-2">
        <Users size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        All Drivers ({drivers.length})
      </h2>

      {drivers.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
          No drivers found in the system
        </p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>License Number</th>
                <th>Assigned Bus</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver) => (
                <tr key={driver._id}>
                  <td>
                    <strong>{driver.name}</strong>
                  </td>
                  <td>{driver.email}</td>
                  <td>
                    <Phone size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    {driver.phone || 'N/A'}
                  </td>
                  <td>
                    <CreditCard size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    {driver.licenseNumber || 'N/A'}
                  </td>
                  <td>
                    {driver.assignedBusId ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <BusIcon size={14} />
                        {driver.assignedBusId.busNumber} - {driver.assignedBusId.busName}
                      </span>
                    ) : (
                      <span style={{ color: '#6b7280' }}>Not Assigned</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${driver.assignedBusId ? 'badge-success' : 'badge-warning'}`}>
                      {driver.assignedBusId ? 'Active' : 'Unassigned'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewDrivers;
