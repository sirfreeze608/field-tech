import React, { useState } from 'react';
import { MapPin, Navigation, Layers, Search, Filter } from 'lucide-react';
import { FloorPlanViewer } from '../components/FloorPlanViewer';
import type { FloorPlan, Asset, Hotspot } from '../types';

export const Map: React.FC = () => {
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<FloorPlan | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Mock floor plans data
  const mockFloorPlans: FloorPlan[] = [
    {
      id: 'floor-1',
      siteId: 'site-1',
      name: 'Floor 1',
      floor: '1',
      imageUrl: 'https://via.placeholder.com/800x600/3b82f6/ffffff?text=Floor+1+Plan',
      bounds: {
        southWest: [40.7128, -74.0060],
        northEast: [40.7138, -74.0050]
      },
      assets: [
        {
          id: 'asset-1',
          name: 'Workstation-001',
          type: 'workstation',
          location: { x: -74.0055, y: 40.7133, floorPlanId: 'floor-1' },
          status: 'active',
          serialNumber: 'WS001-ABC123',
          ipAddress: '192.168.1.101',
          manufacturer: 'Dell',
          model: 'OptiPlex 7090'
        },
        {
          id: 'asset-2',
          name: 'Printer-HQ',
          type: 'printer',
          location: { x: -74.0058, y: 40.7132, floorPlanId: 'floor-1' },
          status: 'active',
          manufacturer: 'HP',
          model: 'LaserJet Pro'
        }
      ],
      hotspots: [
        {
          id: 'hotspot-1',
          floorPlanId: 'floor-1',
          name: 'Cubicle A-101',
          location: { x: -74.0055, y: 40.7133 },
          type: 'cubicle',
          searchable: true
        },
        {
          id: 'hotspot-2',
          floorPlanId: 'floor-1',
          name: 'Conference Room',
          location: { x: -74.0052, y: 40.7135 },
          type: 'meeting_room',
          searchable: true
        }
      ]
    },
    {
      id: 'floor-2',
      siteId: 'site-1',
      name: 'Floor 2',
      floor: '2',
      imageUrl: 'https://via.placeholder.com/800x600/10b981/ffffff?text=Floor+2+Plan',
      bounds: {
        southWest: [40.7128, -74.0060],
        northEast: [40.7138, -74.0050]
      },
      assets: [
        {
          id: 'asset-3',
          name: 'Server-Rack-01',
          type: 'server',
          location: { x: -74.0056, y: 40.7134, floorPlanId: 'floor-2' },
          status: 'active',
          serialNumber: 'SRV001-XYZ789',
          manufacturer: 'Dell',
          model: 'PowerEdge R740'
        }
      ],
      hotspots: [
        {
          id: 'hotspot-3',
          floorPlanId: 'floor-2',
          name: 'Server Room',
          location: { x: -74.0056, y: 40.7134 },
          type: 'server_room',
          searchable: true
        }
      ]
    },
    {
      id: 'floor-3',
      siteId: 'site-1',
      name: 'Floor 3',
      floor: '3',
      imageUrl: 'https://via.placeholder.com/800x600/f59e0b/ffffff?text=Floor+3+Plan',
      bounds: {
        southWest: [40.7128, -74.0060],
        northEast: [40.7138, -74.0050]
      },
      assets: [
        {
          id: 'asset-4',
          name: 'Network-Switch-01',
          type: 'switch',
          location: { x: -74.0057, y: 40.7133, floorPlanId: 'floor-3' },
          status: 'active',
          manufacturer: 'Cisco',
          model: 'Catalyst 9300'
        }
      ],
      hotspots: [
        {
          id: 'hotspot-4',
          floorPlanId: 'floor-3',
          name: 'Network Closet',
          location: { x: -74.0057, y: 40.7133 },
          type: 'server_room',
          searchable: true
        }
      ]
    }
  ];

  const handleAssetClick = (asset: Asset) => {
    console.log('Asset clicked:', asset);
    // Could open asset details modal or navigate to asset page
  };

  const handleHotspotClick = (hotspot: Hotspot) => {
    console.log('Hotspot clicked:', hotspot);
    // Could show hotspot details or navigate to location
  };

  if (selectedFloorPlan) {
    return (
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSelectedFloorPlan(null)}
                className="p-2 hover:bg-gray-100 rounded-lg touch-target"
              >
                ← Back
              </button>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{selectedFloorPlan.name}</h1>
                <p className="text-sm text-gray-500">{selectedFloorPlan.siteId}</p>
              </div>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 hover:bg-gray-100 rounded-lg touch-target"
            >
              <Filter size={16} />
            </button>
          </div>
        </div>

        {/* Floor Plan Viewer */}
        <div className="flex-1">
          <FloorPlanViewer
            floorPlan={selectedFloorPlan}
            onAssetClick={handleAssetClick}
            onHotspotClick={handleHotspotClick}
            showUserLocation={true}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Site Maps</h1>
      
      {/* Search Bar */}
      <div className="relative mb-4">
        <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search floor plans, assets, or locations..."
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {/* Floor Plans List */}
      <div className="space-y-3">
        {mockFloorPlans.map((floorPlan) => (
          <div
            key={floorPlan.id}
            onClick={() => setSelectedFloorPlan(floorPlan)}
            className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-primary-100 p-2 rounded-lg">
                  <Layers size={20} className="text-primary-600" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900">{floorPlan.name}</div>
                  <div className="text-sm text-gray-500">
                    {floorPlan.assets.length} assets • {floorPlan.hotspots.length} locations
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin size={16} className="text-gray-400" />
                <Navigation size={16} className="text-blue-600" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Location Services Card */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center space-x-2 mb-2">
          <Navigation size={20} className="text-blue-600" />
          <h3 className="font-semibold text-blue-900">Interactive Navigation</h3>
        </div>
        <p className="text-sm text-blue-700 mb-3">
          Get turn-by-turn directions to assets and locations. Enable location services for the best experience.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium touch-target">
            Enable Location
          </button>
          <button className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium touch-target">
            View All Sites
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="bg-white rounded-lg p-3 border border-gray-100">
          <div className="text-2xl font-bold text-gray-900">{mockFloorPlans.length}</div>
          <div className="text-sm text-gray-500">Floor Plans</div>
        </div>
        <div className="bg-white rounded-lg p-3 border border-gray-100">
          <div className="text-2xl font-bold text-gray-900">
            {mockFloorPlans.reduce((sum, fp) => sum + fp.assets.length, 0)}
          </div>
          <div className="text-sm text-gray-500">Total Assets</div>
        </div>
      </div>
    </div>
  );
};
