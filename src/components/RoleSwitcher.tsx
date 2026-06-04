/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Role, User } from '../types';
import { Shield, Package, UserCheck, AlertCircle } from 'lucide-react';

interface RoleSwitcherProps {
  currentRole: Role;
  currentUserId: string;
  users: User[];
  onRoleChange: (role: Role) => void;
  onUserChange: (userId: string) => void;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({
  currentRole,
  currentUserId,
  users,
  onRoleChange,
  onUserChange,
}) => {
  // Filter users based on selected role to simulate logging in as that user
  const roleUsers = users.filter(u => u.role === currentRole);

  return (
    <div className="bg-slate-950 text-slate-100 px-6 py-3 flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 gap-4 text-xs font-sans">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center justify-center h-7 px-2.5 rounded-lg bg-blue-500/10 text-blue-400 font-mono font-bold text-[10px] border border-blue-500/25 uppercase tracking-wider">
          Sandbox
        </span>
        <div className="leading-tight">
          <p className="font-semibold text-slate-100 font-display tracking-tight text-sm">Logistics Sandbox Console</p>
          <p className="text-[10px] text-slate-400">Impersonate nodes, carriers, and user roles dynamically</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {/* Role Selectors */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              onRoleChange('Admin');
              // Auto-set Devon Admin
              const devon = users.find(u => u.role === 'Admin');
              if (devon) onUserChange(devon.id);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              currentRole === 'Admin'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Admin
          </button>
          
          <button
            onClick={() => {
              onRoleChange('Warehouse Staff');
              // Auto-set the first available warehouse staff
              const staff = users.find(u => u.role === 'Warehouse Staff');
              if (staff) onUserChange(staff.id);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              currentRole === 'Warehouse Staff'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Warehouse
          </button>
          
          <button
            onClick={() => {
              onRoleChange('Customer');
              // Auto-set the first customer
              const cust = users.find(u => u.role === 'Customer');
              if (cust) onUserChange(cust.id);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              currentRole === 'Customer'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Client Portal
          </button>
        </div>

        {/* User Identity Simulator Dropdown */}
        <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-[11px]">
          <span className="text-slate-400 font-mono uppercase tracking-wider text-[9px]">Identity:</span>
          <select
            value={currentUserId}
            onChange={(e) => onUserChange(e.target.value)}
            className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer pr-1"
          >
            {roleUsers.map(u => (
              <option key={u.id} value={u.id} className="bg-slate-900 text-slate-100">
                {u.name} {u.companyName ? `(${u.companyName})` : u.role === 'Admin' ? '(Global Admin)' : '(Operator)'}
              </option>
            ))}
          </select>
        </div>

        {/* Highlight Banner on dynamic configuration */}
        {currentRole === 'Customer' && (
          <div className="hidden lg:flex items-center gap-1.5 text-[10px] text-amber-400 px-3 py-1.5 bg-amber-400/5 border border-amber-400/10 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              {users.find(u => u.id === currentUserId)?.showBilling ? (
                <strong className="text-emerald-400 font-semibold">Ledger Visible</strong>
              ) : (
                <strong className="text-amber-500 font-semibold">Cost Concealed</strong>
              )}{' '}
              (test dynamic billing view)
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
