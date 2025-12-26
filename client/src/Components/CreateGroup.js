import React, { useState, useEffect } from 'react';
import axios from '../api';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaCheck } from 'react-icons/fa';

const CreateGroup = () => {
  const [name, setName] = useState('');
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get('/api/users');
        setAvailableUsers(res.data);
      } catch (err) {
        console.error('Error fetching users');
      }
    };
    fetchUsers();
  }, []);

  const handleCheckboxChange = (userId) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/groups', { 
        name, 
        members: selectedMembers 
      });
      navigate('/');
    } catch (err) {
      alert('Error creating group');
    }
  };

  return (
    <div className="create-page">
      <style>{`
        .create-page {
          background: #f0fdf4; /* Light Green Bg */
          min-height: 90vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          font-family: 'Inter', sans-serif;
        }
        .create-card {
          background: white;
          width: 100%;
          max-width: 550px;
          padding: 40px;
          border-radius: 24px;
          box-shadow: 0 10px 30px rgba(16, 185, 129, 0.1);
          border: 1px solid #d1fae5;
        }
        .create-card h3 {
          color: #064e3b;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 5px;
        }
        .subtitle {
          color: #6b7280;
          font-size: 0.95rem;
          margin-bottom: 30px;
        }
        .form-label {
          font-weight: 700;
          color: #374151;
          margin-bottom: 10px;
          display: block;
        }
        .custom-input {
          width: 100%;
          padding: 14px 18px;
          border-radius: 12px;
          border: 2px solid #e5e7eb;
          font-size: 1rem;
          transition: 0.2s;
          margin-bottom: 25px;
        }
        .custom-input:focus {
          outline: none;
          border-color: #f97316; /* Orange border */
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .user-list-container {
          background: #f9fafb;
          border: 2px solid #e5e7eb;
          border-radius: 16px;
          max-height: 250px;
          overflow-y: auto;
          margin-bottom: 10px;
        }
        .user-option {
          display: flex;
          align-items: center;
          padding: 12px 18px;
          cursor: pointer;
          transition: 0.2s;
          border-bottom: 1px solid #f1f5f9;
        }
        .user-option:hover {
          background: #f0fdf4;
        }
        .user-option.selected {
          background: #d1fae5;
        }
        .user-option input {
          display: none;
        }
        .checkbox-ui {
          width: 20px;
          height: 20px;
          border: 2px solid #d1d5db;
          border-radius: 6px;
          margin-right: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          color: transparent;
          transition: 0.2s;
        }
        .user-option.selected .checkbox-ui {
          background: #10b981;
          border-color: #10b981;
          color: white;
        }
        .user-info {
          display: flex;
          flex-direction: column;
        }
        .user-name {
          font-weight: 600;
          color: #111827;
        }
        .user-email {
          font-size: 0.8rem;
          color: #6b7280;
        }
        .btn-submit {
          width: 100%;
          background: #f97316; /* Orange Action */
          color: white;
          border: none;
          padding: 16px;
          border-radius: 14px;
          font-weight: 700;
          font-size: 1.1rem;
          cursor: pointer;
          transition: 0.2s;
          margin-top: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .btn-submit:hover {
          background: #ea580c;
          transform: translateY(-2px);
          box-shadow: 0 8px 15px rgba(249, 115, 22, 0.3);
        }
        .hint {
          display: block;
          color: #10b981;
          font-size: 0.85rem;
          font-weight: 500;
          margin-top: 5px;
        }
      `}</style>

      <div className="create-card">
        <h3> Create Group</h3>
        <p className="subtitle">Set up a new ledger to track shared expenses.</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">What's the name of this group?</label>
            <input 
              type="text" 
              className="custom-input" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g. Hiking Trip, Apartment 3B..."
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Who's joining?</label>
            <div className="user-list-container">
              {availableUsers.map(user => {
                const isSelected = selectedMembers.includes(user._id);
                return (
                  <label key={user._id} className={`user-option ${isSelected ? 'selected' : ''}`}>
                    <input 
                      type="checkbox" 
                      onChange={() => handleCheckboxChange(user._id)}
                      checked={isSelected}
                    />
                    <div className="checkbox-ui">
                      <FaCheck size={12}/>
                    </div>
                    <div className="user-info">
                      <span className="user-name">{user.name}</span>
                      <span className="user-email">{user.email}</span>
                    </div>
                  </label>
                );
              })}
            </div>
            <span className="hint">✓ You're automatically included as the admin</span>
          </div>

          <button type="submit" className="btn-submit">
            <FaUsers /> Launch Group
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateGroup;