import { useState, useEffect } from 'react';

import Sidebar from './Sidebar';

const Code = () => {
  const [showSerac, setShowSerac] = useState(false);
  const [selectedCode, setSelectedCode] = useState(null);
  const [error, setError] = useState(null);
  const [codes, setCodes] = useState({});
  const [scripts, setScripts] = useState({ scripts: {} });
  const [loading, setLoading] = useState(true);
  const [buttonsDisabled, setButtonsDisabled] = useState(false);


  // Configuration file paths
  const codesConfigPath = "C:/Users/Rupesh/Projects/GUI_VITE_REACT/src/config/codes.json";
  const scriptsConfigPath = "C:/Users/Rupesh/Projects/GUI_VITE_REACT/src/config/scripts.json";

  useEffect(() => {
    loadConfigurations();
  }, []);

  const loadConfigurations = async () => {
    setLoading(true);
    setError(null);

    try { 
      await Promise.all([loadCodes(), loadScripts()]);
    } catch (error) {
      console.error('Error loading configurations:', error);
      setError('Failed to load configurations: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load codes configuration
  const loadCodes = async () => {
    try {
      if (window.electron && window.electron.readFile) {
        const codesData = await window.electron.readFile(codesConfigPath);
        setCodes(JSON.parse(codesData));
        console.log('Codes loaded from:', codesConfigPath);
      } else {
        // Fallback for development
        const response = await fetch('/src/config/codes.json');
        if (!response.ok) throw new Error('Failed to fetch codes.json');
        const codesData = await response.json();
        setCodes(codesData);
      }
    } catch (error) {
      console.error('Error loading codes configuration:', error);
      throw error;
    }
  };

  // Load scripts configuration
  const loadScripts = async () => {
    try {
      if (window.electron && window.electron.readFile) {
        const scriptsData = await window.electron.readFile(scriptsConfigPath);
        setScripts(JSON.parse(scriptsData));
        console.log('Scripts loaded from:', scriptsConfigPath);
      } else {
        // Development mode fallback - using relative path
        const response = await fetch('/src/config/scripts.json');
        if (!response.ok) throw new Error('Failed to fetch scripts.json');
        const scriptsData = await response.json();
        setScripts(scriptsData);
      }
    } catch (error) {
      console.error('Error loading scripts configuration:', error);
      throw error;
    }
  };

  const handleSeracClick = () => {
    setShowSerac(!showSerac);
    setSelectedCode(null);
    setError(null);
  };

  // Dynamic script mapping - automatically maps codes to available scripts
  const getScriptConfig = (code) => {
    // Try to find a direct match by code name
    const availableScriptIds = Object.keys(scripts.scripts || {});

    // Create dynamic mapping based on available scripts and codes
    const codeIndex = codes.Serac1 ? codes.Serac1.findIndex(c => c === code) : -1;

    if (codeIndex >= 0 && codeIndex < availableScriptIds.length) {
      const scriptId = availableScriptIds[codeIndex];
      return scripts.scripts[scriptId];
    }

    return null;
  };

  const handleCodeClick = async (code) => {
  setSelectedCode(code);
  setError(null);

  const isStopCode = code === "STOP CODE" || code.toLowerCase().includes('stop');

  // Disable buttons only if not STOP
  if (!isStopCode) setButtonsDisabled(true);

  try {
    if (window.electron) {
      if (isStopCode) {
        // STOP CODE logic
        const stopPythonPath = "C:/Users/Rupesh/AppData/Local/Microsoft/WindowsApps/python3.13.exe";
        const stopScriptPath = "C:/Users/Rupesh/Projects/GUI_VITE_REACT/src/python/stop.py";

        try {
          console.log(`Executing STOP CODE`);
          const result = await window.electron.runPythonScript(stopPythonPath, stopScriptPath);
          console.log('Stop script execution result:', result);

          // Re-enable buttons
          setButtonsDisabled(false);
          setSelectedCode(null);  // optional: reset selected
        } catch (error) {
          setError('Error executing STOP Python script: ' + error);
        }

        return;
      }

      // Normal script - UPDATE OCR CONFIG FIRST
      const scriptConfig = getScriptConfig(code);
      if (scriptConfig) {
        const { pythonPath, scriptPath } = scriptConfig;

        try {
          // Update OCR config BEFORE running the main script
          const sectionCodes = codes.Serac1 || [];
          const skuNumber = sectionCodes.findIndex(c => c === code) + 1;
          
          if (skuNumber > 0) {
            try {
              console.log(`Updating OCR config for SKU ${skuNumber}...`);
              await window.electron.runOcrConfig(skuNumber);
              console.log('OCR config updated for SKU', skuNumber);
            } catch (ocrError) {
              setError('Error updating OCR config: ' + ocrError);
              setButtonsDisabled(false); // Re-enable buttons on error
              return; // Don't proceed if OCR config fails
            }
          }

          // Now run the main script
          console.log(`Executing: ${code}`);
          const result = await window.electron.runPythonScript(pythonPath, scriptPath);
          console.log('Script execution result:', result);
          
        } catch (error) {
          setError('Error executing Python script: ' + error);
          setButtonsDisabled(false); // Re-enable buttons on error
        }
      } else {
        setError(`No script configuration found for: "${code}"`);
        setButtonsDisabled(false); // Re-enable buttons
      }
    } else {
      setError('Electron API not available');
      setButtonsDisabled(false); // Re-enable buttons
    }
  } catch (err) {
    setError('Error executing command: ' + err.message);
    setButtonsDisabled(false); // Re-enable buttons
  }
};



  // Get all available sections dynamically
  const getSections = () => {
    return Object.keys(codes || {});
  };

  // Refresh configurations
  // const handleRefresh = () => {
  //   loadConfigurations();
  // };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 p-8 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading configurations...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-800">Code</h1>
            {/* <button
              onClick={handleRefresh}
              className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors font-medium"
            >
              Refresh Config
            </button> */}
          </div>
        </div>

        <div className="max-w-6xl">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Code Management</h2>

              {/* Main Serac1 Button */}
              <button
                onClick={handleSeracClick}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-md"
              >
                Serac1
              </button>
            </div>

            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">{error}</p>
              </div>
            )}

            {/* Code Buttons Display */}
            {showSerac && (
              <div className="mt-6">
                {getSections().map(section => (
                  <div key={section} className="mb-6">
                    <h3 className="text-xl font-semibold text-gray-700 mb-4 border-b border-gray-200 pb-2">
                      {section}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {codes[section] && codes[section].map((code, index) => (
                        <button
                          key={`${section}-${index}`}
                          onClick={() => handleCodeClick(code)}
                          disabled={buttonsDisabled && !(code === "STOP CODE" || code.toLowerCase().includes("stop"))}
                          className={`p-4 rounded-lg transition-all duration-200 transform hover:scale-105
${code.toLowerCase().includes('stop') ? 'bg-gradient-to-br from-red-500 to-red-600' : 'bg-gradient-to-br from-green-400 to-green-500'}
text-white shadow-md
${selectedCode === code ? (code.toLowerCase().includes('stop') ? 'ring-2 ring-red-700' : 'ring-2 ring-green-700') : ''}
${buttonsDisabled && !code.toLowerCase().includes("stop") ? 'opacity-50 cursor-not-allowed' : ''}`}

                        >
                          <div className="flex flex-col items-center gap-2">
                            <span className="font-medium text-white text-center">{code}</span>
                            <div className="flex items-center gap-2">
                              {getScriptConfig(code) && (
                                <div className="w-3 h-3 bg-white rounded-full border-2 border-green-500" title="Script available"></div>
                              )}
                              {selectedCode === code && (
                                <div className="text-white font-bold text-lg">✓</div>
                              )}
                            </div>
                          </div>
                        </button>


                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Code Display */}
            {selectedCode && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-green-500 w-12 h-12 rounded-full flex items-center justify-center">
                    <div className="text-white font-bold text-xl">✓</div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-green-800">Code Executed</h3>
                    <p className="text-green-700 font-medium text-xl">{selectedCode}</p>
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

export default Code;