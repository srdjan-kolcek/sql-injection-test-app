
import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3001';

function App() {
  const [activeTab, setActiveTab] = useState('vulnerable');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userId, setUserId] = useState('1');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Payload primeri
  const vulnerablePayloads = [
    { 
      name: "Osnovni bypass", 
      username: "admin' OR '1'='1", 
      password: "bilo šta",
      description: "Zaobilazi autentifikaciju koristeći OR uslov koji je uvek istinit"
    },
    { 
      name: "Komentar napad", 
      username: "admin'-- ", 
      password: "bilo šta",
      description: "Koristi SQL komentar (-- ) da ignoriše proveru lozinke. Dodati razmak nakon --"
    },
    { 
      name: "UNION napad", 
      username: "' UNION SELECT id, username, password, email, role, created_at FROM users-- ", 
      password: "",
      description: "Izvlači sve korisnike iz baze podataka koristeći UNION. Dodati razmak nakon --"
    },
  ];

  const userDataPayloads = [
    {
      name: "Normalan zahtev",
      userId: "1",
      description: "Legitiman zahtev za korisničke podatke"
    },
    {
      name: "UNION napad - Osetljivi podaci",
      userId: "1 UNION SELECT CONCAT(credit_card, ':', ssn), secret_notes FROM sensitive_data-- ",
      description: "Izvlači osetljive podatke (kreditne kartice, SSN) iz druge tabele. Dodati razmak na kraju (-- )"
    },
  ];

  const handleLogin = async (endpoint) => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await axios.post(
        `${API_URL}/auth/${endpoint}/login`,
        { username, password }
      );
      
      setResponse({
        type: 'success',
        data: result.data,
        endpoint: endpoint
      });
    } catch (err) {
      setError(err.response?.data || { message: err.message });
      setResponse({
        type: 'error',
        data: err.response?.data || { message: err.message },
        endpoint: endpoint
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGetUserData = async (endpoint) => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await axios.get(
        `${API_URL}/users/${endpoint}?id=${userId}`
      );
      
      setResponse({
        type: 'success',
        data: result.data,
        endpoint: endpoint
      });
    } catch (err) {
      setError(err.response?.data || { message: err.message });
      setResponse({
        type: 'error',
        data: err.response?.data || { message: err.message },
        endpoint: endpoint
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPayload = (payload) => {
    setUsername(payload.username);
    setPassword(payload.password);
  };

  const loadUserPayload = (payload) => {
    setUserId(payload.userId);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>SQL Injection</h1>
      </header>

      <div className="container">
        <div className="tabs">
          <button 
            className={activeTab === 'vulnerable' ? 'active' : ''}
            onClick={() => setActiveTab('vulnerable')}
          >
            Ranjiva verzija
          </button>
          <button 
            className={activeTab === 'secure' ? 'active' : ''}
            onClick={() => setActiveTab('secure')}
          >
            Sigurna verzija
          </button>
        </div>

        {activeTab === 'vulnerable' && (
          <div className="content">
            <h2>Ranjiva verzija - SQL Injection</h2>
            
            <div className="section">
              <h3>Login forma (Ranjiva)</h3>
              <div className="form-group">
                <label>Username:</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Unesite username"
                />
              </div>
              <div className="form-group">
                <label>Password:</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Unesite password"
                />
              </div>
              <button 
                onClick={() => handleLogin('vulnerable')}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Slanje...' : 'Login (Ranjivo)'}
              </button>

              <div className="payloads">
                <h4>💉 Probajte SQL Injection payloads:</h4>
                {vulnerablePayloads.map((payload, idx) => (
                  <div key={idx} className="payload-card">
                    <h5>{payload.name}</h5>
                    <p className="payload-desc">{payload.description}</p>
                    <code>Username: {payload.username}</code><br/>
                    <code>Password: {payload.password}</code>
                    <button 
                      onClick={() => loadPayload(payload)}
                      className="btn-small"
                    >
                      Učitaj payload
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="section">
              <h3>Preuzimanje korisničkih podataka (Ranjivo)</h3>
              <div className="form-group">
                <label>User ID:</label>
                <input 
                  type="text" 
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Unesite user ID"
                />
              </div>
              <button 
                onClick={() => handleGetUserData('vulnerable')}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Preuzimanje...' : 'Preuzmi podatke (Ranjivo)'}
              </button>

              <div className="payloads">
                <h4>💉 Probajte UNION SQL Injection:</h4>
                {userDataPayloads.map((payload, idx) => (
                  <div key={idx} className="payload-card">
                    <h5>{payload.name}</h5>
                    <p className="payload-desc">{payload.description}</p>
                    <code>ID: {payload.userId}</code>
                    <button 
                      onClick={() => loadUserPayload(payload)}
                      className="btn-small"
                    >
                      Učitaj payload
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'secure' && (
          <div className="content">
            <h2>Sigurna verzija - Zaštićeno od SQL Injection</h2>
            
            <div className="section">
              <h3>Login forma (Sigurna)</h3>
              <div className="form-group">
                <label>Username:</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Unesite username"
                />
              </div>
              <div className="form-group">
                <label>Password:</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Unesite password"
                />
              </div>
              <button 
                onClick={() => handleLogin('secure')}
                disabled={loading}
                className="btn-success"
              >
                {loading ? 'Slanje...' : 'Login (Sigurno)'}
              </button>

              <div className="info-box">
                <h4>✅ Implementirane zaštite:</h4>
                <ul>
                  <li><strong>Prepared Statements:</strong> SQL i podaci se šalju odvojeno</li>
                  <li><strong>Input Validacija:</strong> Provera formata i dužine inputa</li>
                  <li><strong>Parametrizovani upiti:</strong> Podaci se tretiraju kao literali, ne kao kod</li>
                </ul>
                <p>Probajte iste SQL injection payloade - neće uspeti! ✅</p>
              </div>
            </div>

            <div className="section">
              <h3>Preuzimanje korisničkih podataka (Sigurno)</h3>
              <div className="form-group">
                <label>User ID:</label>
                <input 
                  type="text" 
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Unesite user ID"
                />
              </div>
              <button 
                onClick={() => handleGetUserData('secure')}
                disabled={loading}
                className="btn-success"
              >
                {loading ? 'Preuzimanje...' : 'Preuzmi podatke (Sigurno)'}
              </button>
            </div>

            <div className="credentials-box">
              <h4>🔑 Validni test kredencijali:</h4>
              <code>Username: admin | Password: admin123</code><br/>
              <code>Username: john_doe | Password: password123</code>
            </div>
          </div>
        )}

        {response && (
          <div className={`response-box ${response.type}`}>
            <h3>
              {response.type === 'success' ? '✅' : '❌'} 
              Odgovor ({response.endpoint} endpoint):
            </h3>
            <pre>{JSON.stringify(response.data, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
