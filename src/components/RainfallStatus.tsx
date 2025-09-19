import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Cloud, CloudRain, Wifi, WifiOff, RefreshCw, Database } from 'lucide-react';
import { getCacheInfo, clearRainfallCache } from '@/utils/imdService';

interface RainfallStatusProps {
  isOnline?: boolean;
}

const RainfallStatus: React.FC<RainfallStatusProps> = ({ isOnline = true }) => {
  const [cacheInfo, setCacheInfo] = useState({ size: 0, lastUpdate: null, isValid: false });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadCacheInfo = () => {
    const info = getCacheInfo();
    setCacheInfo(info);
  };

  const handleClearCache = () => {
    clearRainfallCache();
    loadCacheInfo();
  };

  const handleRefreshCache = async () => {
    setIsRefreshing(true);
    try {
      // Clear cache and trigger a refresh
      clearRainfallCache();
      // In a real app, you might trigger a fresh data fetch here
      await new Promise(resolve => setTimeout(resolve, 1000));
      loadCacheInfo();
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadCacheInfo();
    // Refresh cache info every minute
    const interval = setInterval(loadCacheInfo, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardHeader>
        <CardTitle className="text-lg text-primary flex items-center gap-2">
          <CloudRain className="h-5 w-5" />
          Rainfall Data Status
        </CardTitle>
        <CardDescription>
          IMD API integration and cache information
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isOnline ? (
              <>
                <Wifi className="h-4 w-4 text-success" />
                <span className="text-sm">Online</span>
                <Badge variant="secondary" className="text-xs">
                  IMD API Available
                </Badge>
              </>
            ) : (
              <>
                <WifiOff className="h-4 w-4 text-destructive" />
                <span className="text-sm">Offline</span>
                <Badge variant="destructive" className="text-xs">
                  Using Cache
                </Badge>
              </>
            )}
          </div>
        </div>

        {/* Cache Information */}
        <div className="bg-card/50 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Database className="h-4 w-4 text-primary" />
            Cache Status
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Cached Districts:</span>
              <div className="font-medium">{cacheInfo.size}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Cache Valid:</span>
              <div className="font-medium">
                {cacheInfo.isValid ? (
                  <Badge variant="secondary" className="text-xs">Valid</Badge>
                ) : (
                  <Badge variant="outline" className="text-xs">Expired</Badge>
                )}
              </div>
            </div>
          </div>
          
          {cacheInfo.lastUpdate && (
            <div className="text-xs text-muted-foreground">
              Last updated: {new Date(cacheInfo.lastUpdate).toLocaleString()}
            </div>
          )}
        </div>

        {/* Cache Controls */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefreshCache}
            disabled={isRefreshing}
            className="flex-1"
          >
            {isRefreshing ? (
              <RefreshCw className="h-3 w-3 animate-spin mr-2" />
            ) : (
              <RefreshCw className="h-3 w-3 mr-2" />
            )}
            Refresh
          </Button>
          
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleClearCache}
            className="flex-1"
          >
            <Database className="h-3 w-3 mr-2" />
            Clear Cache
          </Button>
        </div>

        {/* Data Sources */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="font-medium">Data Sources:</div>
          <div>• Primary: IMD (India Meteorological Department)</div>
          <div>• Fallback: Weather API estimation</div>
          <div>• Offline: Cached district data</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RainfallStatus;