import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

interface SavedLocationsState {
  locations: SavedLocation[];
  currentLocationId: string | null;
  addLocation: (location: Omit<SavedLocation, 'id'>) => void;
  removeLocation: (id: string) => void;
  updateLocation: (id: string, location: Partial<SavedLocation>) => void;
  setCurrentLocation: (id: string | null) => void;
}

export const useSavedLocationsStore = create<SavedLocationsState>()(
  persist(
    (set) => ({
      locations: [],
      currentLocationId: null,
      
      addLocation: (location) =>
        set((state) => ({
          locations: [
            ...state.locations,
            { ...location, id: Date.now().toString() },
          ],
        })),
      
      removeLocation: (id) =>
        set((state) => ({
          locations: state.locations.filter((loc) => loc.id !== id),
          currentLocationId: state.currentLocationId === id ? null : state.currentLocationId,
        })),
      
      updateLocation: (id, updates) =>
        set((state) => ({
          locations: state.locations.map((loc) =>
            loc.id === id ? { ...loc, ...updates } : loc
          ),
        })),
      
      setCurrentLocation: (id) => set({ currentLocationId: id }),
    }),
    {
      name: 'saved-locations-storage',
    }
  )
);
