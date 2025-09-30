import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaCode,
  FaCamera,
  FaToggleOn,
  FaTachometerAlt,
  FaDatabase,
  FaSignOutAlt,
  FaUserCircle
} from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { path: '/code', label: 'Code', icon: <FaCode /> },
   
    { path: '/defect-toggle', label: 'Defect Toggles', icon: <FaToggleOn /> },
    { path: '/dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/data-collection', label: 'Data Collection', icon: <FaDatabase /> },
  ];

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate('/login');
  };

  return (
    <div
      className={`bg-gray-900 text-white h-screen transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Collapse Toggle */}
      <div className="p-4">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg bg-gray-700 hover:bg-gray-600"
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="mt-8 flex flex-col space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center px-4 py-3 rounded-md mx-2 transition-all ${
              isActive(item.path)
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <div className="text-xl">{item.icon}</div>
            {!isCollapsed && <span className="ml-3">{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="absolute bottom-0 w-full p-4">
        <div className="flex items-center space-x-3">
         
          {!isCollapsed && (  
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
            >
              <FaSignOutAlt className="mr-2" />
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
