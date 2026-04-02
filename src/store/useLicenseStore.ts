import { CreateLicenseInput, License } from '@/types/license';
import axios from 'axios';
import { create } from 'zustand';

interface LicenseState {
    license: any
    licenses: License[];
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchLicenses: () => Promise<void>;
    fetchLicenseByID: (id: string | undefined) => Promise<void>;
    createLicense: (data: CreateLicenseInput) => Promise<License | null>;
    clearError: () => void;
}

export const useLicenseStore = create<LicenseState>((set, get) => ({
    license: {},
    licenses: [],
    isLoading: false,
    error: null,

    clearError: () => set({ error: null }),

    fetchLicenses: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await axios.get('/api/licenses');
            set({ licenses: response.data, isLoading: false });
        } catch (err: any) {
            set({
                error: err.response?.data?.error || 'Failed to fetch licenses',
                isLoading: false
            });
        }
    },


    fetchLicenseByID: async (id: string| undefined) => {
        try {
            const res = await axios(`/api/licenses/by-id?id=${id}`);
            set({ license: res.data })
        } catch (error) {
            console.error("Failed to fetch:", error);
        }
    },
    createLicense: async (data: CreateLicenseInput) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axios.post('/api/licenses', data);
            const newLicense = response.data;

            // Update local state immediately
            set((state) => ({
                licenses: [newLicense, ...state.licenses],
                isLoading: false,
            }));

            return newLicense;
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || 'Failed to create license';
            set({ error: errorMessage, isLoading: false });
            return null;
        }
    },
}));