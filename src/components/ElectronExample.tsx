import { useAppMetadata, isElectronApp } from '@/hooks/useElectron';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Example component demonstrating Electron API usage
 * This component shows how to detect if running in Electron
 * and how to access app metadata
 */
export function ElectronExample() {
  const { appVersion, appName, loading, isElectron } = useAppMetadata();

  // Hide this component if not running in Electron
  if (!isElectron && !isElectronApp()) {
    return null;
  }

  return (
    <Card className="app-info-card">
      <CardHeader>
        <CardTitle className="app-info-title">Desktop Application</CardTitle>
        <CardDescription className="app-info-description">
          Running on Electron
        </CardDescription>
      </CardHeader>
      <CardContent className="app-info-content">
        {loading ? (
          <div className="app-info-loading">Loading app information...</div>
        ) : (
          <div className="app-info-details">
            <div className="app-info-item">
              <span className="app-info-label">App Name:</span>
              <span className="app-info-value">{appName || 'Unknown'}</span>
            </div>
            <div className="app-info-item">
              <span className="app-info-label">Version:</span>
              <span className="app-info-value">{appVersion || 'Unknown'}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ElectronExample;
