import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

/**
 * Secure Preload Script
 * Exposes a limited API to the renderer process
 */

interface ElectronAPI {
  send: (channel: string, data?: unknown) => void;
  receive: (channel: string, callback: (...args: unknown[]) => void) => void;
  invoke: (channel: string, data?: unknown) => Promise<unknown>;
  getAppVersion: () => Promise<string>;
  getAppName: () => Promise<string>;
  removeListener: (channel: string, callback: (...args: unknown[]) => void) => void;
}

const electronAPI: ElectronAPI = {
  send: (channel: string, data?: unknown): void => {
    const validChannels = ['to-main'];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },

  receive: (channel: string, callback: (...args: unknown[]) => void): void => {
    const validChannels = ['from-main'];
    if (validChannels.includes(channel)) {
      const listener = (_event: IpcRendererEvent, ...args: unknown[]): void => {
        callback(...args);
      };
      ipcRenderer.on(channel, listener);
    }
  },

  invoke: (channel: string, data?: unknown): Promise<unknown> => {
    const validChannels = ['get-app-version', 'get-app-name'];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
    return Promise.reject(new Error(`Invalid channel: ${channel}`));
  },

  getAppVersion: (): Promise<string> => {
    return ipcRenderer.invoke('get-app-version');
  },

  getAppName: (): Promise<string> => {
    return ipcRenderer.invoke('get-app-name');
  },

  removeListener: (channel: string, callback: (...args: unknown[]) => void): void => {
    const validChannels = ['from-main'];
    if (validChannels.includes(channel)) {
      ipcRenderer.removeListener(channel, callback as any);
    }
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Expose the API types to TypeScript in renderer
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
