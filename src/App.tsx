/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Role, User, Warehouse, Shipment, CourierIntegration, ActivityLog } from './types';
import { getStore, runAutomaticTransitions } from './utils/store';
import { RoleSwitcher } from './components/RoleSwitcher';
import { AdminDashboard } from './components/AdminDashboard';
import { WarehouseDashboard } from './components/WarehouseDashboard';
import { CustomerDashboard } from './components/CustomerDashboard';
import { PublicTracking } from './components/PublicTracking';
import { 
  Package, MapPin, Layers, Key, Shield, Search, Info, HelpCircle, 
  Settings, UserCheck, Lock, CheckCircle2, CloudLightning, Globe 
} from 'lucide-react';

export default function App() {
  const [storeData, setStoreData] = useState(() => getStore());
  const [currentRole, setCurrentRole] = useState<Role>('Admin');
  const [currentUserId, setCurrentUserId] = useState('usr-006'); // Devon Admin is default
  const [currentView, setCurrentView] = useState<'workspace' | 'public_tracker'>('workspace');

  // Sync state from localStorage when database updates
  const reloadStoreData = () => {
    setStoreData(getStore());
  };

  // Run periodic automated status progression
  useEffect(() => {
    // Initial run
    const initiallyChanged = runAutomaticTransitions();
    if (initiallyChanged) {
      reloadStoreData();
    }

    // Checking every 2.5 seconds
    const timer = setInterval(() => {
      const changed = runAutomaticTransitions();
      if (changed) {
        reloadStoreData();
      }
    }, 2500);

    return () => clearInterval(timer);
  }, []);

  const currentUserObj = storeData.users.find(u => u.id === currentUserId) || storeData.users[0];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 font-sans focus-outline">
      
      {/* 1. SANDBOX FLOATING MANAGER CONTROLLER */}
      {/* Allows developer/evaluator to test different user roles effortlessly */}
      <RoleSwitcher
        currentRole={currentRole}
        currentUserId={currentUserId}
        users={storeData.users}
        onRoleChange={(role) => setCurrentRole(role)}
        onUserChange={(userId) => setCurrentUserId(userId)}
      />

      {/* 2. MAIN WHITE-LABEL PLATFORM NAVIGATION HEADER */}
      <header className="bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <div className="w-3.5 h-3.5 bg-white rounded-xs"></div>
            </div>
            <div>
              <p className="font-bold font-display text-slate-900 tracking-tight text-base leading-none">LOGISOS <span className="text-blue-600">HQ</span></p>
              <p className="text-[9px] text-slate-400 font-mono tracking-wider uppercase mt-1">Fulfillment OS • White Label</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setCurrentView('workspace')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                currentView === 'workspace'
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-200/40'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Role Workspace
            </button>
            <button
              onClick={() => setCurrentView('public_tracker')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                currentView === 'public_tracker'
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-200/40'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Public Tracking Terminal
            </button>
          </nav>
        </div>
      </header>

      {/* 3. DYNAMIC CONTENT PORTAL */}
      <main className="flex-1">
        {currentView === 'public_tracker' ? (
          /* Anyone (Customer or Admin) can input their platform-generated AWB and track status timeline. 
             This tracker is completely branded and maps all carrier trackers anonymously */
          <div className="py-8 bg-slate-50">
            <PublicTracking shipments={storeData.shipments} users={storeData.users} />
          </div>
        ) : (
          /* Role-based work dashboards */
          <div>
            {currentRole === 'Admin' && (
              <AdminDashboard
                shipments={storeData.shipments}
                users={storeData.users}
                warehouses={storeData.warehouses}
                integrations={storeData.integrations}
                logs={storeData.logs}
                onReload={reloadStoreData}
                currentUser={currentUserObj}
              />
            )}

            {currentRole === 'Warehouse Staff' && (
              <WarehouseDashboard
                shipments={storeData.shipments}
                users={storeData.users}
                warehouses={storeData.warehouses}
                onReload={reloadStoreData}
                currentUser={currentUserObj}
              />
            )}

            {currentRole === 'Customer' && (
              <CustomerDashboard
                shipments={storeData.shipments}
                currentUser={currentUserObj}
                onReload={reloadStoreData}
              />
            )}
          </div>
        )}
      </main>

      {/* 4. PROFESSIONAL SECURE LEGEND ROOT FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500 font-medium mt-auto shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse pointer-events-none" />
            System Live & Active
          </span>
          <span className="text-slate-300">|</span>
          <span>Cloud Sync Latency: <span className="font-mono text-slate-700">12ms</span></span>
          <span className="text-slate-300">|</span>
          <span className="uppercase tracking-wider">Session Client: <span className="text-blue-600 font-bold font-mono">{currentRole}</span></span>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <span>API Ledger Uptime: <strong className="text-slate-900 font-semibold">99.98%</strong></span>
          <span className="text-slate-300">|</span>
          <span className="text-blue-600 font-bold uppercase tracking-widest font-display text-[9px] bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded">White-Label OS Active</span>
        </div>
      </footer>
    </div>
  );
}
