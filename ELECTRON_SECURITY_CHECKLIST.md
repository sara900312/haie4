# Electron Security & Configuration Checklist

## ✅ Security Features Implemented

### 1. Context Isolation
- **Status:** ✅ ENABLED
- **File:** `electron/main.ts:15`
- **Why:** Prevents renderer process from directly accessing Node.js APIs
- **Code:**
  ```typescript
  webPreferences: {
    contextIsolation: true,  // ← CRITICAL
    enableRemoteModule: false,
    nodeIntegration: false,
    preload: path.join(__dirname, 'preload.js'),
    sandbox: true,
  }
  ```

### 2. Sandbox Mode
- **Status:** ✅ ENABLED
- **File:** `electron/main.ts:20`
- **Why:** Restricts renderer process capabilities
- **Code:**
  ```typescript
  sandbox: true,  // ← Enabled
  ```

### 3. Preload Script with Context Bridge
- **Status:** ✅ IMPLEMENTED
- **File:** `electron/preload.ts`
- **Why:** Safely exposes limited API to renderer
- **Benefits:**
  - Only whitelisted methods are available
  - All IPC channels are validated
  - No direct Node.js access
  - Typed API for React components

### 4. Node Integration Disabled
- **Status:** ✅ DISABLED
- **File:** `electron/main.ts:16`
- **Why:** Prevents `require()` in renderer process
- **Code:**
  ```typescript
  nodeIntegration: false,  // ← DISABLED
  ```

### 5. Remote Module Disabled
- **Status:** ✅ DISABLED
- **File:** `electron/main.ts:15`
- **Why:** Prevents access to electron internals from renderer
- **Code:**
  ```typescript
  enableRemoteModule: false,  // ← DISABLED
  ```

### 6. IPC Channel Validation
- **Status:** ✅ VALIDATED
- **File:** `electron/preload.ts:32-41`
- **Why:** Only specific channels can be accessed
- **Implementation:**
  ```typescript
  const validChannels = ['to-main', 'get-app-version'];
  if (validChannels.includes(channel)) {
    // Process request
  }
  ```

### 7. Content Security Policy (CSP)
- **Consideration:** Can be added to `index.html` if needed
- **Current:** Relies on Electron's built-in protections

## 🔍 Pre-Launch Verification Checklist

Before distributing your app, verify:

### ✓ Main Process (`electron/main.ts`)
- [ ] `contextIsolation: true` - Context isolation enabled
- [ ] `nodeIntegration: false` - Node access disabled
- [ ] `enableRemoteModule: false` - Remote module disabled
- [ ] `sandbox: true` - Sandbox enabled
- [ ] Preload path is correct and exists
- [ ] IPC handlers validate input data
- [ ] No `require()` in renderer path
- [ ] No sensitive data logged to console
- [ ] App menu exists and has proper shortcuts

### ✓ Preload Script (`electron/preload.ts`)
- [ ] `contextBridge.exposeInMainWorld()` used correctly
- [ ] Only necessary APIs exposed
- [ ] All IPC channels in `validChannels`
- [ ] Callbacks validated before execution
- [ ] No sensitive data in exposed objects
- [ ] TypeScript types exported for renderer

### ✓ Build Configuration (`electron-builder.yml`)
- [ ] `appId` is unique and in reverse domain format
- [ ] `productName` is correct (clinic name)
- [ ] Files to include are specified
- [ ] Windows signing disabled for development: `sign: false`
- [ ] Output directory is `dist-electron`
- [ ] No private keys or secrets in config

### ✓ Package.json
- [ ] `"main": "electron/main.js"` points to compiled file
- [ ] No development dependencies in production
- [ ] Scripts use `cross-env` for Windows compatibility
- [ ] Version number is semantic (x.y.z)

### ✓ TypeScript Configuration
- [ ] `tsconfig.electron.json` has `"type": "node"` in source
- [ ] `@types/electron` is included
- [ ] Source maps enabled for debugging
- [ ] Strict mode enabled

## ⚠️ Common Security Issues & Prevention

### Issue 1: Direct Node Access in Renderer
❌ **WRONG:**
```typescript
// In React component - DO NOT DO THIS
import { execSync } from 'child_process';
execSync('rm -rf /');  // Dangerous!
```

✅ **CORRECT:**
```typescript
// Use preload script instead
const electron = useElectron();
await electron?.invoke('dangerous-operation');
```

### Issue 2: Unvalidated IPC Channels
❌ **WRONG:**
```typescript
// Allows any channel
if (validChannels.includes(channel)) {  // ← Always true
  ipcRenderer.invoke(channel, data);
}
```

✅ **CORRECT:**
```typescript
const validChannels = ['safe-channel-1', 'safe-channel-2'];
if (validChannels.includes(channel)) {  // ← Explicitly checked
  ipcRenderer.invoke(channel, data);
}
```

### Issue 3: Exposing Sensitive Data
❌ **WRONG:**
```typescript
contextBridge.exposeInMainWorld('api', {
  databasePassword: 'secret123',  // ← Exposed to renderer!
  apiKey: 'xyz789',
});
```

✅ **CORRECT:**
```typescript
contextBridge.exposeInMainWorld('api', {
  // Only expose safe methods, keep secrets in main process
  getData: () => ipcRenderer.invoke('get-data'),
});
```

### Issue 4: Eval and Dynamic Code Execution
❌ **WRONG:**
```typescript
// Never do this
eval(userInput);
new Function(userInput)();
```

✅ **CORRECT:**
```typescript
// Validate and parse data, don't execute arbitrary code
const parsed = JSON.parse(userInput);
// Use parsed data safely
```

### Issue 5: Opening External URLs
❌ **WRONG:**
```typescript
const { shell } = require('electron');
shell.openExternal(userProvidedUrl);  // Dangerous!
```

✅ **CORRECT:**
```typescript
// Validate URL format first
const url = new URL(userProvidedUrl);
if (url.protocol === 'https:' && whitelist.includes(url.hostname)) {
  shell.openExternal(userProvidedUrl);
}
```

## 🔐 Security Best Practices for Custom IPC Channels

When adding new IPC channels, follow this checklist:

### 1. Whitelist Channels in Preload
```typescript
// electron/preload.ts
const validChannels = [
  'get-app-version',
  'your-new-channel',  // ← Add here
];
```

### 2. Validate Input in Main Process
```typescript
ipcMain.handle('your-new-channel', (event, data) => {
  // Validate data structure
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid data');
  }
  
  // Validate required fields
  if (!data.id || typeof data.id !== 'number') {
    throw new Error('Invalid ID');
  }
  
  // Process safely
  return processData(data);
});
```

### 3. Type the API in Renderer
```typescript
// src/types/electron.d.ts
export interface ElectronAPI {
  yourNewMethod: (data: YourDataType) => Promise<YourResultType>;
}
```

### 4. Use in React with Type Safety
```typescript
const electron = useElectron();
const result = await electron?.yourNewMethod({
  id: 123,
  name: 'data',
});
```

## 🛡️ Data Protection

### Storing Sensitive Data
- [ ] Never store passwords in plain text
- [ ] Use native keychain/credential storage
- [ ] Encrypt sensitive data at rest
- [ ] Use secure IPC for sensitive operations

### Logging
- [ ] Never log passwords, API keys, or tokens
- [ ] Sanitize error messages before logging
- [ ] Use environment variables for sensitive values
- [ ] Disable dev tools in production builds

### Network Requests
- [ ] Always use HTTPS for external requests
- [ ] Validate SSL certificates
- [ ] Never hardcode API keys in app
- [ ] Use secure storage for auth tokens

## 📋 Deployment Checklist

Before releasing to end users:

- [ ] All security items above are ✅
- [ ] No console errors in dev tools
- [ ] No deprecation warnings
- [ ] App works from `dist-electron/` folder
- [ ] All assets load correctly in built app
- [ ] Tested on target Windows versions
- [ ] Version number incremented in `package.json`
- [ ] Release notes prepared
- [ ] Backup/restore procedures documented
- [ ] User documentation is up-to-date

## 🚨 Red Flags to Avoid

Never in production:
- ❌ `nodeIntegration: true`
- ❌ `contextIsolation: false`
- ❌ `enableRemoteModule: true`
- ❌ `sandbox: false`
- ❌ No preload script
- ❌ Unvalidated IPC channels
- ❌ Dev tools enabled
- ❌ Code with `eval()` or `Function()`
- ❌ Direct file system access from renderer
- ❌ Exposed API keys or passwords

## 📚 Additional Resources

- [Electron Security Guide](https://www.electronjs.org/docs/tutorial/security)
- [OWASP Electron Security Guidelines](https://cheatsheetseries.owasp.org/cheatsheets/Electron.html)
- [Electron Best Practices](https://www.electronjs.org/docs/api)
- [CWE-94: Code Injection](https://cwe.mitre.org/data/definitions/94.html)

## ✅ Verification Commands

Run these commands to verify your setup:

```bash
# Check all dependencies are installed
npm list electron electron-builder typescript

# Verify TypeScript compiles without errors
npm run build:electron

# Check file permissions (Linux/macOS)
ls -la electron/main.js electron/preload.js

# Verify executable works
./dist-electron/clinic-desktop-*-portable.exe --version
```

## Questions?

If you're unsure about a security aspect:
1. Check Electron documentation
2. Review this checklist
3. Test in development before production
4. When in doubt, restrict permissions more
