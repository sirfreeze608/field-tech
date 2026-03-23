import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ImageOverlay } from 'react-leaflet';
import { Icon, LatLngBounds } from 'leaflet';
import { Search, Navigation, Layers, Maximize2, Crosshair } from 'lucide-react';
import type { FloorPlan, Asset, Hotspot, Geolocation } from '../types';
import { useGeolocation } from '../services/geolocationService';

// Fix for default markers in react-leaflet
delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface FloorPlanViewerProps {
  floorPlan: FloorPlan;
  onAssetClick?: (asset: Asset) => void;
  onHotspotClick?: (hotspot: Hotspot) => void;
  showUserLocation?: boolean;
  className?: string;
}

const MapController: React.FC<{
  floorPlan: FloorPlan;
  userLocation?: Geolocation;
  onLocationFound?: (lat: number, lng: number) => void;
}> = ({ floorPlan, userLocation, onLocationFound }) => {
  const map = useMap();

  useEffect(() => {
    if (floorPlan.imageUrl) {
      // Set bounds to fit the floor plan image
      const bounds = new LatLngBounds(
        [floorPlan.bounds?.southWest || [0, 0], 
         floorPlan.bounds?.northEast || [1, 1]]
      );
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [floorPlan, map]);

  useEffect(() => {
    if (userLocation && onLocationFound) {
      onLocationFound(userLocation.latitude, userLocation.longitude);
    }
  }, [userLocation, onLocationFound]);

  return null;
};

export const FloorPlanViewer: React.FC<FloorPlanViewerProps> = ({
  floorPlan,
  onAssetClick,
  onHotspotClick,
  showUserLocation = true,
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([0, 0]);
  const [showLayers, setShowLayers] = useState(false);
  const mapRef = useRef<any>(null);

  const { location: userLocation, getCurrentPosition } = useGeolocation();

  // Search functionality
  const searchAssetsAndHotspots = (query: string) => {
    if (!query.trim()) return;

    const lowerQuery = query.toLowerCase();
    
    // Search assets
    const foundAsset = floorPlan.assets.find(asset =>
      asset.name.toLowerCase().includes(lowerQuery) ||
      asset.type.toLowerCase().includes(lowerQuery) ||
      asset.serialNumber?.toLowerCase().includes(lowerQuery)
    );

    if (foundAsset) {
      setSelectedAsset(foundAsset);
      // Center map on asset
      setMapCenter([foundAsset.location.y, foundAsset.location.x]);
      return;
    }

    // Search hotspots
    const foundHotspot = floorPlan.hotspots.find(hotspot =>
      hotspot.name.toLowerCase().includes(lowerQuery) ||
      hotspot.type.toLowerCase().includes(lowerQuery)
    );

    if (foundHotspot) {
      setSelectedHotspot(foundHotspot);
      // Center map on hotspot
      setMapCenter([foundHotspot.location.y, foundHotspot.location.x]);
    }
  };

  // Get asset icon based on type
  const getAssetIcon = (assetType: string) => {
    const iconColors: Record<string, string> = {
      workstation: '#3b82f6',
      server: '#ef4444',
      switch: '#10b981',
      router: '#f59e0b',
      printer: '#8b5cf6',
      camera: '#ec4899',
      access_point: '#06b6d4',
    };

    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="8" fill="${iconColors[assetType] || '#6b7280'}" stroke="white" stroke-width="2"/>
          <text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">
            ${assetType.substring(0, 2).toUpperCase()}
          </text>
        </svg>
      `)}`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12],
    });
  };

  // Get hotspot icon
  const getHotspotIcon = (hotspotType: string) => {
    const iconColors: Record<string, string> = {
      cubicle: '#3b82f6',
      office: '#10b981',
      meeting_room: '#f59e0b',
      server_room: '#ef4444',
      break_room: '#8b5cf6',
      entrance: '#06b6d4',
    };

    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="2" width="16" height="16" rx="2" fill="${iconColors[hotspotType] || '#6b7280'}" stroke="white" stroke-width="2"/>
        </svg>
      `)}`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -10],
    });
  };

  // Center on user location
  const centerOnUser = async () => {
    try {
      const location = await getCurrentPosition();
      setMapCenter([location.latitude, location.longitude]);
    } catch (error) {
      console.error('Failed to get user location:', error);
    }
  };

  return (
    <div className={`relative h-full ${className}`}>
      {/* Search Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 bg-white rounded-lg shadow-lg p-3">
        <div className="flex items-center space-x-2">
          <Search size={20} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search assets, cubicles, or locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                searchAssetsAndHotspots(searchQuery);
              }
            }}
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            onClick={() => searchAssetsAndHotspots(searchQuery)}
            className="px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Search
          </button>
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-20 right-4 z-10 bg-white rounded-lg shadow-lg p-2 space-y-2">
        {showUserLocation && (
          <button
            onClick={centerOnUser}
            className="p-2 hover:bg-gray-100 rounded touch-target"
            title="Center on my location"
          >
            <Crosshair size={16} className="text-gray-600" />
          </button>
        )}
        <button
          onClick={() => setShowLayers(!showLayers)}
          className="p-2 hover:bg-gray-100 rounded touch-target"
          title="Toggle layers"
        >
          <Layers size={16} className="text-gray-600" />
        </button>
        <button
          onClick={() => mapRef.current?.invalidateSize()}
          className="p-2 hover:bg-gray-100 rounded touch-target"
          title="Maximize map"
        >
          <Maximize2 size={16} className="text-gray-600" />
        </button>
      </div>

      {/* Layers Panel */}
      {showLayers && (
        <div className="absolute top-20 left-4 z-10 bg-white rounded-lg shadow-lg p-4 w-64">
          <h3 className="font-semibold text-gray-900 mb-3">Layers</h3>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Assets</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Hotspots</span>
            </label>
            {showUserLocation && (
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">My Location</span>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Map Container */}
      <MapContainer
        ref={mapRef}
        center={mapCenter}
        zoom={18}
        className="h-full w-full"
        style={{ height: '100%', width: '100%' }}
      >
        {/* Floor Plan Image Overlay */}
        {floorPlan.imageUrl && (
          <ImageOverlay
            url={floorPlan.imageUrl}
            bounds={new LatLngBounds(
              floorPlan.bounds?.southWest || [0, 0],
              floorPlan.bounds?.northEast || [1, 1]
            )}
            opacity={0.8}
          />
        )}

        {/* Map Controller */}
        <MapController
          floorPlan={floorPlan}
          userLocation={userLocation || undefined}
          onLocationFound={(lat, lng) => setMapCenter([lat, lng])}
        />

        {/* Asset Markers */}
        {floorPlan.assets.map((asset) => (
          <Marker
            key={asset.id}
            position={[asset.location.y, asset.location.x]}
            icon={getAssetIcon(asset.type)}
            eventHandlers={{
              click: () => {
                setSelectedAsset(asset);
                onAssetClick?.(asset);
              },
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-gray-900">{asset.name}</h3>
                <p className="text-sm text-gray-600">Type: {asset.type}</p>
                <p className="text-sm text-gray-600">Status: {asset.status}</p>
                {asset.serialNumber && (
                  <p className="text-sm text-gray-600">S/N: {asset.serialNumber}</p>
                )}
                {asset.ipAddress && (
                  <p className="text-sm text-gray-600">IP: {asset.ipAddress}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Hotspot Markers */}
        {floorPlan.hotspots.map((hotspot) => (
          <Marker
            key={hotspot.id}
            position={[hotspot.location.y, hotspot.location.x]}
            icon={getHotspotIcon(hotspot.type)}
            eventHandlers={{
              click: () => {
                setSelectedHotspot(hotspot);
                onHotspotClick?.(hotspot);
              },
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-gray-900">{hotspot.name}</h3>
                <p className="text-sm text-gray-600">Type: {hotspot.type}</p>
                {hotspot.searchable && (
                  <p className="text-sm text-green-600">Searchable location</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* User Location Marker */}
        {showUserLocation && userLocation && (
          <Marker
            position={[userLocation.latitude, userLocation.longitude]}
            icon={new Icon({
              iconUrl: `data:image/svg+xml;base64,${btoa(`
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="8" fill="#3b82f6" stroke="white" stroke-width="3"/>
                  <circle cx="12" cy="12" r="3" fill="white"/>
                </svg>
              `)}`,
              iconSize: [24, 24],
              iconAnchor: [12, 12],
              popupAnchor: [0, -12],
            })}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-gray-900">Your Location</h3>
                <p className="text-sm text-gray-600">
                  Accuracy: ±{userLocation.accuracy.toFixed(0)}m
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};
