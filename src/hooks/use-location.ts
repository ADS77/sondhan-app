import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

export type LocationData = {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  district?: string;
};

export type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'error';

type UseLocationResult = {
  location: LocationData | null;
  status: LocationStatus;
  error: string | null;
  requestLocation: () => Promise<void>;
  isLoading: boolean;
};

/**
 * Hook for managing device location with permission handling.
 *
 * @param autoRequest - Whether to automatically request location on mount
 * @returns Location state and request function
 */
export function useLocation(autoRequest = false): UseLocationResult {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(async () => {
    try {
      setStatus('requesting');
      setError(null);

      // Check/request foreground permissions
      const { status: permStatus } = await Location.requestForegroundPermissionsAsync();

      if (permStatus !== 'granted') {
        setStatus('denied');
        setError('Location permission was denied. Please enable it in settings.');
        return;
      }

      setStatus('granted');

      // Get current position
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = position.coords;

      // Try to get address from coordinates (reverse geocoding)
      let address: string | undefined;
      let city: string | undefined;
      let district: string | undefined;

      try {
        const [geocode] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (geocode) {
          address = [geocode.street, geocode.streetNumber].filter(Boolean).join(' ') || undefined;
          city = geocode.city || geocode.subregion || undefined;
          district = geocode.district || geocode.region || undefined;
        }
      } catch {
        // Reverse geocoding failed, continue with coordinates only
      }

      setLocation({
        latitude,
        longitude,
        address,
        city,
        district,
      });
    } catch (err) {
      setStatus('error');
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to get location. Please try again.'
      );
    }
  }, []);

  useEffect(() => {
    if (!autoRequest) return;

    // Schedule the location request for the next tick to avoid
    // calling setState during render (ESLint react-hooks/set-state-in-effect)
    const timeoutId = setTimeout(() => {
      void requestLocation();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [autoRequest, requestLocation]);

  return {
    location,
    status,
    error,
    requestLocation,
    isLoading: status === 'requesting',
  };
}

/**
 * Format location for display.
 *
 * @param location - Location data
 * @returns Formatted location string
 */
export function formatLocationDisplay(location: LocationData | null): string {
  if (!location) return 'Location not available';

  if (location.city && location.district) {
    return `${location.city}, ${location.district}`;
  }

  if (location.city) {
    return location.city;
  }

  if (location.address) {
    return location.address;
  }

  return `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
}
