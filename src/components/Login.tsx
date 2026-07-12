import React, { useState } from 'react'
import { MockDb, type User } from '../data/mockDb'

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('QA Analyst')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password || (isSignUp && !name)) {
      setError('Please fill in all fields.')
      return
    }
    setLoading(true)
    setError('')

    try {
      if (isSignUp) {
        const user = await MockDb.signup(email, name, role, password);
        alert('Account created successfully!');
        onLoginSuccess(user);
      } else {
        const user = await MockDb.login(email, password);
        onLoginSuccess(user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#0f0f0f' }}>
      <div style={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: '12px', padding: '40px', width: '400px' }}>
        <h2 style={{ color: '#fff', marginBottom: '8px', textAlign: 'center' }}>Qualingo</h2>
        <p style={{ color: '#888', textAlign: 'center', marginBottom: '24px' }}>
          {isSignUp ? 'Create your account' : 'Sign in to your account'}
        </p>

        {error && (
          <div style={{ background: 'rgba(220,50,50,0.1)', border: '1px solid rgba(220,50,50,0.3)', borderRadius: '8px', padding: '12px', color: '#ff6b6b', marginBottom: '16px', fontSize: '14px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#ccc', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  disabled={loading}
                  style={{ width: '100%', padding: '10px 12px', background: '#2a2a2a', border: '1px solid #444', borderRadius: '8px', color: '#fff', fontSize: '14px' }}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#ccc', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={loading}
                  style={{ width: '100%', padding: '10px 12px', background: '#2a2a2a', border: '1px solid #444', borderRadius: '8px', color: '#fff', fontSize: '14px' }}
                >
                  <option value="QA Analyst">QA Analyst</option>
                  <option value="Language Manager">Language Manager</option>
                  <option value="Translator">Translator</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: '#ccc', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              disabled={loading}
              style={{ width: '100%', padding: '10px 12px', background: '#2a2a2a', border: '1px solid #444', borderRadius: '8px', color: '#fff', fontSize: '14px' }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ color: '#ccc', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              style={{ width: '100%', padding: '10px 12px', background: '#2a2a2a', border: '1px solid #444', borderRadius: '8px', color: '#fff', fontSize: '14px' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: '12px', background: '#D85A30', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '14px', fontWeight: '500', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p style={{ color: '#888', textAlign: 'center', marginTop: '16px', fontSize: '14px' }}>
          {isSignUp ? 'Already have an account? ' : 'First time? '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            disabled={loading}
            style={{ background: 'none', border: 'none', color: '#D85A30', cursor: 'pointer', fontSize: '14px' }}
          >
            {isSignUp ? 'Sign In' : 'Register Account'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login