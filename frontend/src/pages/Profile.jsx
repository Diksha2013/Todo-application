import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: user.email, bio: user.bio || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ profile: null, password: null });

  const note = (key, type, text) => setMsg((m) => ({ ...m, [key]: { type, text } }));

  async function saveProfile(e) {
    e.preventDefault();
    try {
      const d = await api.put('/profile', form);
      setUser(d.user);
      note('profile', 'ok', 'Profile saved');
    } catch (err) {
      note('profile', 'error', err.message);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    try {
      await api.put('/profile/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      note('password', 'ok', 'Password changed');
    } catch (err) {
      note('password', 'error', err.message);
    }
  }

  const Msg = ({ m }) => (m ? <p className={m.type === 'ok' ? 'success' : 'error'} role="status">{m.text}</p> : null);

  return (
    <>
      <header className="page-head"><h1>Profile</h1></header>
      <div className="profile-grid">
        <form className="panel" onSubmit={saveProfile}>
          <h2>Your details</h2>
          <label>Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </label>
          <label>Bio
            <textarea rows={3} maxLength={300} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </label>
          <Msg m={msg.profile} />
          <button className="btn primary">Save profile</button>
        </form>

        <form className="panel" onSubmit={savePassword}>
          <h2>Change password</h2>
          <label>Current password
            <input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
          </label>
          <label>New password
            <input type="password" autoComplete="new-password" minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
            <small>Use at least 8 characters.</small>
          </label>
          <Msg m={msg.password} />
          <button className="btn primary">Change password</button>
        </form>
      </div>
    </>
  );
}
