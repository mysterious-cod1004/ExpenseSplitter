import React, { useState, useContext, useEffect, useCallback } from 'react'; // 1. Added useCallback
import axios from '../api';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../Context/AuthContext';
import { FaReceipt, FaCheckCircle, FaUserPlus, FaArrowLeft } from 'react-icons/fa';

const GroupDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]); 
  const [suggestedPayments, setSuggestedPayments] = useState([]); 
  const [loading, setLoading] = useState(true); 
  const [allUsers, setAllUsers] = useState([]);
  const [selectedNewMember, setSelectedNewMember] = useState('');

  const round = (num) => Math.round(num * 100) / 100;

  // 2. Wrapped calculatePayments in useCallback to stabilize it
  const calculatePayments = useCallback((balanceList) => {
    let balancesCopy = balanceList.map(b => ({ ...b, balance: round(b.balance) }));
    let debtors = balancesCopy.filter(b => b.balance < 0).sort((a, b) => a.balance - b.balance); 
    let creditors = balancesCopy.filter(b => b.balance > 0).sort((a, b) => b.balance - a.balance); 
    let payments = [];
    let i = 0, j = 0; 

    while (i < debtors.length && j < creditors.length) {
      let debtor = debtors[i];
      let creditor = creditors[j];
      let amount = Math.min(Math.abs(debtor.balance), creditor.balance);
      amount = round(amount);
      if (amount > 0) payments.push({ from: debtor.user, to: creditor.user, amount: amount });
      debtor.balance = round(debtor.balance + amount);
      creditor.balance = round(creditor.balance - amount);
      if (Math.abs(debtor.balance) < 0.01) i++;
      if (Math.abs(creditor.balance) < 0.01) j++;
    }
    return payments;
  }, []);

  // 3. Wrapped fetchData in useCallback and included dependencies
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [groupRes, expRes, balRes, userRes] = await Promise.all([
        axios.get('/api/groups'),
        axios.get(`/api/expenses/group/${id}`),
        axios.get(`/api/expenses/balance/${id}`),
        axios.get('/api/users')
      ]);
      const currentGroup = groupRes.data.find(g => g._id === id);
      setGroup(currentGroup);
      setExpenses(expRes.data);
      setBalances(balRes.data);
      setSuggestedPayments(calculatePayments(balRes.data));
      setAllUsers(userRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id, calculatePayments]); // Dependencies of fetchData

  // 4. useEffect now correctly depends on fetchData
  useEffect(() => { 
    fetchData(); 
  }, [fetchData]);

  const handleSettleUp = async (recipientId, amount) => {
    try {
      if(!window.confirm(`Confirm payment of $${amount}?`)) return;
      await axios.post('/api/expenses/settle', {
        groupId: id,
        payer: user.id || user._id, 
        recipient: recipientId,
        amount: amount
      });
      fetchData(); 
    } catch (err) {
      alert('Error settling up');
    }
  };

  const handleAddMember = async () => {
    if (!selectedNewMember) return;
    try {
      await axios.put('/api/groups/addMember', { groupId: id, memberId: selectedNewMember });
      fetchData();
      setSelectedNewMember('');
    } catch (err) {
      alert(err.response?.data?.msg || 'Error adding member');
    }
  };

  const getUserName = (userId) => {
    if (!group) return 'Unknown';
    const member = group.members.find(m => m._id === userId);
    return member ? member.name : 'Unknown';
  };

  if (loading) return <div className="loading-state">Gathering ledger data...</div>;
  if (!user || !group) return <div className="loading-state">Data not found.</div>;

  const currentUserId = user.id || user._id;
  const isCreator = String(group.creator) === String(currentUserId);
  const myBalance = balances.find(b => b.user === currentUserId)?.balance || 0;
  const iOwe = suggestedPayments.filter(p => p.from === currentUserId);
  const owesMe = suggestedPayments.filter(p => p.to === currentUserId);

  return (
    <div className="details-page">
      <style>{`
        .details-page { background: #f0fdf4; min-height: 100vh; padding: 20px; font-family: 'Inter', sans-serif; }
        .header-card { background: white; padding: 25px; border-radius: 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-bottom: 30px; border: 1px solid #d1fae5; }
        .header-card h2 { margin: 0; color: #064e3b; font-weight: 800; }
        .btn-add-exp { background: #f97316; color: white; padding: 10px 20px; border-radius: 12px; font-weight: 700; text-decoration: none; transition: 0.2s; }
        .btn-add-exp:hover { background: #ea580c; transform: translateY(-2px); color: white; }
        
        .balance-hero { padding: 30px; border-radius: 24px; color: white; text-align: center; margin-bottom: 25px; position: relative; overflow: hidden; }
        .balance-hero.pos { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
        .balance-hero.neg { background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%); }
        .balance-hero h2 { font-size: 3rem; font-weight: 900; margin: 10px 0; }

        .info-card { background: white; border-radius: 20px; padding: 20px; margin-bottom: 20px; border: 1px solid #e5e7eb; box-shadow: 0 2px 10px rgba(0,0,0,0.02); }
        .card-header-custom { font-size: 0.85rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 15px; display: flex; align-items: center; gap: 8px; }
        .text-debt { color: #b91c1c; }
        .text-credit { color: #059669; }

        .settle-row { display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f9fafb; border-radius: 12px; margin-bottom: 8px; border: 1px solid #f1f5f9; }
        .btn-settle-action { background: #10b981; color: white; border: none; padding: 5px 15px; border-radius: 8px; font-size: 0.8rem; font-weight: 700; }

        .activity-card { background: white; border-radius: 24px; padding: 25px; border: 1px solid #e5e7eb; }
        .expense-item { padding: 15px; border-radius: 16px; margin-bottom: 15px; background: #fff; border: 1px solid #f1f5f9; transition: 0.2s; }
        .expense-item:hover { transform: translateX(5px); border-color: #10b981; }
        .expense-item.settle-type { border-left: 5px solid #10b981; background: #f0fdf4; }
        
        .admin-section { background: #1e293b; color: white; padding: 20px; border-radius: 20px; margin-top: 20px; }
        .admin-section select { background: #334155; border: none; color: white; padding: 10px; border-radius: 10px; width: 70%; }
        .btn-admin { background:  #f97316; color: white; border: none; padding: 10px; border-radius: 10px; width: 25%; font-weight: 700; }
        
        .loading-state { height: 100vh; display: flex; align-items: center; justify-content: center; background: #f0fdf4; color: #059669; font-weight: 700; }
      `}</style>

      <div className="container">
        {/* HEADER */}
        <div className="header-card">
          <div>
            <Link to="/" style={{color: '#10b981', textDecoration: 'none', fontSize: '0.9rem'}}><FaArrowLeft/> Dashboard</Link>
            <h2>{group.name}</h2>
          </div>
          <Link to={`/group/${id}/add-expense`} className="btn-add-exp">+ Add Expense</Link>
        </div>

        <div className="row">
          {/* SIDEBAR */}
          <div className="col-md-5">
            <div className={`balance-hero ${myBalance >= 0 ? 'pos' : 'neg'}`}>
              <small>YOUR TOTAL BALANCE</small>
              <h2>{myBalance >= 0 ? `+$${myBalance}` : `-$${Math.abs(myBalance)}`}</h2>
              <span>{myBalance >= 0 ? "You're all clear!" : "Time to pay up."}</span>
            </div>

            <div className="info-card">
              <div className="card-header-custom text-debt">⚠️ Debts (You Owe)</div>
              {iOwe.length === 0 ? <p className="text-muted small">No pending payments.</p> : iOwe.map((debt, i) => (
                <div key={i} className="settle-row">
                  <div>
                    <span className="small d-block">Pay <strong>{getUserName(debt.to)}</strong></span>
                    <strong className="text-debt">${debt.amount}</strong>
                  </div>
                  <button className="btn-settle-action" onClick={() => handleSettleUp(debt.to, debt.amount)}>Settle</button>
                </div>
              ))}
            </div>

            <div className="info-card">
              <div className="card-header-custom text-credit">💰 Credits (Owed to You)</div>
              {owesMe.length === 0 ? <p className="text-muted small">No one owes you yet.</p> : owesMe.map((credit, i) => (
                <div key={i} className="settle-row">
                  <span><strong>{getUserName(credit.from)}</strong> owes you</span>
                  <strong className="text-credit">${credit.amount}</strong>
                </div>
              ))}
            </div>

            {isCreator && (
              <div className="admin-section">
                <small className="d-block mb-2"><FaUserPlus/> ADMIN: ADD MEMBER</small>
                <div className="d-flex justify-content-between">
                  <select value={selectedNewMember} onChange={e => setSelectedNewMember(e.target.value)}>
                    <option value="">Select User...</option>
                    {allUsers
                      .filter(u => !group.members.find(m => m._id === u._id))
                      .map(u => <option key={u._id} value={u._id}>{u.name}</option>)
                    }
                  </select>
                  <button onClick={handleAddMember} className="btn-admin">Add</button>
                </div>
              </div>
            )}
          </div>

          {/* ACTIVITY */}
          <div className="col-md-7">
            <div className="activity-card">
              <h4 className="mb-4"><FaReceipt className="me-2" style={{color: '#f97316'}}/> Activity Feed</h4>
              {expenses.length === 0 ? <div className="text-center p-5 text-muted">No expenses recorded yet.</div> : (
                <div className="expense-list">
                  {expenses.map(exp => (
                    <div key={exp._id} className={`expense-item ${exp.description === 'Settlement' ? 'settle-type' : ''}`}>
                      <div className="d-flex justify-content-between">
                        <div>
                          <h6 className="mb-0 fw-bold">{exp.description}</h6>
                          <small className="text-muted">{new Date(exp.date).toLocaleDateString()}</small>
                        </div>
                        <div className="text-end">
                          <span className="badge" style={{background: exp.description === 'Settlement' ? '#d1fae5' : '#fee2e2', color: exp.description === 'Settlement' ? '#065f46' : '#991b1b', fontSize: '1rem'}}>
                            ${exp.amount}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 small">
                        {exp.description === 'Settlement' ? (
                          <span className="text-success"><FaCheckCircle/> Recorded as Paid</span>
                        ) : (
                          <span>Paid by <strong>{exp.payer?.name}</strong></span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDetails;