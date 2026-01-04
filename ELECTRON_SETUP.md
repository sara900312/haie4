# Electron Integration Setup

This project is configured with a production-ready Electron setup. Here's a complete guide for developers and for future projects.

## Project Structure

```
├── electron/
│   ├── main.ts          # Main Electron process
│   ├── preload.ts       # Preload script with secure context bridge
│   └── main.js          # Compiled main process (generated)
├── src/
│   ├── types/
│   │   └── electron.d.ts # TypeScript definitions for Electron API
│   ├── hooks/
│   │   └── useElectron.ts # React hook for Electron API
│   └── ...              # React app files
├── electron-builder.yml # Electron Builder configuration
├── tsconfig.electron.json # TypeScript config for Electron
├── vite.config.ts      # Vite config (port: 5173)
└── package.json        # Scripts and dependencies
```

## Development

### Install Dependencies

```bash
npm install
```

### Start Development Server

Run Electron with hot reload:

```bash
npm run electron-dev
```

This command:
1. Starts the Vite dev server on `http://localhost:5173`
2. Watches and compiles Electron TypeScript files
3. Starts Electron when the dev server is ready

**Features:**
- Hot reload for React components (via Vite on http://localhost:8080)
- Dev tools enabled automatically
- Proper CSS/JS asset resolution

### Building for Production

#### Portable Executable (Recommended for distribution)

```bash
npm run electron-build:portable
```

Creates: `dist-electron/clinic-desktop-x.x.x-portable.exe`

#### Windows Installer (NSIS)

```bash
npm run electron-build:win
```

Creates:
- `dist-electron/clinic-desktop-x.x.x-portable.exe` (portable)
- `dist-electron/clinic-desktop-installer-x.x.x.exe` (NSIS installer)

## Security Features

### ✅ Implemented

1. **Context Isolation**: Enabled to separate main and renderer processes
2. **Preload Script**: Exposes only necessary APIs via `contextBridge`
3. **Node Integration**: Disabled in the renderer process
4. **Sandbox**: Enabled for renderer process
5. **IPC Validation**: All IPC channels are validated on the preload script

### ❌ Removed Deprecated Features

- No `enableRemoteModule`
- No direct Node access in renderer
- No `nodeIntegration: true`

## Using Electron API in React

### In React Components

```typescript
import { useElectron, isElectronApp } from '@/hooks/useElectron';

export function MyComponent() {
  const electron = useElectron();

  const handleClick = () => {
    if (electron) {
      // Send message to main process
      electron.send('my-channel', { message: 'Hello from renderer' });

      // Invoke (await response)
      electron.invoke('get-app-version').then(version => {
        console.log('App version:', version);
      });
    }
  };

  return (
    <button onClick={handleClick} disabled={!isElectronApp()}>
      Call Electron API
    </button>
  );
}
```

### Using the Metadata Hook

```typescript
import { useAppMetadata } from '@/hooks/useElectron';

export function AppHeader() {
  const { appVersion, appName, loading, isElectron } = useAppMetadata();

  return (
    <header>
      {isElectron && (
        <p>
          {appName} v{appVersion}
        </p>
      )}
    </header>
  );
}
```

## Adding New IPC Channels

### Step 1: Add to Preload Script (`electron/preload.ts`)

```typescript
// In the ElectronAPI interface:
myNewMethod: (data: string) => Promise<string>;

// In validChannels:
const validChannels = ['get-app-version', 'my-new-channel'];

// In electronAPI object:
myNewMethod: (data: string): Promise<string> => {
  return ipcRenderer.invoke('my-new-channel', data);
},
```

### Step 2: Add Handler in Main Process (`electron/main.ts`)

```typescript
ipcMain.handle('my-new-channel', async (event, data) => {
  // Handle the request
  return 'Response data';
});
```

### Step 3: Update Type Definitions (`src/types/electron.d.ts`)

```typescript
export interface ElectronAPI {
  myNewMethod: (data: string) => Promise<string>;
  // ... other methods
}
```

### Step 4: Use in React Components

```typescript
const electron = useElectron();
const result = await electron?.myNewMethod('input');
```

## Environment Variables

The app detects whether it's running in development or production:

- **Development**: Loads from `http://localhost:5173` (Vite dev server)
- **Production**: Loads from `dist/index.html` (compiled app)

The `electron-is-dev` package handles this detection automatically.

## Troubleshooting

### Issue: "Cannot find module 'electron'"

**Solution:** Run `npm install`

### Issue: Dev tools not appearing

**Solution:** Ensure `NODE_ENV=development` in development. The dev tools are auto-opened when running `npm run electron-dev`.

### Issue: Assets not loading in production

**Solution:** This is handled automatically. Ensure `npm run build` completes before building Electron.

### Issue: Port 5173 already in use

**Solution:** Update `vite.config.ts` to use a different port, then update `electron/main.ts` to match.

### Issue: "Code signature invalid" on Windows

**Solution:** Code signing is disabled (`sign: false`). If you need signing, update `electron-builder.yml` with your certificate.

## Reusing This Setup

To use this Electron setup in another Vite + React + TypeScript project:

1. Copy these files:
   - `electron/` folder
   - `src/types/electron.d.ts`
   - `src/hooks/useElectron.ts`
   - `tsconfig.electron.json`
   - `electron-builder.yml`

2. Update these files:
   - Add scripts to `package.json` (see above)
   - Add dependencies to `package.json`:
     ```json
     {
       "electron": "^33.0.0",
       "electron-builder": "^24.9.1",
       "electron-is-dev": "^3.0.1",
       "cross-env": "^7.0.3",
       "concurrently": "^8.2.2",
       "wait-on": "^7.2.0"
     }
     ```
   - Update `vite.config.ts` port to 5173 (or your desired port)
   - Add `main: "electron/main.js"` to `package.json`
   - Update `.gitignore` to exclude electron build outputs

3. Customize:
   - App name in `electron-builder.yml` (`productName` and `appId`)
   - App version in `package.json`
   - IPC channels in `electron/preload.ts` and `electron/main.ts`

## Performance Optimization

- **Lazy load Electron API**: Use the `useElectron` hook which only accesses the API when available
- **Minimize IPC calls**: Batch multiple IPC calls when possible
- **Use proper channels**: Validate all IPC channels for security

## Additional Resources

- [Electron Security Documentation](https://www.electronjs.org/docs/tutorial/security)
- [Electron Builder Configuration](https://www.electron.build/configuration/configuration)
- [Electron IPC Documentation](https://www.electronjs.org/docs/api/ipc-main)
