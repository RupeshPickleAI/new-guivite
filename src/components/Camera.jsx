import { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';

const Camera = () => {
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [error, setError] = useState(null);
  const [cameras, setCameras] = useState({});
  const cameraInterval = useRef(null);

  const handleCameraClick = (cameraId) => {
    setSelectedCamera(cameraId);
    setError(null);
  };

  const loadCamerasFromConfig = async () => {
    try {
      const response = await fetch('C:/Users/Rupesh/Projects/GUI_VITE_REACT/src/config/camera.json');
      const data = await response.json();
      
      if (!data.cameraImage || Object.keys(data.cameraImage).length === 0) {
        setError('No cameras configured in camera.json');
        return;
      }

      setCameras(data.cameraImage);
    } catch (error) {
      console.error("Error loading camera configuration:", error);
      setError('Failed to load camera configuration. Check console for details.');
    }
  };

  const updateCameras = async () => {
    try {
      const response = await fetch('C:/Users/Rupesh/Projects/GUI_VITE_REACT/src/config/camera.json');
      const data = await response.json();
      
      if (!data.cameraImage) {
        console.error("Invalid camera image data format.");
        return;
      }

      setCameras(data.cameraImage);
    } catch (error) {
      console.error("Error fetching camera.json:", error);
    }
  };

  useEffect(() => {
    // Initial load
    loadCamerasFromConfig();

    // Start updating cameras every 100ms
    cameraInterval.current = setInterval(updateCameras, 100);

    // Cleanup on component unmount
    return () => {
      if (cameraInterval.current) {
        clearInterval(cameraInterval.current);
      }
    };
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Camera Feed</h1>
        </div>
        
        <div className="max-w-7xl">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
              {Object.entries(cameras).map(([cameraId, cameraData]) => (
                <div 
                  key={cameraId}
                  className={`relative rounded-lg overflow-hidden border-2 transition-all ${
                    selectedCamera === cameraId 
                      ? 'border-green-500 shadow-lg' 
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="absolute top-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 z-10">
                    <h3 className="text-lg font-semibold">{cameraId}</h3>
                  </div>
                  <div 
                    className="cursor-pointer"
                    onClick={() => handleCameraClick(cameraId)}
                  >
                    <img 
                      src={`data:image/jpeg;base64,${cameraData}`}
                      alt={cameraId}
                      className="w-full h-[400px] object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">{error}</p>
              </div>
            )}

            {selectedCamera && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <svg
                      className="w-6 h-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-800">Selected Camera</h3>
                    <p className="text-green-600">{selectedCamera}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Camera; 