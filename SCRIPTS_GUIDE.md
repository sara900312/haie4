# NPM Scripts Guide

## Available Scripts

### Development

#### `npm run dev`
Starts the Vite development server on `http://localhost:5173`
- Hot reload enabled for React components
- Use this when developing the web version or with Electron dev server

#### `npm run electron-dev`
Starts the complete Electron development environment
```bash
npm run electron-dev
```

**What it does:**
1. Starts Vite dev server on `http://localhost:5173`
2. Watches `electron/` folder and compiles TypeScript to JavaScript
3. Waits for the dev server to be ready
4. Launches Electron app pointing to the dev server
5. Opens dev tools automatically

**Features:**
- React hot reload works seamlessly
- Changes to Electron main process require app restart
- Dev tools (F12) are available for debugging

**Time to first app:**
- ~5-10 seconds after running the command

### Build

#### `npm run build`
Creates optimized production build of the React app
```bash
npm run build
```
Output: `dist/` folder with compiled HTML, CSS, JS

#### `npm run build:electron`
Compiles Electron TypeScript files to JavaScript
```bash
npm run build:electron
```

Output:
- `electron/main.js` - Compiled main process
- `electron/preload.js` - Compiled preload script

**Note:** This command MUST complete with zero errors before building the EXE.
Uses modern TypeScript configuration compatible with Electron 33+.

#### `npm run build:electron:watch`
Continuously watches and recompiles Electron files (used by `electron-dev`)
```bash
npm run build:electron:watch
```

### Electron Build & Distribution

#### `npm run electron-build:portable`
Creates a standalone portable executable (.exe)
```bash
npm run electron-build:portable
```

**What it does:**
1. Builds React app with `npm run build`
2. Compiles Electron with `npm run build:electron`
3. Packages everything with electron-builder

**Output:**
- `dist-electron/clinic-desktop-x.x.x-portable.exe` - Self-contained executable, no installation required

**Platform Requirements:**
- **Windows:** ✅ Works directly
- **macOS/Linux:** Requires Wine or cross-compilation setup, OR build on Windows

**Use case:**
- Easy distribution via USB, email, cloud storage
- No admin rights needed for users
- Large file size (~150-200MB typically)

#### `npm run electron-build:win`
Creates both portable and NSIS installer
```bash
npm run electron-build:win
```

**Output:**
- `dist-electron/clinic-desktop-x.x.x-portable.exe` - Portable version
- `dist-electron/clinic-desktop-installer-x.x.x.exe` - NSIS installer

**Use case:**
- Professional distribution
- Traditional Windows installer experience
- Smaller download (installer only ~50-100MB)
- Installer: Add to Start Menu, Desktop shortcuts, Uninstall support

### Other Scripts

#### `npm run lint`
Runs ESLint to check code quality
```bash
npm run lint
```

#### `npm run preview`
Serves the built app locally (for testing)
```bash
npm run preview
```
Visit: `http://localhost:4173`

## Workflow Examples

### Development Workflow

1. **Starting development:**
   ```bash
   npm run electron-dev
   ```

2. **Making changes:**
   - Edit React components in `src/` → automatically hot reloaded
   - Edit Electron main process in `electron/main.ts` → auto-compiled, requires app restart (Ctrl+R)

3. **Debugging:**
   - Dev tools open automatically
   - React DevTools browser extension works with Vite
   - Inspect main process: Use Chrome DevTools on `chrome://inspect`

### Building for Distribution

1. **Prepare for release:**
   ```bash
   # Update version in package.json
   npm version patch  # or minor, major
   ```

2. **Build portable executable:**
   ```bash
   npm run electron-build:portable
   ```
   Find executable in: `dist-electron/`

3. **Build installer:**
   ```bash
   npm run electron-build:win
   ```
   Both portable and installer created in: `dist-electron/`

4. **Test the executable:**
   - Run from `dist-electron/` folder
   - Verify all features work
   - Check for missing assets or errors

## Build Process Details

### What Happens When Building

```
electron-build:portable
  ├─ npm run build
  │  └─ Compiles React app → dist/
  ├─ npm run build:electron
  │  └─ Compiles Electron TS → electron/*.js
  └─ electron-builder --win --portable
     └─ Packages everything into .exe
```

### Files Included in Build

According to `electron-builder.yml`:
- `dist/**/*` - React app (HTML, CSS, JS)
- `electron/main.js` - Electron main process
- `electron/preload.js` - Preload script
- `package.json` - App metadata
- `node_modules/` - All dependencies

## Troubleshooting Scripts

### Issue: `electron-dev` exits immediately

**Solution:**
1. Check if port 5173 is available: `netstat -ano | findstr 5173` (Windows)
2. If taken, kill the process or update port in `vite.config.ts`
3. Ensure all dependencies installed: `npm install`

### Issue: `electron-build:portable` fails

**Solution:**
1. Clear previous builds: `rm -r dist dist-electron electron/*.js`
2. Run: `npm run build && npm run build:electron`
3. Then: `npm run electron-build:portable`

### Issue: Dev tools not opening

**Solution:**
- It's likely opening behind the app window
- Press Alt+Tab to see if dev tools window appears
- Or modify `electron/main.ts` to change the dev tools position

### Issue: Assets not loading in built app

**Solution:**
1. Verify `npm run build` completes without errors
2. Check `dist/` folder exists and has files
3. Test with: `npm run preview` (for web version)
4. Ensure paths in `electron/main.ts` are correct for your system

## Performance Notes

- **Development:** First build ~15 seconds, subsequent builds ~2 seconds
- **Production build:** ~10-20 seconds depending on code size
- **Electron compilation:** ~1-2 seconds per change

## Environment Setup

These scripts work on:
- ✅ Windows (tested)
- ✅ macOS (with minor path adjustments)
- ✅ Linux (with minor path adjustments)

For macOS/Linux, you may need to adjust paths in `electron-builder.yml`.
