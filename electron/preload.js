const { contextBridge, ipcRenderer } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
  'electron',
  {
    openTerminal: (command) => {
      console.log('Sending command to main process:', command);
      ipcRenderer.send('open-terminal', command);
    },
    runPythonScript: (pythonPath, scriptPath) => ipcRenderer.invoke('run-python-script', pythonPath, scriptPath),
    readCameraConfig: () => ipcRenderer.invoke('read-camera-config'),
    readTogglesConfig: () => ipcRenderer.invoke('read-toggles-config'),
    updateTogglesConfig: (data) => ipcRenderer.invoke('update-toggles-config', data),
    readDataCollectionConfig: () => ipcRenderer.invoke('read-data-collection-config'),
    updateDataCollectionConfig: (data) => ipcRenderer.invoke('update-data-collection-config', data),
    readCodesConfig: () => {
      return new Promise((resolve, reject) => {
        const configPath = path.join(__dirname, '..', 'src', 'config', 'codes.json');
        fs.readFile(configPath, 'utf8', (err, data) => {
          if (err) {
            reject(err);
            return;
          }
          try {
            const config = JSON.parse(data);
            resolve(config);
          } catch (parseErr) {
            reject(parseErr);
          }
        });
      });
    },
    readScriptsConfig: () => {
      return new Promise((resolve, reject) => {
        const configPath = path.join(__dirname, '..', 'src', 'config', 'scripts.json');
        fs.readFile(configPath, 'utf8', (err, data) => {
          if (err) {
            reject(err);
            return;
          }
          try {
            const config = JSON.parse(data);
            resolve(config);
          } catch (parseErr) {
            reject(parseErr);
          }
        });
      });
    },
    runScript: async (scriptPath) => {
      return new Promise((resolve, reject) => {
        const pythonProcess = spawn('python', [scriptPath]);
        
        pythonProcess.stdout.on('data', (data) => {
          console.log(`Python script output: ${data}`);
        });

        pythonProcess.stderr.on('data', (data) => {
          console.error(`Python script error: ${data}`);
        });

        pythonProcess.on('close', (code) => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error(`Python script exited with code ${code}`));
          }
        });
      });
    },
    readOcrConfig: () => {
      return new Promise((resolve, reject) => {
        const configPath = 'C:/Users/Rupesh/Projects/GUI_VITE_REACT/src/config/ocr_config.json';

        fs.readFile(configPath, 'utf8', (err, data) => {
          if (err) {
            reject(err);
            return;
          }
          try {
            const config = JSON.parse(data);
            resolve(config);
          } catch (parseErr) {
            reject(parseErr);
          }
        });
      });
    },
    runOcrConfig: (skuNumber) => ipcRenderer.invoke('run-ocr-config', skuNumber)
  }
); 