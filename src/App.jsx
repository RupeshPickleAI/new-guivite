import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Code from './components/Code';
import Camera from './components/Camera';
import Toggles from './components/Toggles';
import DataCollection from './components/DataCollection';
import Dashboard from './components/Dashboard';

const DefectToggle = () => (
  <div className="flex min-h-screen bg-gray-50">
    <Sidebar />
    <div className="flex-1 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Defect Toggles</h1>
      </div>
      <Toggles />
    </div>
  </div>
);

const DataCollectionPage = () => (
  <div className="flex min-h-screen bg-gray-50">
    <Sidebar />
    <div className="flex-1 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Data Collection</h1>
      </div>
      <DataCollection />
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/code" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/code" element={<Code />} />
        <Route path="/camera" element={<Camera />} />
        <Route path="/defect-toggle" element={<DefectToggle />} />
        <Route path="/data-collection" element={<DataCollectionPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
