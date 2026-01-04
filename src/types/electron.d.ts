/**
 * Electron IPC API exposed via preload script
 * Use this in React components to communicate with the main process
 */

export interface ElectronAPI {
  /**
   * Send message to main process (fire and forget)
   */
  send: (channel: string, data?: unknown) => void;

  /**
   * Listen for messages from main process
   */
  receive: (channel: string, callback: (...args: unknown[]) => void) => void;

  /**
   * Send message and wait for response from main process
   */
  invoke: (channel: string, data?: unknown) => Promise<unknown>;

  /**
   * Get the application version
   */
  getAppVersion: () => Promise<string>;

  /**
   * Get the application name
   */
  getAppName: () => Promise<string>;

  /**
   * Remove event listener
   */
  removeListener: (channel: string, callback: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
