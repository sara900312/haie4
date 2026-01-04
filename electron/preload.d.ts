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
declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}
export {};
//# sourceMappingURL=preload.d.ts.map