import React, { createContext, useContext, useState, useEffect } from 'react';
import { Asset } from '../data/mockData';
import { assetService } from '../services/assetService';
import { useSession } from './SessionContext';
import { auditService } from '../services/auditService';

interface AssetContextType {
  assets: Asset[];
  allocateAsset: (assetId: string, employeeId: string) => Promise<void>;
  recoverAsset: (assetId: string) => Promise<void>;
  addAsset: (assetData: Omit<Asset, 'id'>) => Promise<void>;
}

const AssetContext = createContext<AssetContextType | undefined>(undefined);

export const AssetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const { currentUser, currentRole, selectedCompany, isAuthenticated } = useSession();

  useEffect(() => {
    if (!isAuthenticated) {
      setAssets([]);
      return;
    }
    const fetchAssets = async () => {
      let list = await assetService.getAssets();
      const useMock = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
      if (list.length === 0 && useMock) {
        const { initialAssets } = await import('../data/mockData');
        localStorage.setItem('hrms_assets', JSON.stringify(initialAssets));
        list = initialAssets;
      }
      setAssets(list);
    };
    fetchAssets();
  }, [isAuthenticated]);

  const addAuditLogHelper = async (module: string, action: string) => {
    const userDisplay = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'System Simulator';
    await auditService.addAuditLog(module, action, userDisplay, currentRole, selectedCompany.id);
    window.dispatchEvent(new Event('hrms_audit_log_added'));
  };

  const addAsset = async (assetData: Omit<Asset, 'id'>) => {
    await assetService.addAsset(assetData);
    const list = await assetService.getAssets();
    setAssets(list);
    await addAuditLogHelper('Asset Management', `Registered new asset: ${assetData.name} (S/N: ${assetData.serialNumber})`);
  };

  const allocateAsset = async (assetId: string, employeeId: string) => {
    await assetService.allocateAsset(assetId, employeeId);
    const list = await assetService.getAssets();
    setAssets(list);

    const saved = localStorage.getItem('hrms_employees');
    const { mockEmployees } = await import('../data/mockData');
    const employees = saved ? JSON.parse(saved) : mockEmployees;
    const emp = employees.find((e: any) => e.id === employeeId);
    const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee';

    await addAuditLogHelper('Asset Management', `Allocated asset (ID: ${assetId}) to ${empName}`);
  };

  const recoverAsset = async (assetId: string) => {
    const asset = assets.find(x => x.id === assetId);
    await assetService.recoverAsset(assetId);
    const list = await assetService.getAssets();
    setAssets(list);

    const employeeId = asset?.employeeId;
    let empName = 'Employee';
    if (employeeId) {
      const saved = localStorage.getItem('hrms_employees');
      const { mockEmployees } = await import('../data/mockData');
      const employees = saved ? JSON.parse(saved) : mockEmployees;
      const emp = employees.find((e: any) => e.id === employeeId);
      if (emp) empName = `${emp.firstName} ${emp.lastName}`;
    }

    await addAuditLogHelper('Asset Management', `Recovered asset (ID: ${assetId}) from ${empName}`);
  };

  return (
    <AssetContext.Provider value={{ assets, allocateAsset, recoverAsset, addAsset }}>
      {children}
    </AssetContext.Provider>
  );
};

export const useAssets = () => {
  const context = useContext(AssetContext);
  if (!context) throw new Error('useAssets must be used within AssetProvider');
  return context;
};
