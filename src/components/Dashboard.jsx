import { useEffect, useRef } from 'react';
import Sidebar from './Sidebar';

const Dashboard = () => {
  const hasOpened = useRef(false);

  useEffect(() => {
    if (!hasOpened.current) {
      window.open('https://hul.indusvision.ai/', '_blank');
      hasOpened.current = true;
    }
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
      </div>
    </div>
  );
};

export default Dashboard; 