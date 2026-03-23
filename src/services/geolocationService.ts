import { useState, useEffect, useCallback } from 'react';
import type { Geolocation } from '../types';

export interface LocationUpdate {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: Date;
  heading?: number;
  speed?: number;
}

export class GeolocationService {
  private watchId: number | null = null;
  private lastLocation: Geolocation | null = null;
  private listeners: Array<(location: Geolocation) => void> = [];
  private errorListeners: Array<(error: GeolocationPositionError) => void> = [];

  // Check if geolocation is supported
  isSupported(): boolean {
    return 'geolocation' in navigator;
  }

  // Get current position once
  async getCurrentPosition(options?: PositionOptions): Promise<Geolocation> {
    if (!this.isSupported()) {
      throw new Error('Geolocation is not supported by this browser');
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: Geolocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date(position.timestamp),
          };
          this.lastLocation = location;
          resolve(location);
        },
        (error) => {
          reject(this.formatError(error));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000, // 1 minute
          ...options,
        }
      );
    });
  }

  // Start watching position changes
  startWatching(
    options?: PositionOptions,
    onLocation?: (location: Geolocation) => void,
    onError?: (error: GeolocationPositionError) => void
  ): void {
    if (!this.isSupported()) {
      throw new Error('Geolocation is not supported by this browser');
    }

    if (this.watchId !== null) {
      this.stopWatching();
    }

    if (onLocation) {
      this.listeners.push(onLocation);
    }

    if (onError) {
      this.errorListeners.push(onError);
    }

    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location: Geolocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date(position.timestamp),
        };
        this.lastLocation = location;
        
        // Notify all listeners
        this.listeners.forEach(listener => listener(location));
      },
      (error) => {
        const formattedError = this.formatError(error);
        this.errorListeners.forEach(listener => listener(formattedError));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000, // 30 seconds
        ...options,
      }
    );
  }

  // Stop watching position changes
  stopWatching(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.listeners = [];
    this.errorListeners = [];
  }

  // Get last known location
  getLastLocation(): Geolocation | null {
    return this.lastLocation;
  }

  // Add location listener
  addLocationListener(listener: (location: Geolocation) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Add error listener
  addErrorListener(listener: (error: GeolocationPositionError) => void): () => void {
    this.errorListeners.push(listener);
    return () => {
      const index = this.errorListeners.indexOf(listener);
      if (index > -1) {
        this.errorListeners.splice(index, 1);
      }
    };
  }

  // Calculate distance between two points (Haversine formula)
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000; // Return distance in meters
  }

  // Calculate bearing between two points
  calculateBearing(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const dLon = this.toRadians(lon2 - lon1);
    const y = Math.sin(dLon) * Math.cos(this.toRadians(lat2));
    const x =
      Math.cos(this.toRadians(lat1)) * Math.sin(this.toRadians(lat2)) -
      Math.sin(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * Math.cos(dLon);
    const bearing = Math.atan2(y, x);
    return (this.toDegrees(bearing) + 360) % 360;
  }

  // Check if location is within a radius
  isWithinRadius(
    centerLat: number,
    centerLon: number,
    pointLat: number,
    pointLon: number,
    radiusMeters: number
  ): boolean {
    const distance = this.calculateDistance(centerLat, centerLon, pointLat, pointLon);
    return distance <= radiusMeters;
  }

  // Request permission for high accuracy location
  async requestHighAccuracyPermission(): Promise<PermissionState> {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({
          name: 'geolocation' as PermissionName,
        });
        return result.state;
      } catch (error) {
        console.warn('Permission query failed:', error);
      }
    }
    return 'prompt';
  }

  private formatError(error: GeolocationPositionError): GeolocationPositionError {
    let message = 'Unknown geolocation error';
    
    switch (error.code) {
      case error.PERMISSION_DENIED:
        message = 'Location access denied by user';
        break;
      case error.POSITION_UNAVAILABLE:
        message = 'Location information unavailable';
        break;
      case error.TIMEOUT:
        message = 'Location request timed out';
        break;
    }

    return {
      ...error,
      message,
    };
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private toDegrees(radians: number): number {
    return radians * (180 / Math.PI);
  }
}

// Create singleton instance
export const geolocationService = new GeolocationService();

// React hook for geolocation
export const useGeolocation = (options?: PositionOptions) => {
  const [location, setLocation] = useState<Geolocation | null>(null);
  const [error, setError] = useState<GeolocationPositionError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!geolocationService.isSupported()) {
      setError({
        code: 0,
        message: 'Geolocation is not supported by this browser',
        PERMISSION_DENIED: 1,
        POSITION_UNAVAILABLE: 2,
        TIMEOUT: 3,
      });
      return;
    }

    setIsLoading(true);

    // Get initial position
    geolocationService
      .getCurrentPosition(options)
      .then((initialLocation) => {
        setLocation(initialLocation);
        setError(null);
      })
      .catch((err) => {
        setError(err);
      })
      .finally(() => {
        setIsLoading(false);
      });

    // Set up location listener
    const unsubscribeLocation = geolocationService.addLocationListener((newLocation) => {
      setLocation(newLocation);
      setError(null);
    });

    const unsubscribeError = geolocationService.addErrorListener((err) => {
      setError(err);
    });

    // Start watching
    geolocationService.startWatching(options);

    return () => {
      unsubscribeLocation();
      unsubscribeError();
      geolocationService.stopWatching();
    };
  }, [options]);

  const getCurrentPosition = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentLocation = await geolocationService.getCurrentPosition(options);
      setLocation(currentLocation);
      setError(null);
      return currentLocation;
    } catch (err) {
      setError(err as GeolocationPositionError);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [options]);

  return {
    location,
    error,
    isLoading,
    getCurrentPosition,
    isSupported: geolocationService.isSupported(),
  };
};
