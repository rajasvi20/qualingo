import React, { useState, useEffect } from 'react';
import { MockDb, type User } from '../data/mockDb';

interface ProfileProps {
  currentUser: User;
  onProfileUpdated: (user: User) => void;
}

export const Profile: React.FC<ProfileProps> = ({ currentUser, onProfileUpdated }) => {
  // Profile settings state
  const [name, setName] = useState(currentUser.name);
  const [defaultLanguagePair, setDefaultLanguagePair] = useState(currentUser.defaultLanguagePair);
  const [defaultDomain, setDefaultDomain] = useState(currentUser.defaultDomain);
  const [emailNotifications, setEmailNotifications] = useState(currentUser.emailNotifications);
  
  // Password change state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Admin Team Panel State
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'Admin' | 'QA Analyst' | 'Language Manager' | 'Translator'>('QA Analyst');

  // Load team members on mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const users = await MockDb.getUsers();
        setTeamMembers(users);
      } catch (err) {
        console.error("Failed to load team members:", err);
      }
    };
    loadUsers();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: User = {
      ...currentUser,
      name,
      defaultLanguagePair,
      defaultDomain,
      emailNotifications
    };
    const saved = await MockDb.updateProfile(updatedUser);
    onProfileUpdated(saved);
    alert('Profile preferences updated successfully!');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      alert('Please fill out all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('New password and confirmation do not match.');
      return;
    }
    
    // Simulate updating password
    alert('Password updated successfully (simulated auth sync).');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail || !newMemberName) {
      alert('Please fill in all team member fields.');
      return;
    }
    
    const duplicate = teamMembers.some(m => m.email.toLowerCase() === newMemberEmail.toLowerCase());
    if (duplicate) {
      alert('A user with this email address already exists in the workspace.');
      return;
    }

    const newUser: User = {
      email: newMemberEmail,
      name: newMemberName,
      role: newMemberRole,
      defaultLanguagePair: 'English ➔ Spanish',
      defaultDomain: 'General',
      emailNotifications: true
    };

    await MockDb.addUser(newUser);
    const updatedUsers = await MockDb.getUsers();
    setTeamMembers(updatedUsers);
    setNewMemberEmail('');
    setNewMemberName('');
    alert(`Successfully added ${newMemberName} to the workspace database.`);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'start' }}>
      
      {/* Profile & preferences */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="card">
          <h3 className="card-title">Profile Settings</h3>
          <form onSubmit={handleUpdateProfile}>
            
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Corporate Email Address (Read-only)</label>
              <input
                type="email"
                className="form-input"
                value={currentUser.email}
                disabled
                style={{ opacity: 0.5, cursor: 'not-allowed' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Default Source Language</label>
                <select className="form-select" value={defaultLanguagePair.split(' ➔ ')[0] || 'English'} onChange={(e) => setDefaultLanguagePair(`${e.target.value} ➔ ${defaultLanguagePair.split(' ➔ ')[1] || 'Spanish'}`)}>
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="German">German</option>
                  <option value="Arabic">Arabic</option>
                  <option value="French">French</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Malayalam">Malayalam</option>
                  <option value="Punjabi">Punjabi</option>
                  <option value="Urdu">Urdu</option>
                  <option value="Italian">Italian</option>
                  <option value="Portuguese">Portuguese</option>
                  <option value="Russian">Russian</option>
                  <option value="Chinese">Chinese</option>
                  <option value="Korean">Korean</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Default Translated Language</label>
                <select className="form-select" value={defaultLanguagePair.split(' ➔ ')[1] || 'Spanish'} onChange={(e) => setDefaultLanguagePair(`${defaultLanguagePair.split(' ➔ ')[0] || 'English'} ➔ ${e.target.value}`)}>
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="German">German</option>
                  <option value="Arabic">Arabic</option>
                  <option value="French">French</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Malayalam">Malayalam</option>
                  <option value="Punjabi">Punjabi</option>
                  <option value="Urdu">Urdu</option>
                  <option value="Italian">Italian</option>
                  <option value="Portuguese">Portuguese</option>
                  <option value="Russian">Russian</option>
                  <option value="Chinese">Chinese</option>
                  <option value="Korean">Korean</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Default Domain</label>
                <select className="form-select" value={defaultDomain} onChange={(e) => setDefaultDomain(e.target.value as any)}>
                  <option value="General">General</option>
                  <option value="Medical">Medical</option>
                  <option value="Legal">Legal</option>
                  <option value="Technical">Technical</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '24px 0 20px 0' }}>
              <input
                type="checkbox"
                id="profileNotifications"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="profileNotifications" style={{ fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Receive email alerts on critical score failures (below 75 BLEU)
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Save Profile Preferences
            </button>

          </form>
        </div>

        {/* Change Password Card */}
        <div className="card">
          <h3 className="card-title">Change Password</h3>
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-input"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '10px' }}>
              Update Security Password
            </button>
          </form>
        </div>
      </div>

      {/* Admin Panel: Manage Team Members */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="card glow-card" style={{ borderColor: 'var(--accent)' }}>
          <h3 className="card-title" style={{ color: 'var(--accent)' }}>
            Admin Console: Team Members
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: 1.5, marginBottom: '20px' }}>
            Manage the user access control list for this Qualingo workspaces unit.
          </p>

          {/* List of current members */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '240px', overflowY: 'auto', marginBottom: '24px', paddingRight: '8px' }}>
            {teamMembers.map(member => (
              <div key={member.email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-tertiary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>{member.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{member.email}</span>
                </div>
                <span className="badge badge-blue" style={{ fontSize: '9px', textTransform: 'capitalize' }}>
                  {member.role.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>

          {/* Add member form */}
          <h4 style={{ fontSize: '14px', marginBottom: '12px', fontWeight: 600 }}>Provision New Member Account</h4>
          <form onSubmit={handleAddTeamMember} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Elizabeth Bennet"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Corporate Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="eb@example.com"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">System Role Privilege</label>
              <select
                className="form-select"
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value as any)}
              >
                <option value="QA Analyst">QA Analyst</option>
                <option value="Language Manager">Language Manager</option>
                <option value="Translator">Translator</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <button type="submit" className="btn btn-secondary" style={{ width: '100%', borderColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
              + Register Team Member
            </button>
          </form>
        </div>
      </div>

    </div>
  );
};
