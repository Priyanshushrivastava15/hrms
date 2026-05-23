import { Asset } from '../data/mockData';
import { getServiceUrl } from './config';

const BASE_URL = getServiceUrl(import.meta.env.VITE_ASSET_SERVICE_URL, 'http://localhost:5005/api');
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Service to interact with the Asset Management Microservice.
 */
export const assetService = {
  async getAssets(): Promise<Asset[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_assets');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/assets`);
    if (!res.ok) throw new Error('Failed to fetch assets');
    return res.json();
  },

  async saveAssets(assets: Asset[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_assets', JSON.stringify(assets));
    }
  },

  /**
   * Registers a new asset into the inventory
   */
  async addAsset(assetData: Omit<Asset, 'id'>): Promise<void> {
    if (USE_MOCK) {
      const assets = await this.getAssets();
      const newAsset: Asset = {
        ...assetData,
        id: `asset_${Date.now()}`,
      };
      await this.saveAssets([...assets, newAsset]);
      return;
    }
    const res = await fetch(`${BASE_URL}/assets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assetData),
    });
    if (!res.ok) throw new Error('Failed to add asset');
  },

  /**
   * Allocates an asset to an employee
   */
  async allocateAsset(assetId: string, employeeId: string): Promise<void> {
    if (USE_MOCK) {
      const assets = await this.getAssets();
      const updated = assets.map(a => a.id === assetId ? {
        ...a,
        status: 'Allocated' as const,
        employeeId,
        allocationDate: new Date().toISOString().split('T')[0]
      } : a);
      await this.saveAssets(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/assets/${assetId}/allocate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId }),
    });
    if (!res.ok) throw new Error('Failed to allocate asset');
  },

  /**
   * Recovers/deallocates an asset from an employee
   */
  async recoverAsset(assetId: string): Promise<void> {
    if (USE_MOCK) {
      const assets = await this.getAssets();
      const updated = assets.map(x => x.id === assetId ? {
        ...x,
        status: 'Available' as const,
        employeeId: null,
        allocationDate: null
      } : x);
      await this.saveAssets(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/assets/${assetId}/recover`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to recover asset');
  }
};
