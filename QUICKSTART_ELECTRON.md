# Quick Start: Electron Integration

## 🚀 Get Running in 2 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Verify Compilation (All platforms)
```bash
npm run build              # React build
npm run build:electron     # Electron TypeScript compilation
```

Both should complete **with ZERO errors**.

### Step 3a: Development (All platforms)
```bash
npm run electron-dev
```

Your Electron app will launch with:
- ✅ React hot reload (Vite dev server on http://localhost:8080)
- ✅ Dev tools enabled
- ✅ File watchers for changes
- ✅ Automatic Electron recompilation

### Step 3b: Build Portable EXE (Windows Only)
```bash
# On Windows:
npm run electron-build:portable
```

Creates `dist-electron/clinic-desktop-0.0.0-portable.exe`

To build on Linux or macOS, you'll need Wine or similar cross-compilation setup, or build on Windows directly.

## 📁 What Was Created

### Electron Core Files
```
electron/
├── main.ts          # Main process (Electron)
└── preload.ts       # Preload script (secure API)
```

### Configuration Files
```
tsconfig.electron.json      # TypeScript config for Electron
electron-builder.yml        # Build configuration
```

### React Integration
```
src/
├── types/electron.d.ts      # TypeScript definitions
└── hooks/useElectron.ts     # React hook for Electron API
```

### Documentation
```
ELECTRON_SETUP.md               # Complete setup guide
SCRIPTS_GUIDE.md                # All npm scripts explained
ELECTRON_SECURITY_CHECKLIST.md  # Security verification
```

### Updated Files
```
package.json              # Added scripts and dependencies
vite.config.ts           # Updated to use port 5173
.gitignore              # Added electron build outputs
```

## ⚡ Common Tasks

### Development

#### Start developing
```bash
npm run electron-dev
```

#### Edit React code
- Edit files in `src/`
- Changes auto-reload in the Electron app
- Press Ctrl+R in the app to refresh if needed

#### Edit Electron code
- Edit files in `electron/`
- Auto-recompiles with file watcher
- Restart app to see changes (Ctrl+R or close and reopen)

#### View dev tools
- Automatically opens when app starts
- Press F12 if closed
- Or Ctrl+Shift+I

### Building for Distribution

#### Create portable executable
```bash
npm run electron-build:portable
```
Output: `dist-electron/clinic-desktop-x.x.x-portable.exe`

#### Create Windows installer
```bash
npm run electron-build:win
```
Output:
- `dist-electron/clinic-desktop-x.x.x-portable.exe`
- `dist-electron/clinic-desktop-installer-x.x.x.exe`

## 🔧 Using Electron API in React

### Simple Example

```typescript
import { useElectron } from '@/hooks/useElectron';

export function MyComponent() {
  const electron = useElectron();

  const handleClick = async () => {
    if (electron) {
      const version = await electron.getAppVersion();
      console.log('App version:', version);
    }
  };

  return (
    <button onClick={handleClick}>
      Get App Info
    </button>
  );
}
```

### Check if Running in Electron

```typescript
import { isElectronApp } from '@/hooks/useElectron';

if (isElectronApp()) {
  console.log('Running in Electron!');
} else {
  console.log('Running in browser');
}
```

### Get App Metadata

```typescript
import { useAppMetadata } from '@/hooks/useElectron';

export function AppHeader() {
  const { appVersion, appName, loading, isElectron } = useAppMetadata();

  if (!isElectron) return null;

  return (
    <div>
      <h1>{appName} v{appVersion}</h1>
    </div>
  );
}
```

## 🎯 Next Steps

### 1. Test Your Setup
```bash
npm run electron-dev
```
Verify the app launches and hot reload works.

### 2. Customize App Info
Edit `electron-builder.yml`:
```yaml
productName: "Your App Name"      # Change this
appId: com.yourcompany.appname   # Change this
```

### 3. Add App Icons (Optional)
Create `resources/icon.png` (256×256 minimum)
- Used in app and installer
- Referenced in `electron/main.ts:32`

### 4. Customize Preload API
Add more IPC channels as needed:

**In `electron/preload.ts`:**
```typescript
// 1. Add to validChannels
const validChannels = ['my-new-channel'];

// 2. Add to ElectronAPI interface
export interface ElectronAPI {
  myNewMethod: (data: string) => Promise<string>;
}

// 3. Implement in electronAPI
myNewMethod: (data: string): Promise<string> => {
  return ipcRenderer.invoke('my-new-channel', data);
}
```

**In `electron/main.ts`:**
```typescript
ipcMain.handle('my-new-channel', async (event, data) => {
  // Handle request
  return 'response';
});
```

**In `src/types/electron.d.ts`:**
```typescript
export interface ElectronAPI {
  myNewMethod: (data: string) => Promise<string>;
}
```

**In React:**
```typescript
const electron = useElectron();
const result = await electron?.myNewMethod('input');
```

### 5. Add Custom Menu Items
Edit `electron/main.ts` function `createMenu()` to add your menu items.

### 6. Build for Distribution
```bash
npm run electron-build:portable
```

Find your `.exe` in `dist-electron/` folder.

## ❓ Troubleshooting

### App won't start
```bash
# Clear and rebuild
rm -r electron/*.js node_modules dist dist-electron
npm install
npm run electron-dev
```

### Port 5173 already in use
Edit `vite.config.ts`:
```typescript
port: 5174,  // Change to any available port
```

Then update `electron/main.ts`:
```typescript
mainWindow.loadURL('http://localhost:5174');  // Match the port
```

### Changes not reflecting
- **React code:** Should auto-reload, try Ctrl+R in app
- **Electron code:** App restarts required, close and reopen
- **Config files:** Full app restart needed

### Dev tools not opening
- It might be behind the window - press Alt+Tab
- Or uncomment the openDevTools line in `electron/main.ts`

### Build fails
1. Ensure `npm run build` completes without errors
2. Ensure `npm run build:electron` completes without errors
3. Check that `dist/` folder exists with files
4. Try `npm run electron-build:portable` again

## 📚 Documentation Files

- **ELECTRON_SETUP.md** - Comprehensive setup and architecture
- **SCRIPTS_GUIDE.md** - Detailed explanation of all npm scripts
- **ELECTRON_SECURITY_CHECKLIST.md** - Security verification before release
- **QUICKSTART_ELECTRON.md** - This file!

## 🔐 Security Note

This Electron setup is configured with:
- ✅ Context isolation enabled
- ✅ Sandbox mode enabled
- ✅ Node integration disabled
- ✅ Remote module disabled
- ✅ IPC channel validation
- ✅ Secure preload script

See `ELECTRON_SECURITY_CHECKLIST.md` before distributing to users.

## 🎉 You're Ready!

Run this now:
```bash
npm install && npm run electron-dev
```

Your Electron app will be running in seconds with full hot reload!

---

**Questions?** See the detailed guides:
- Development → `SCRIPTS_GUIDE.md`
- Setup & Architecture → `ELECTRON_SETUP.md`
- Security → `ELECTRON_SECURITY_CHECKLIST.md`
