const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { exec, spawn } = require('child_process');
const fs = require('fs').promises;
const isDev = !app.isPackaged;

// Add IPC handler for reading camera config
ipcMain.handle('read-camera-config', async () => {
  try {
    const configPath = isDev 
      ? path.join(process.cwd(), 'src/config/camera.json')
      : path.join(__dirname, '../src/config/camera.json');
    const data = await fs.readFile(configPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading camera config:', error);
    throw error;
  }
});

// Add IPC handler for reading toggles config
ipcMain.handle('read-toggles-config', async () => {
  try {
    const configPath = isDev 
      ? path.join(process.cwd(), 'src/config/toggles.json')
      : path.join(__dirname, '../src/config/toggles.json');
    const data = await fs.readFile(configPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading toggles config:', error);
    throw error;
  }
});

// Add IPC handler for updating toggles config
ipcMain.handle('update-toggles-config', async (event, updatedData) => {
  try {
    const configPath = isDev 
      ? path.join(process.cwd(), 'src/config/toggles.json')
      : path.join(__dirname, '../src/config/toggles.json');
    await fs.writeFile(configPath, JSON.stringify(updatedData, null, 2), 'utf8');
    return { success: true };
  } catch (error) {
    console.error('Error updating toggles config:', error);
    throw error;
  }
});

// Add IPC handler for reading data collection config
ipcMain.handle('read-data-collection-config', async () => {
  try {
    const configPath = isDev 
      ? path.join(process.cwd(), 'src/config/dataCollection.json')
      : path.join(__dirname, '../src/config/dataCollection.json');
    const data = await fs.readFile(configPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading data collection config:', error);
    throw error;
  }
});

// Add IPC handler for updating data collection config
ipcMain.handle('update-data-collection-config', async (event, updatedData) => {
  try {
    const configPath = isDev 
      ? path.join(process.cwd(), 'src/config/dataCollection.json')
      : path.join(__dirname, '../src/config/dataCollection.json');
    await fs.writeFile(configPath, JSON.stringify(updatedData, null, 2), 'utf8');
    return { success: true };
  } catch (error) {
    console.error('Error updating data collection config:', error);
    throw error;
  }
});

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // mainWindow.webContents.openDevTools();
  } else {
    // In production, load the index.html file
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Handle any errors
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
  });
}

// Handle Python script execution
// Handle Python script execution (non-blocking version)
ipcMain.handle('run-python-script', async (event, pythonPath, scriptPath) => {
  return new Promise((resolve, reject) => {
    const formattedScriptPath = `"${scriptPath}"`;
    const command = `start cmd.exe /k "${pythonPath} ${formattedScriptPath}"`;

    console.log(`Executing command: ${command}`);

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Execution error: ${stderr || error.message}`);
        reject(`Error: ${stderr || error.message}`);
        return;
      }
      console.log(`Execution output: ${stdout}`);
      // Resolve immediately after starting the terminal, don't wait for it to close
      resolve(stdout || 'Script execution started successfully');
    });
  });
});

// Handle terminal commands
ipcMain.on('open-terminal', (event, command) => {
  console.log('Executing command:', command);
  
  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.error('Error executing command:', error);
      return;
    }
    if (stderr) {
      console.error('Command stderr:', stderr);
    }
    if (stdout) {
      console.log('Command stdout:', stdout);
    }
  });
});

// Add IPC handler for running OCR config
ipcMain.handle('run-ocr-config', async (event, skuNumber) => {
    return new Promise((resolve, reject) => {
        const pythonPath = "C:/Users/Rupesh/anaconda3/python.exe";
        const scriptPath = 'C:/Users/Rupesh/Projects/GUI_VITE_REACT/src/python/ocr_config.py';
        const command = `"${pythonPath}" "${scriptPath}" ${skuNumber}`;

        console.log(`Running OCR config script: ${command}`);

        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.error(`OCR config execution error: ${stderr || error.message}`);
                reject(`Error: ${stderr || error.message}`);
                return;
            }
            console.log(`OCR config updated: ${stdout}`);
            resolve(true);
        });
    });
});


// Alternative: Add a new method for background script execution
ipcMain.handle('run-python-script-background', async (event, pythonPath, scriptPath) => {
  return new Promise((resolve, reject) => {
    const formattedScriptPath = `"${scriptPath}"`;
    // Run without opening terminal window
    const command = `"${pythonPath}" ${formattedScriptPath}`;

    console.log(`Executing background command: ${command}`);

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Background execution error: ${stderr || error.message}`);
        reject(`Error: ${stderr || error.message}`);
        return;
      }
      console.log(`Background execution output: ${stdout}`);
      resolve(stdout || 'Background script executed successfully');
    });
  });
});


app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
}); 