import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import type { OrganizerPreset, CreatePresetData, UpdatePresetData } from '@/types/organizerProfile';

export const useOrganizerPresets = () => {
  const [presets, setPresets] = useState<OrganizerPreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPresets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/organizers/presets');
      setPresets(response.data.presets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch presets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPresets();
  }, [fetchPresets]);

  const createPreset = useCallback(
    async (data: CreatePresetData): Promise<OrganizerPreset> => {
      const response = await apiClient.post('/organizers/presets', data);
      await fetchPresets();
      return response.data.preset;
    },
    [fetchPresets]
  );

  const updatePreset = useCallback(
    async (id: string, data: UpdatePresetData): Promise<OrganizerPreset> => {
      const response = await apiClient.put(`/organizers/presets/${id}`, data);
      await fetchPresets();
      return response.data.preset;
    },
    [fetchPresets]
  );

  const deletePreset = useCallback(async (id: string): Promise<void> => {
    await apiClient.delete(`/organizers/presets/${id}`);
    setPresets(prev => prev.filter(p => p.id !== id));
  }, []);

  const setDefault = useCallback(
    async (id: string): Promise<void> => {
      await apiClient.put(`/organizers/presets/${id}`, { isDefault: true });
      await fetchPresets();
    },
    [fetchPresets]
  );

  const defaultPreset = presets.find(p => p.isDefault) ?? null;

  return {
    presets,
    defaultPreset,
    loading,
    error,
    createPreset,
    updatePreset,
    deletePreset,
    setDefault,
    refetch: fetchPresets,
  };
};
