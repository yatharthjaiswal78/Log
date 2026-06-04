/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shipment, User, Warehouse, ActivityLog, CourierIntegration, ShipmentStatus } from '../types';
import { 
  createShipment, 
  editShipmentDetails, 
  deleteShipment,
  updateShipmentStatus, 
  dispatchShipment, 
  toggleCustomerBillingVisibility, 
  DispatchPayloadSimulator,
  addShipmentDocument
} from '../utils/store';
import { 
  Package, Plus, Settings, Users, Database, FileSpreadsheet, Activity, Key, TrendingUp, 
  Grid, Trash, Sparkles, Filter, Shield, Lock, Eye, EyeOff, RefreshCw, Layers, CheckCircle2,
  Calendar, MapPin, Scale, ChevronRight, Play, Edit2, Check, ArrowRight, Download, Printer, X
} from 'lucide-react';
import { DispatchSimulatorModal } from './DispatchSimulatorModal';

interface AdminDashboardProps {
  shipments: Shipment[];
  users: User[];
  warehouses: Warehouse[];
  integrations: CourierIntegration[];
  logs: ActivityLog[];
  onReload: () => void;
  currentUser: User;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  shipments,
  users,
  warehouses,
  integrations,
  logs,
  onReload,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'shipments' | 'billing' | 'warehouses' | 'integrations' | 'logs' | 'reports'>('shipments');
  
  // Shipment Create Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    assignedUserId: 'unassigned',
    receiverName: '',
    receiverMobile: '',
    receiverAddress: '',
    city: '',
    state: '',
    pincode: '',
    weight: 1.0,
    packageCount: 1,
    referenceNumber: '',
    commodityDescription: '',
    dimensions: '',
    declaredValue: 1000,
    remarks: '',
    priority: 'Standard' as Shipment['priority'],
    status: 'Manifested' as ShipmentStatus,
    senderName: '',
    senderCountry: '',
    origin: '',
  });

  // Edit Shipment States
  const [editingAwb, setEditingAwb] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Shipment>>({});
  const [deletingAwb, setDeletingAwb] = useState<string | null>(null);

  // Status transition state
  const [statusAwb, setStatusAwb] = useState<string | null>(null);
  const [transitionStatus, setTransitionStatus] = useState<ShipmentStatus>('Manifested');
  const [statusRemarks, setStatusRemarks] = useState('');

  // Manual dispatch remarks modal state
  const [manualRemarksAwb, setManualRemarksAwb] = useState<string | null>(null);
  const [manualRemarksText, setManualRemarksText] = useState('');

  // Simulator Modal state
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [currPayload, setCurrPayload] = useState<DispatchPayloadSimulator | null>(null);

  // Filters
  const [filterAWB, setFilterAWB] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterUser, setFilterUser] = useState<string>('All');

  // Integrations state
  const [srApiKey, setSrApiKey] = useState(integrations.find(i => i.id === 'shiprocket')?.apiKey || '');
  const [porterApiKey, setPorterApiKey] = useState(integrations.find(i => i.id === 'porter')?.apiKey || '');

  const customers = users.filter(u => u.role === 'Customer');

  // Filtered shipments
  const filteredShipments = shipments.filter(s => {
    const matchAWB = s.id.toLowerCase().includes(filterAWB.toLowerCase()) || 
                     s.receiverName.toLowerCase().includes(filterAWB.toLowerCase());
    const matchPriority = filterPriority === 'All' || s.priority === filterPriority;
    const matchStatus = filterStatus === 'All' || s.status === filterStatus;
    
    let matchUser = true;
    if (filterUser !== 'All') {
      if (filterUser === 'unassigned') {
        matchUser = !s.assignedUserId || s.assignedUserId === 'unassigned';
      } else {
        matchUser = s.assignedUserId === filterUser;
      }
    }

    return matchAWB && matchPriority && matchStatus && matchUser;
  });

  // Create Shipment Submit
  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    createShipment({
      assignedUserId: formData.assignedUserId,
      receiverName: formData.receiverName,
      receiverMobile: formData.receiverMobile,
      receiverAddress: formData.receiverAddress,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      weight: Number(formData.weight),
      packageCount: Number(formData.packageCount),
      referenceNumber: formData.referenceNumber || undefined,
      commodityDescription: formData.commodityDescription || undefined,
      dimensions: formData.dimensions || undefined,
      declaredValue: formData.declaredValue ? Number(formData.declaredValue) : undefined,
      remarks: formData.remarks || undefined,
      priority: formData.priority,
      status: formData.status,
      senderName: formData.senderName || undefined,
      origin: formData.origin || undefined,
      senderCountry: formData.senderCountry || undefined,
    }, currentUser.id);

    setIsCreateOpen(false);
    // Reset
    setFormData({
      assignedUserId: 'unassigned',
      receiverName: '',
      receiverMobile: '',
      receiverAddress: '',
      city: '',
      state: '',
      pincode: '',
      weight: 1.0,
      packageCount: 1,
      referenceNumber: '',
      commodityDescription: '',
      dimensions: '',
      declaredValue: 1000,
      remarks: '',
      priority: 'Standard',
      status: 'Manifested',
      senderName: '',
      origin: '',
      senderCountry: '',
    });
    onReload();
  };

  // Start edit
  const startEditShipment = (shipment: Shipment) => {
    setEditingAwb(shipment.id);
    setEditFormData({
      assignedUserId: shipment.assignedUserId,
      receiverName: shipment.receiverName,
      receiverMobile: shipment.receiverMobile,
      receiverAddress: shipment.receiverAddress,
      city: shipment.city,
      state: shipment.state,
      pincode: shipment.pincode,
      weight: shipment.weight,
      packageCount: shipment.packageCount,
      referenceNumber: shipment.referenceNumber || '',
      commodityDescription: shipment.commodityDescription || '',
      dimensions: shipment.dimensions || '',
      declaredValue: shipment.declaredValue || 0,
      priority: shipment.priority,
      dispatchMethod: shipment.dispatchMethod,
      carrierTrackingNumber: shipment.carrierTrackingNumber || '',
      senderName: shipment.senderName || '',
      origin: shipment.origin || '',
      senderCountry: shipment.senderCountry || '',
    });
  };

  const handleEditSubmit = () => {
    if (!editingAwb) return;
    editShipmentDetails(editingAwb, editFormData, currentUser.id);
    setEditingAwb(null);
    onReload();
  };

  const handleDeleteSubmit = (awb: string) => {
    deleteShipment(awb, currentUser.id);
    setDeletingAwb(null);
    onReload();
  };

  const handleStatusTransitionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusAwb) return;
    updateShipmentStatus(statusAwb, transitionStatus, currentUser.id, statusRemarks);
    setStatusAwb(null);
    setStatusRemarks('');
    onReload();
  };

  // One click dispatch trigger
  const handleTriggerDispatch = (awb: string, provider: 'Shiprocket' | 'Porter' | 'Manual', customRemarks?: string) => {
    try {
      const payload = dispatchShipment(awb, provider, currentUser.id, customRemarks);
      setCurrPayload(payload);
      setSimulatorOpen(true);
      onReload();
    } catch (e) {
      alert('Error triggering dispatch setup');
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'AWB,Customer Assigned,Receiver,City,State,Weight,Packages,Priority,Status,Courier Charge,Profit Margin\n';
    
    shipments.forEach(s => {
      const userObj = users.find(u => u.id === s.assignedUserId);
      const custName = userObj ? (userObj.companyName || userObj.name) : 'Unassigned';
      csvContent += `"${s.id}","${custName}","${s.receiverName}","${s.city}","${s.state}",${s.weight},${s.packageCount},"${s.priority}","${s.status}",${s.courierCharge || 0},${s.profitMargin || 0}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `WMS_Shipments_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Total finances
  const totalVolume = shipments.length;
  const totalWeight = Number(shipments.reduce((sum, s) => sum + s.weight, 0).toFixed(1));
  const activeRevenue = shipments.reduce((sum, s) => sum + (s.courierCharge || 0) + (s.storageCharge || 0) + (s.fulfillmentCharge || 0), 0);
  const totalProfit = shipments.reduce((sum, s) => sum + (s.profitMargin || 0), 0);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50 font-sans">
      {/* Sidebar Navigation */}
      <div className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold leading-none">
              A
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Admin Control Platform</h2>
              <p className="text-[10px] text-slate-400 font-mono">Role: Global Superuser</p>
            </div>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => setActiveTab('shipments')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'shipments'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Package className="w-4.5 h-4.5" />
              Consignments Core
            </button>
            
            <button
              onClick={() => setActiveTab('billing')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'billing'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4.5 h-4.5" />
              Customer Billing Guard
            </button>

            <button
              onClick={() => setActiveTab('warehouses')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'warehouses'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Database className="w-4.5 h-4.5" />
              Warehouse Stores
            </button>

            <button
              onClick={() => setActiveTab('integrations')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'integrations'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Key className="w-4.5 h-4.5" />
              Courier Webhooks
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'reports'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet className="w-4.5 h-4.5" />
              Finances & Reports
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'logs'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Activity className="w-4.5 h-4.5" />
              Audit Event Trails
            </button>
          </div>
        </div>

        {/* Security watermark */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 mt-6">
          <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mb-1 flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-indigo-600" />
            Security Guard Live
          </p>
          <p className="text-[11px] text-slate-500 leading-normal">
            Every status pivot and dispatch integration is captured in security audit logs.
          </p>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 p-6 md:p-8 space-y-6 overflow-hidden">
        {/* Welcome Dashboard Overview Banner */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b pb-5 border-slate-205 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Control Hub Dashboard</h1>
            <p className="text-xs text-slate-500 mt-1">Supervise warehouses, sync carriers, and monitor platform margins.</p>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'shipments' && (
              <button
                onClick={() => setIsCreateOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow shadow-indigo-600/10 cursor-pointer"
              >
                <Plus className="w-4.5 h-4.5" />
                Manifest Waybill
              </button>
            )}
            
            <button
              onClick={() => {
                onReload();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              title="Refresh local database"
            >
              <RefreshCw className="w-4 h-4 text-slate-500" />
              Refresh
            </button>
          </div>
        </div>

        {/* Financial Metrics Cards (Visible to Admin only) */}
        {activeTab !== 'logs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-slate-300">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Volume</span>
              <div className="flex items-end justify-between mt-3">
                <p className="text-3xl font-light font-display text-slate-900 leading-none">{totalVolume} <span className="text-xs font-normal text-slate-400">AWBs</span></p>
                <span className="text-xs text-emerald-600 font-medium pb-0.5">+12.5% vs ytd</span>
              </div>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-slate-300">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gross Weight</span>
              <div className="flex items-end justify-between mt-3">
                <p className="text-3xl font-light font-display text-slate-900 leading-none">{totalWeight} <span className="text-xs font-normal text-slate-400">kg</span></p>
                <span className="text-xs text-slate-500 font-medium pb-0.5 block">Avg {(totalWeight / (totalVolume || 1)).toFixed(1)} kg</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-slate-300 bg-linear-to-b from-white to-blue-50/10">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Active Platform Billings</span>
              <div className="flex items-end justify-between mt-3">
                <p className="text-2xl font-bold font-display text-blue-950 leading-none">₹{activeRevenue.toLocaleString()}</p>
                <span className="text-[10px] text-blue-600 bg-blue-50 border border-blue-100 font-semibold uppercase tracking-wider px-2 py-0.5 rounded">Unpaid</span>
              </div>
            </div>

            <div className="bg-slate-950 text-white border border-slate-900 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Net Profit Margins</span>
              <div className="flex items-end justify-between mt-3">
                <p className="text-2xl font-semibold font-display text-emerald-400 leading-none">₹{totalProfit.toLocaleString()}</p>
                <div className="w-7 h-7 bg-slate-850 rounded-full flex items-center justify-center text-xs text-emerald-400 pointer-events-none">
                  ↑
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAIN VIEWS SWITCH */}

        {/* SHIPMENTS TAB */}
        {activeTab === 'shipments' && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white p-4 border border-slate-205 rounded-xl space-y-3.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Filter className="w-4 h-4 text-indigo-600" />
                <span>Smart Queries Panel</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
                <div>
                  <input
                    type="text"
                    placeholder="Search AWB or consignee..."
                    value={filterAWB}
                    onChange={(e) => setFilterAWB(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg text-slate-700 focus:outline-none"
                  >
                    <option value="All">All Priorities</option>
                    <option value="Standard">Standard</option>
                    <option value="Priority">Priority</option>
                    <option value="Express">Express</option>
                  </select>
                </div>

                <div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg text-slate-700 focus:outline-none"
                  >
                    <option value="All">All Delivery Statuses</option>
                    <option value="Manifested">Manifested</option>
                    <option value="Arrived">Arrived</option>
                    <option value="Custom Clearance">Custom Clearance</option>
                    <option value="Last mile partner assigned">Last mile partner assigned</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Out For Delivery">Out For Delivery</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>

                <div>
                  <select
                    value={filterUser}
                    onChange={(e) => setFilterUser(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg text-slate-700 focus:outline-none"
                  >
                    <option value="All">All Customer Allocations</option>
                    <option value="unassigned">Unassigned Shipments</option>
                    {customers.map(u => (
                      <option key={u.id} value={u.id}>{u.companyName || u.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Shipments Table List */}
            <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b text-slate-400 font-bold">
                      <th className="p-4 uppercase">Platform AWB</th>
                      <th className="p-4 uppercase">Assigned User</th>
                      <th className="p-4 uppercase">Destination Node</th>
                      <th className="p-4 uppercase">Priority Level</th>
                      <th className="p-4 uppercase">Weights / Items</th>
                      <th className="p-4 uppercase">Service Status</th>
                      <th className="p-4 uppercase text-right">Fulfillment Cost</th>
                      <th className="p-4 uppercase text-center">Courier Dispatch API</th>
                      <th className="p-4 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-slate-700 font-sans">
                    {filteredShipments.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-400">
                          <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="font-semibold">No waybill entries found</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Vary filter parameters or register a new shipment manifest above.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredShipments.map(s => {
                        const isEditingThis = editingAwb === s.id;
                        const clientUser = users.find(u => u.id === s.assignedUserId);

                        return (
                          <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-4 font-mono font-bold text-indigo-700">
                              <span>{s.id}</span>
                              {s.isConsolidated && (
                                <span className="block mt-0.5 text-[9px] bg-indigo-100 text-indigo-700 rounded-sm px-1 py-0.5 max-w-fit uppercase">
                                  Consolidated Container
                                </span>
                              )}
                            </td>
                            
                            <td className="p-4">
                              {isEditingThis ? (
                                <div className="space-y-1 w-40">
                                  <select
                                    value={editFormData.assignedUserId}
                                    onChange={(e) => setEditFormData({ ...editFormData, assignedUserId: e.target.value })}
                                    className="border p-1 bg-white text-xs rounded w-full"
                                  >
                                    <option value="unassigned">Unassigned</option>
                                    {customers.map(u => (
                                      <option key={u.id} value={u.id}>{u.companyName || u.name}</option>
                                    ))}
                                  </select>
                                  <input
                                    type="text"
                                    placeholder="Sender Override"
                                    value={editFormData.senderName || ''}
                                    onChange={(e) => setEditFormData({ ...editFormData, senderName: e.target.value })}
                                    className="border p-1 text-xs rounded w-full bg-white font-sans text-slate-850"
                                    title="Sender Name Override"
                                  />
                                </div>
                              ) : (
                                <div className="leading-normal">
                                  <span className="font-bold text-slate-800">
                                    {clientUser ? (clientUser.companyName || clientUser.name) : 'Unassigned'}
                                  </span>
                                  {clientUser?.name && (
                                    <span className="text-[10px] text-slate-400 block">Care of {clientUser.name}</span>
                                  )}
                                  {s.senderName && (
                                    <span className="text-[9px] text-indigo-750 bg-indigo-50 border border-indigo-100 font-extrabold px-1.5 py-0.5 rounded inline-block mt-1 font-mono uppercase tracking-tight">
                                      Sender: {s.senderName}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>

                            <td className="p-4">
                              {isEditingThis ? (
                                <div className="space-y-1 w-40">
                                  <input
                                    type="text"
                                    value={editFormData.city}
                                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                                    className="border p-1 text-xs rounded w-full bg-white font-medium"
                                    placeholder="City"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Origin Override"
                                    value={editFormData.origin || ''}
                                    onChange={(e) => setEditFormData({ ...editFormData, origin: e.target.value })}
                                    className="border p-1 text-xs rounded w-full bg-white font-sans text-slate-800"
                                    title="Origin Node Override"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Country Override"
                                    value={editFormData.senderCountry || ''}
                                    onChange={(e) => setEditFormData({ ...editFormData, senderCountry: e.target.value })}
                                    className="border p-1 text-xs rounded w-full bg-white font-sans text-slate-800"
                                    title="Sender Country Override"
                                  />
                                </div>
                              ) : (
                                <div className="leading-snug">
                                  <span className="font-semibold text-slate-800">{s.receiverName}</span>
                                  <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">{s.city}, {s.state}</span>
                                  {(s.origin || s.senderCountry) && (
                                    <div className="text-[9px] text-slate-500 font-mono mt-1 space-y-0.5 border-t border-slate-100 pt-0.5">
                                      {s.origin && <div className="truncate max-w-[140px]">Origin: {s.origin}</div>}
                                      {s.senderCountry && <div>Country: {s.senderCountry}</div>}
                                    </div>
                                  )}
                                </div>
                              )}
                            </td>

                            <td className="p-4 font-semibold text-slate-800">
                              {isEditingThis ? (
                                <select
                                  value={editFormData.priority}
                                  onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value as any })}
                                  className="border p-1 bg-white text-xs rounded"
                                >
                                  <option value="Standard">Standard</option>
                                  <option value="Priority">Priority</option>
                                  <option value="Express">Express</option>
                                </select>
                              ) : (
                                <span className={`px-2 py-0.5 rounded border ${
                                  s.priority === 'Express' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                  s.priority === 'Priority' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                  'bg-slate-50 text-slate-700 border-slate-100'
                                }`}>
                                  {s.priority}
                                </span>
                              )}
                            </td>

                            <td className="p-4 font-semibold">
                              <span className="text-slate-800 block">{s.weight} kg</span>
                              <span className="text-slate-400 text-[10px] block">{s.packageCount} box(es)</span>
                            </td>

                            <td className="p-4">
                              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-medium text-slate-750">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                                {s.status}
                              </span>
                            </td>

                            <td className="p-4 text-right font-mono font-semibold">
                              <span className="text-slate-800 block">₹ {((s.courierCharge || 0) + (s.storageCharge || 0) + (s.fulfillmentCharge || 0)).toLocaleString()}</span>
                              <span className="text-[10px] text-emerald-600 block">Margin: ₹ {s.profitMargin || 0}</span>
                            </td>

                            <td className="p-4 text-center">
                              {isEditingThis ? (
                                <div className="space-y-1 w-32 mx-auto">
                                  <select
                                    value={editFormData.dispatchMethod || ''}
                                    onChange={(e) => setEditFormData({ ...editFormData, dispatchMethod: (e.target.value as any) || undefined })}
                                    className="w-full border p-1 bg-white text-xs rounded text-slate-850 font-sans"
                                  >
                                    <option value="">No Dispatch</option>
                                    <option value="Shiprocket">Shiprocket</option>
                                    <option value="Porter">Porter</option>
                                    <option value="Manual">Manual</option>
                                  </select>
                                  <input
                                    type="text"
                                    placeholder="Tracking No"
                                    value={editFormData.carrierTrackingNumber || ''}
                                    onChange={(e) => setEditFormData({ ...editFormData, carrierTrackingNumber: e.target.value })}
                                    className="w-full border p-1 text-xs rounded bg-white font-mono text-slate-800"
                                  />
                                </div>
                              ) : s.carrierTrackingNumber ? (
                                <div className="leading-tight">
                                  <span className="text-[10px] text-slate-400 uppercase tracking-tight block">DISPATCH MAPPED:</span>
                                  <span className="font-mono bg-indigo-50 border border-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded text-[10px]">
                                    {s.dispatchMethod}: {s.carrierTrackingNumber}
                                  </span>
                                </div>
                              ) : (
                                <div className="flex justify-center gap-1.5">
                                  <button
                                    onClick={() => handleTriggerDispatch(s.id, 'Shiprocket')}
                                    className="px-2 py-1 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-750 rounded text-[10px] font-bold"
                                    title="Courier background payload create"
                                  >
                                    Shiprocket
                                  </button>
                                  <button
                                    onClick={() => handleTriggerDispatch(s.id, 'Porter')}
                                    className="px-2 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-750 rounded text-[10px] font-bold"
                                    title="Courier Porter API integrate"
                                  >
                                    Porter
                                  </button>
                                  <button
                                    onClick={() => {
                                      setManualRemarksAwb(s.id);
                                      setManualRemarksText('');
                                    }}
                                    className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded text-[10px] font-semibold"
                                  >
                                    Manual
                                  </button>
                                </div>
                              )}
                            </td>

                            <td className="p-4 text-right space-y-1.5">
                              {isEditingThis ? (
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={handleEditSubmit}
                                    className="bg-emerald-600 text-white p-1 rounded hover:bg-emerald-700"
                                    title="Save fields"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setEditingAwb(null)}
                                    className="bg-slate-200 text-slate-700 p-1 rounded hover:bg-slate-300"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => startEditShipment(s)}
                                    className="p-1 border border-slate-300 hover:bg-slate-50 text-slate-650 rounded hover:text-slate-900"
                                    title="Edit assignment & priority"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setStatusAwb(s.id);
                                      setTransitionStatus(s.status);
                                    }}
                                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold flex items-center gap-0.5"
                                    title="Change waybill status"
                                  >
                                    Status
                                    <ChevronRight className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => setDeletingAwb(s.id)}
                                    className="p-1 border border-rose-200 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded"
                                    title="Delete Shipment permanently"
                                  >
                                    <Trash className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMER BILLING VISIBILITY GUARD TAB */}
        {activeTab === 'billing' && (
          <div className="bg-white border rounded-xl overflow-hidden shadow-sm space-y-5 p-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">White-Label Billing & Pricing Visibility</h3>
              <p className="text-xs text-slate-550 mt-1">
                Toggle whether customers assigned to this logistics workspace can observe operational carrier and courier invoices, statement logs, storage balances, and profit charges.
              </p>
            </div>

            <div className="divide-y border border-slate-200 rounded-lg">
              {customers.map(c => (
                <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 uppercase">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-850 text-sm">{c.companyName || c.name}</h4>
                      <p className="text-xs text-slate-400 font-mono">Assigned user: {c.email} • ID: {c.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="text-right">
                      <span className={`text-[10px] font-bold block uppercase tracking-wider ${c.showBilling ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {c.showBilling ? 'BILLING DATA REVEALED' : 'BILLING DATA HIDDEN'}
                      </span>
                      <span className="text-[11px] text-slate-400 block font-sans">
                        {c.showBilling ? 'Customer reads all cost elements' : 'Customer strictly blacklisted from costs'}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        toggleCustomerBillingVisibility(c.id, !c.showBilling, currentUser.id);
                        onReload();
                      }}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        c.showBilling ? 'bg-indigo-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          c.showBilling ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WAREHOUSES TAB */}
        {activeTab === 'warehouses' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {warehouses.map(wh => (
              <div key={wh.id} className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-bold uppercase tracking-wider">
                      WAREHOUSE ID: {wh.code}
                    </span>
                    <h4 className="font-bold text-slate-900 mt-2 text-sm">{wh.name}</h4>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold border border-emerald-100 px-2 py-0.5 rounded">
                    ACTIVE
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-500 font-sans">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{wh.address}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700">Sector Region: {wh.city}, {wh.state}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Capacity load: <strong className="text-slate-700">42% utilized</strong></span>
                  <span>14 shipments logged today</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INTEGRATIONS TAB */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            <div className="bg-white border rounded-xl overflow-hidden p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5 font-sans">
                  <Key className="w-5 h-5 text-indigo-600" />
                  Courier Integration Gateways
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Manage API tokens, webhook configurations, and endpoints for integrated background dispatch runners.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Shiprocket Config Card */}
                <div className="border rounded-xl p-5 bg-slate-50/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-950 text-sm">Shiprocket API Channel</span>
                    <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                      Sync Enabled
                    </span>
                  </div>

                  <div className="space-y-3 font-sans">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">REST Endpoint</label>
                      <input
                        type="text"
                        value="https://api.shiprocket.in/v1/external/shipman"
                        disabled
                        className="w-full bg-slate-100 font-mono text-[11px] p-2 rounded text-slate-500 border border-slate-205 focus:outline-none mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">Bearer Token Secrets</label>
                      <input
                        type="password"
                        value={srApiKey}
                        onChange={(e) => setSrApiKey(e.target.value)}
                        className="w-full bg-white font-mono text-xs p-2 rounded text-slate-700 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-600 mt-1"
                      />
                    </div>
                  </div>
                </div>

                {/* Porter Config Card */}
                <div className="border rounded-xl p-5 bg-slate-50/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-950 text-sm">Porter Express Logistics API</span>
                    <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                      Sync Enabled
                    </span>
                  </div>

                  <div className="space-y-3 font-sans">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">REST Endpoint</label>
                      <input
                        type="text"
                        value="https://api.porter.in/v2/dispatch/deliveries"
                        disabled
                        className="w-full bg-slate-100 font-mono text-[11px] p-2 rounded text-slate-500 border border-slate-205 focus:outline-none mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">Bearer Token Secrets</label>
                      <input
                        type="password"
                        value={porterApiKey}
                        onChange={(e) => setPorterApiKey(e.target.value)}
                        className="w-full bg-white font-mono text-xs p-2 rounded text-slate-700 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-600 mt-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => {
                    alert('Configurations updated securely.');
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Save Credential Vault
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FINANCIALS & REPORTS ARCHIVE TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="bg-white border rounded-xl overflow-hidden p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Platform Reports Archive Range</h3>
                  <p className="text-xs text-slate-500 mt-1">Export financial parameters, shipment listings, and warehouse logs directly.</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-1.5 px-3.5 py-2 border hover:bg-slate-50 rounded-lg text-xs text-slate-750 font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-slate-500" />
                    Export CSV Excel
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-3.5 py-2 border bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print PDF Standard
                  </button>
                </div>
              </div>

              {/* Graphical simulation representation inside PDF frame */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-4">
                <p className="text-xs font-bold text-slate-650 font-mono">Consented Invoice & Payout Summary (Consolidated Ledger)</p>
                
                <div className="space-y-3">
                  {shipments.map(s => {
                    const client = users.find(u => u.id === s.assignedUserId);
                    const grossCost = (s.courierCharge || 0) + (s.storageCharge || 0) + (s.fulfillmentCharge || 0);
                    return (
                      <div key={s.id} className="flex justify-between items-center text-xs bg-white p-3 rounded-lg border border-slate-205 font-sans">
                        <div>
                          <p className="font-bold font-mono text-indigo-700">{s.id}</p>
                          <p className="text-[10px] text-slate-400">Assigned customer: {client?.companyName || client?.name || 'Unallocated'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-800">₹ {grossCost.toLocaleString()}</p>
                          <p className="text-[10px] text-emerald-600">Net Markup Yield: ₹ {s.profitMargin || 0}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AUDIT EVENT TRAILS TAB */}
        {activeTab === 'logs' && (
          <div className="bg-white border rounded-xl overflow-hidden shadow-sm space-y-4 p-6">
            <div className="border-b pb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-600" />
                Security Audit Log Registry
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Unyielding immutable sequence of administrative operations, shipment changes, and integrations activity.
              </p>
            </div>

            <div className="space-y-2.5 font-sans text-xs">
              {logs.map((log) => {
                let badgeColor = 'bg-slate-100 text-slate-700';
                if (log.action === 'Create Shipment') badgeColor = 'bg-indigo-50 text-indigo-700 border-indigo-100';
                if (log.action === 'Dispatch Triggered') badgeColor = 'bg-purple-50 text-purple-700 border-purple-100';
                if (log.action === 'Settings Update') badgeColor = 'bg-amber-50 text-amber-700 border-amber-100';
                if (log.action === 'Consolidation') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-100';

                return (
                  <div key={log.id} className="p-3 border rounded-lg bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-[11px]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded border text-[9px] font-bold uppercase ${badgeColor}`}>
                          {log.action}
                        </span>
                        <strong className="text-slate-800 font-sans">{log.userName}</strong>
                        <span className="text-slate-400 font-mono">({log.userRole})</span>
                        {log.targetId && (
                          <span className="text-indigo-600 font-semibold font-mono">Target: {log.targetId}</span>
                        )}
                      </div>
                      <p className="text-slate-650 font-medium">{log.details}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-slate-400 block">
                        {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* CREATE SHIPMENT MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="bg-slate-50 px-5 py-4 border-b flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Manifest New Warehousing Cargo</h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form onSubmit={handleCreateShipment} className="flex-1 overflow-auto p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Consignee detail */}
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Receiver Code Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.receiverName}
                    onChange={(e) => setFormData({ ...formData, receiverName: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600 font-medium"
                    placeholder="E.g. Sanjay Sharma"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Receiver Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.receiverMobile}
                    onChange={(e) => setFormData({ ...formData, receiverMobile: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600 font-medium"
                    placeholder="E.g. +91 98765 43210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Receiver Strict Address *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.receiverAddress}
                  onChange={(e) => setFormData({ ...formData, receiverAddress: e.target.value })}
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                  placeholder="Street details, landmarks, suite numbers..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    placeholder="E.g. Mumbai"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    placeholder="E.g. Maharashtra"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    placeholder="E.g. 400001"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Weight and counts */}
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Total Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Total Package Box Counts *</label>
                  <input
                    type="number"
                    required
                    value={formData.packageCount}
                    onChange={(e) => setFormData({ ...formData, packageCount: Number(e.target.value) })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Customer select and priority (Admin only controls priority) */}
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Assign to Customer Account</label>
                  <select
                    value={formData.assignedUserId}
                    onChange={(e) => setFormData({ ...formData, assignedUserId: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-600"
                  >
                    <option value="unassigned">Unassigned (Available on warehouse shelves)</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.companyName || c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Shipment Priority Mode</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg text-slate-705 focus:outline-none font-bold text-slate-800"
                  >
                    <option value="Standard">Standard (Lowest Queue Priority)</option>
                    <option value="Priority">Priority Priority</option>
                    <option value="Express">Express (Immediate Queue Dispatch)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Reference Number (Optional)</label>
                  <input
                    type="text"
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    placeholder="E.g. REF-TECH-9011"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Dimensions L x W x H (Optional)</label>
                  <input
                    type="text"
                    value={formData.dimensions}
                    onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    placeholder="E.g. 30x20x15 cm"
                  />
                </div>
              </div>

              {/* Custom Sender details override */}
              <div className="border-t border-slate-100 pt-4">
                <span className="text-[10px] uppercase font-bold text-indigo-700 block mb-1">Sender &amp; Origin Settings (Optional)</span>
                <p className="text-[10px] text-slate-450 mb-3">Leave empty to default sender country to selected customer's business country and brand details.</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Sender Name Override</label>
                    <input
                      type="text"
                      value={formData.senderName}
                      onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                      placeholder="E.g. Vintage Apparel Co."
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Origin Node Override</label>
                    <input
                      type="text"
                      value={formData.origin}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                      placeholder="E.g. Warehouse Block C"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Sender Country Override</label>
                    <input
                      type="text"
                      value={formData.senderCountry}
                      onChange={(e) => setFormData({ ...formData, senderCountry: e.target.value })}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                      placeholder="E.g. India"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Commodity Description</label>
                <input
                  type="text"
                  value={formData.commodityDescription}
                  onChange={(e) => setFormData({ ...formData, commodityDescription: e.target.value })}
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                  placeholder="E.g. Electronics accessories, textiles..."
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <label className="block text-[10px] font-bold text-indigo-600 uppercase mb-1">Warehouse Checkin State Indicator</label>
                <div className="flex gap-4 items-center">
                  <label className="flex items-center gap-1.5 font-medium cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.status === 'Manifested'}
                      onChange={() => setFormData({ ...formData, status: 'Manifested' })}
                      className="accent-indigo-600"
                    />
                    Information Presaved (Manifested)
                  </label>
                  
                  <label className="flex items-center gap-1.5 font-medium cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.status === 'Arrived'}
                      onChange={() => setFormData({ ...formData, status: 'Arrived' })}
                      className="accent-indigo-600"
                    />
                    Arrived (Physically checkin at hub)
                  </label>
                </div>
              </div>

              <div className="text-right pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border hover:bg-slate-50 text-slate-700 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow"
                >
                  Save Manifest & AWB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK STATUS TRANSITION MODAL */}
      {statusAwb && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-50 px-5 py-3 border-b flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Advance Delivery Status Node</h3>
              <button onClick={() => setStatusAwb(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStatusTransitionSubmit} className="p-5 space-y-4 text-xs font-sans">
              <div>
                <p className="text-[11px] text-slate-400 mb-1 font-mono">AWB TARGET: {statusAwb}</p>
                <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[10px]">Select Next Target State</label>
                <select
                  value={transitionStatus}
                  onChange={(e) => setTransitionStatus(e.target.value as ShipmentStatus)}
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg text-slate-750 font-bold focus:outline-none"
                >
                  <option value="Manifested">Manifested</option>
                  <option value="Arrived">Arrived</option>
                  <option value="Custom Clearance">Custom Clearance</option>
                  <option value="Last mile partner assigned">Last mile partner assigned</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[10px]">Operator Remarks</label>
                <input
                  type="text"
                  value={statusRemarks}
                  onChange={(e) => setStatusRemarks(e.target.value)}
                  placeholder="E.g. Passed secondary security check..."
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg text-slate-800"
                />
              </div>

              <div className="flex justify-end pt-3 border-t gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatusAwb(null)}
                  className="px-4 py-2 border hover:bg-slate-50 rounded-lg text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
                >
                  Commit State Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANUAL DISPATCH REMARKS MODAL */}
      {manualRemarksAwb && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-50 px-5 py-3 border-b flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Manual Dispatch Custom Remarks</h3>
              <button 
                onClick={() => setManualRemarksAwb(null)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleTriggerDispatch(manualRemarksAwb, 'Manual', manualRemarksText);
                setManualRemarksAwb(null);
                setManualRemarksText('');
              }} 
              className="p-5 space-y-4 text-xs font-sans"
            >
              <div>
                <p className="text-[11px] text-slate-400 mb-1 font-mono">AWB TARGET: {manualRemarksAwb}</p>
                <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[10px]">
                  Manual Last Mile Operator Remarks
                </label>
                <textarea
                  value={manualRemarksText}
                  onChange={(e) => setManualRemarksText(e.target.value)}
                  placeholder="Type dispatch details (e.g. handed over to private transit driver Amit on vehicle MH-04-A-1234. Delivering within 2 hours...)"
                  rows={4}
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-600 font-medium"
                />
              </div>

              <div className="flex justify-end pt-3 border-t gap-2.5">
                <button
                  type="button"
                  onClick={() => setManualRemarksAwb(null)}
                  className="px-4 py-2 border hover:bg-slate-50 rounded-lg text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
                >
                  Confirm & Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE SHIPMENT CONFIRMATION MODAL */}
      {deletingAwb && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline animate-fade-in">
          <div className="bg-white border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col scale-in">
            <div className="bg-rose-50 px-5 py-4 border-b border-rose-150 flex items-center gap-3">
              <span className="p-2 bg-rose-100 text-rose-700 rounded-full">
                <Trash className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-rose-900">Delete Shipment Record</h3>
                <p className="text-[11px] text-rose-650">Permanently remove waybill manifest and tracking events.</p>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs font-sans text-slate-650">
              <p>
                Are you sure you want to delete shipment <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1 py-0.5 rounded">{deletingAwb}</span>?
              </p>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-[11px] text-slate-500 leading-normal">
                <strong>CRITICAL WARNING:</strong> This action cannot be undone. Permanent removal will erase all historic status event entries and dispatch mapping document associations. Customers tracking this AWB will immediately lose access.
              </div>
            </div>

            <div className="bg-slate-50 px-5 py-3 border-t flex justify-end gap-2.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setDeletingAwb(null)}
                className="px-4 py-2 border hover:bg-slate-100 rounded-lg text-slate-700 transition"
              >
                No, Keep Shipment
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSubmit(deletingAwb)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold transition shadow-sm cursor-pointer"
              >
                Yes, Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DISPATCH WEBHOOK API SIMULATOR INTEGRATION MODAL */}
      <DispatchSimulatorModal
        isOpen={simulatorOpen}
        onClose={() => {
          setSimulatorOpen(false);
          setCurrPayload(null);
        }}
        payload={currPayload}
      />
    </div>
  );
};
