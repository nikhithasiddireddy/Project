import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Ledger from './pages/Ledger';
import Upload from './pages/Upload';
import Compare from './pages/Compare';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="ledger" element={<Ledger />} />
            <Route path="upload" element={<Upload />} />
            <Route path="compare" element={<Compare />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;