import React, { useState, useEffect } from 'react';
import axios from '../api';
import { Link } from 'react-router-dom';
import './Home.css'; // We will create this file next

const Home = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await axios.get('/api/groups');
        setGroups(res.data);
      } catch (err) {
        console.error('Error fetching groups:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGroups();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="custom-spinner"></div>
        <p>Fetching your communities...</p>
      </div>
    );
  }

  return (
    <div className="home-container">
      <header className="home-header">
        <div>
          <h1>Your Groups</h1>
          <p className="subtitle">Connect and collaborate with your teams</p>
        </div>
        <Link to="/create-group" className="btn-create">
          + New Group
        </Link>
      </header>

      <div className="groups-grid">
        {groups.map(group => (
          <Link to={`/group/${group._id}`} key={group._id} className="group-card">
            <div className="card-content">
              <h3>{group.name}</h3>
              <div className="card-footer">
                <span className="member-count">
                  <i className="bi bi-people"></i> {group.members.length} Members
                </span>
                <span className="arrow">→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      
      {groups.length === 0 && (
        <div className="empty-state">
          <img src="https://cdni.iconscout.com/illustration/premium/thumb/empty-state-card-5645001-4695701.png" alt="Empty" />
          <p>No groups found yet. Why not start one?</p>
        </div>
      )}
    </div>
  );
};

export default Home;