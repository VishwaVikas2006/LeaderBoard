import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import './App.css';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

function App() {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [lastClaim, setLastClaim] = useState(null);
  const [newUserName, setNewUserName] = useState('');

  const socket = useMemo(() => io(API_BASE, { autoConnect: true }), []);

  useEffect(() => {
    fetchUsers();
    fetchLeaderboard();
  }, []);

  useEffect(() => {
    socket.on('leaderboardUpdated', (data) => setLeaderboard(data));
    socket.on('usersUpdated', fetchUsers);
    return () => {
      socket.off('leaderboardUpdated');
      socket.off('usersUpdated');
    };
  }, [socket]);

  async function fetchUsers() {
    const res = await fetch(`${API_BASE}/api/users`);
    const data = await res.json();
    setUsers(data);
    if (!selectedUserId && data.length) setSelectedUserId(data[0]._id);
  }

  async function fetchLeaderboard() {
    const res = await fetch(`${API_BASE}/api/leaderboard`);
    setLeaderboard(await res.json());
  }

  async function handleClaim() {
    if (!selectedUserId) return;
    const res = await fetch(`${API_BASE}/api/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: selectedUserId }),
    });
    const data = await res.json();
    if (data.points) {
      setLastClaim({ name: data.user.name, points: data.points });
      await fetchUsers();
      await fetchLeaderboard();
    }
  }

  async function handleAddUser(e) {
    e.preventDefault();
    if (!newUserName.trim()) return;
    await fetch(`${API_BASE}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newUserName.trim() }),
    });
    setNewUserName('');
    await fetchUsers();
    await fetchLeaderboard();
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
      <h2>Leaderboard</h2>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
          style={{ padding: 8 }}
        >
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name}
            </option>
          ))}
        </select>
        <button onClick={handleClaim} style={{ padding: '8px 14px' }}>Claim</button>
        {lastClaim && (
          <span>
            Gave <strong>{lastClaim.points}</strong> points to <strong>{lastClaim.name}</strong>
          </span>
        )}
      </div>

      <form onSubmit={handleAddUser} style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <input
          placeholder="Add new user name"
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          style={{ padding: 8, flex: 1 }}
        />
        <button type="submit" style={{ padding: '8px 14px' }}>Add</button>
      </form>

      <div style={{ marginTop: 24 }}>
        <h3>Live Rankings</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: 8 }}>Rank</th>
              <th style={{ textAlign: 'left', padding: 8 }}>User</th>
              <th style={{ textAlign: 'left', padding: 8 }}>Total Points</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((row) => (
              <tr key={row._id} style={{ borderTop: '1px solid #eee' }}>
                <td style={{ padding: 8 }}>{row.rank}</td>
                <td style={{ padding: 8 }}>{row.name}</td>
                <td style={{ padding: 8 }}>{row.totalPoints}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
