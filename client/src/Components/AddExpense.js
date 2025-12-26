import React, { useState, useEffect } from 'react';
import axios from '../api';
import { useParams, useNavigate } from 'react-router-dom';

const AddExpense = () => {
  const { id } = useParams(); // Group ID
  const navigate = useNavigate();

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('');
  const [splitType, setSplitType] = useState('EQUAL');
  const [members, setMembers] = useState([]);
  
  // Stores the values for EXACT (amounts) or PERCENTAGE (percents)
  // Format: { "userId": 100, "userId2": 50 }
  const [splitValues, setSplitValues] = useState({});

  useEffect(() => {
    const fetchGroup = async () => {
      const res = await axios.get('/api/groups');
      const group = res.data.find(g => g._id === id);
      setMembers(group.members);
      if (group.members.length > 0) setPayer(group.members[0]._id);
    };
    fetchGroup();
  }, [id]);

  const handleSplitChange = (memberId, value) => {
    setSplitValues({ ...splitValues, [memberId]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prepare data for Backend
    const memberIds = members.map(m => m._id);
    let finalSplitValues = [];

    // Convert our object {id: val} into an ordered array [val, val] matching memberIds
    if (splitType !== 'EQUAL') {
      finalSplitValues = memberIds.map(mId => Number(splitValues[mId] || 0));
    }

    try {
      await axios.post('/api/expenses', {
        description,
        amount: Number(amount),
        payer,
        group: id,
        splitType,
        members: memberIds,
        splitValues: finalSplitValues
      });
      navigate(`/group/${id}`); // Go back to group dashboard
    } catch (err) {
      alert('Error adding expense. Check your numbers!');
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h3>Add Expense</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <input 
            type="text" className="form-control" 
            value={description} onChange={(e) => setDescription(e.target.value)} 
            required 
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Amount ($)</label>
          <input 
            type="number" className="form-control" 
            value={amount} onChange={(e) => setAmount(e.target.value)} 
            required 
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Paid By</label>
          <select className="form-select" value={payer} onChange={(e) => setPayer(e.target.value)}>
            {members.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Split Type</label>
          <select className="form-select" value={splitType} onChange={(e) => setSplitType(e.target.value)}>
            <option value="EQUAL">Equal Split</option>
            <option value="EXACT">Exact Amounts</option>
            <option value="PERCENTAGE">Percentage</option>
          </select>
        </div>

        {/* DYNAMIC SECTION: Show inputs for Exact/Percentage */}
        {splitType !== 'EQUAL' && (
          <div className="card p-3 mb-3 bg-light">
            <h5>Enter {splitType === 'EXACT' ? 'Amounts' : 'Percentages'} for each person:</h5>
            {members.map(member => (
              <div key={member._id} className="mb-2 row">
                <label className="col-sm-4 col-form-label">{member.name}</label>
                <div className="col-sm-8">
                  <input
                    type="number"
                    className="form-control"
                    placeholder={splitType === 'EXACT' ? '$' : '%'}
                    onChange={(e) => handleSplitChange(member._id, e.target.value)}
                    required
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <button type="submit" className="btn btn-success w-100">Save Expense</button>
      </form>
    </div>
  );
};

export default AddExpense;