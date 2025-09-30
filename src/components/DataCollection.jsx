import { useState, useEffect } from 'react';

const DataCollection = () => {
  const [dataCollections, setDataCollections] = useState({});
  const [updatedToggles, setUpdatedToggles] = useState({});
  const [error, setError] = useState(null);

  const loadDataCollectionToggles = async () => {
    try {
      const data = await window.electron.readDataCollectionConfig();
      if (!data.defectsONE || Object.keys(data.defectsONE).length === 0) {
        setError('No data collections configured in dataCollection.json');
        return;
      }
      setDataCollections(data.defectsONE);
    } catch (error) {
      console.error("Error loading data collection toggles:", error);
      setError('Failed to load data collection toggles. Check console for details.');
    }
  };

  const handleToggleChange = (key) => {
    setUpdatedToggles(prev => ({
      ...prev,
      [key]: !dataCollections[key]
    }));
  };

  const handleSubmit = async () => {
    try {
      if (Object.keys(updatedToggles).length === 0) {
        alert("No changes made.");
        return;
      }

      const updatedCollections = {
        ...dataCollections,
        ...updatedToggles
      };

      await window.electron.updateDataCollectionConfig({ defectsONE: updatedCollections });
      setDataCollections(updatedCollections);
      setUpdatedToggles({});
      alert("Data collection toggles updated successfully!");
    } catch (error) {
      console.error("Error updating data collection toggles:", error);
      setError('Failed to update data collection toggles. Check console for details.');
    }
  };

  useEffect(() => {
    loadDataCollectionToggles();
  }, []);

  return (
    <div className="p-8 bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-xl border border-gray-100">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Data Collection Controls</h2>
        <p className="text-gray-600">Toggle data collection features on or off</p>
      </div>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
          <div className="flex items-center">
            <svg className="w-6 h-6 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {Object.entries(dataCollections).map(([key, value]) => (
          <div 
            key={key} 
            className={`p-4 rounded-lg transition-all duration-200 ${
              updatedToggles[key] !== undefined 
                ? 'bg-purple-50 border border-purple-200' 
                : 'bg-white border border-gray-200 hover:border-purple-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${
                  updatedToggles[key] !== undefined 
                    ? updatedToggles[key] 
                      ? 'bg-green-500' 
                      : 'bg-red-500'
                    : value 
                      ? 'bg-green-500' 
                      : 'bg-red-500'
                }`} />
                <label className="text-gray-700 font-medium">{key}</label>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={updatedToggles[key] !== undefined ? updatedToggles[key] : value}
                  onChange={() => handleToggleChange(key)}
                />
                <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-purple-400 peer-checked:to-green-500"></div>
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSubmit}
          disabled={Object.keys(updatedToggles).length === 0}
          className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
            Object.keys(updatedToggles).length === 0
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-500 to-purple-600 hover:from-green -600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
          }`}
        >
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>Submit</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default DataCollection; 