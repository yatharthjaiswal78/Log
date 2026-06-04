/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shipment, User, Warehouse, ShipmentStatus } from '../types';
import { 
  createShipment, 
  updateShipmentStatus, 
  editShipmentDetails, 
  consolidateShipments,
  addShipmentDocument,
  addShipmentPhoto,
  generateAWB
} from '../utils/store';
import { 
  Package, Plus, Settings, Users, Database, FileSpreadsheet, Activity, Key, LayoutGrid,
  Filter, Layers, CheckCircle2, MapPin, Calendar, Clock, AlertTriangle, Eye, Upload,
  Image as ImageIcon, FileText, ChevronRight, X, Sparkles, Check, ArrowRight, CornerDownRight
} from 'lucide-react';

interface WarehouseDashboardProps {
  shipments: Shipment[];
  users: User[];
  warehouses: Warehouse[];
  onReload: () => void;
  currentUser: User;
}

export const WarehouseDashboard: React.FC<WarehouseDashboardProps> = ({
  shipments,
  users,
  warehouses,
  onReload,
  currentUser,
}) => {
  const [activeQueue, setActiveQueue] = useState<ShipmentStatus | 'All' | 'Consolidation'>('All');
  
  // Create Incoming Shipment state (same fields but with priority static and billing hidden)
  const [isIncomingOpen, setIsIncomingOpen] = useState(false);
  const [incomingField, setIncomingField] = useState({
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
    remarks: '',
  });

  // Consolidation module state
  const [selectedAWBs, setSelectedAWBs] = useState<string[]>([]);
  const [isConsolidating, setIsConsolidating] = useState(false);
  const [consolidationDetails, setConsolidationDetails] = useState({
    receiverName: '',
    receiverMobile: '',
    receiverAddress: '',
    city: '',
    state: '',
    pincode: '',
  });

  // File uploading states
  const [uploadAwb, setUploadAwb] = useState<string | null>(null);
  const [docName, setDocName] = useState('');
  const [docSize, setDocSize] = useState('150 KB');

  // Shipment detail drawer/modal view
  const [viewShipment, setViewShipment] = useState<Shipment | null>(null);

  // Filter conditions
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const customers = users.filter(u => u.role === 'Customer');

  // Handle incoming submission (Priority defaults to Standard, cannot change priority)
  const handleCreateIncoming = (e: React.FormEvent) => {
    e.preventDefault();
    createShipment({
      assignedUserId: incomingField.assignedUserId,
      receiverName: incomingField.receiverName,
      receiverMobile: incomingField.receiverMobile,
      receiverAddress: incomingField.receiverAddress,
      city: incomingField.city,
      state: incomingField.state,
      pincode: incomingField.pincode,
      weight: Number(incomingField.weight),
      packageCount: Number(incomingField.packageCount),
      referenceNumber: incomingField.referenceNumber || undefined,
      commodityDescription: incomingField.commodityDescription || undefined,
      dimensions: incomingField.dimensions || undefined,
      remarks: incomingField.remarks || undefined,
      priority: 'Standard', // STRICT RESTRICTION: Warehouse users cannot specify high priority
      status: 'Arrived', // physically checked in
    }, currentUser.id);

    setIsIncomingOpen(false);
    setIncomingField({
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
      remarks: '',
    });
    onReload();
  };

  // Toggle selection for consolidation
  const handleToggleAWB = (awb: string) => {
    const item = shipments.find(s => s.id === awb);
    if (!item) return;

    if (selectedAWBs.includes(awb)) {
      setSelectedAWBs(selectedAWBs.filter(id => id !== awb));
    } else {
      // Rule: Can only select shipments belonging to the same Customer!
      if (selectedAWBs.length > 0) {
        const firstSelected = shipments.find(s => s.id === selectedAWBs[0]);
        if (firstSelected && firstSelected.assignedUserId !== item.assignedUserId) {
          alert('Logistics Rule: You can only consolidate shipments belonging to the same Customer.');
          return;
        }
      }
      setSelectedAWBs([...selectedAWBs, awb]);
    }
  };

  // Start Consolidation Submission
  const handleConsolidationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAWBs.length < 2) {
      alert('Select at least 2 shipments to consolidate.');
      return;
    }

    const firstItem = shipments.find(s => s.id === selectedAWBs[0]);
    if (!firstItem || !firstItem.assignedUserId || firstItem.assignedUserId === 'unassigned') {
      alert('Cargo must be assigned to a Customer before consolidating.');
      return;
    }

    consolidateShipments(
      selectedAWBs,
      firstItem.assignedUserId,
      currentUser.id,
      consolidationDetails
    );

    setSelectedAWBs([]);
    setIsConsolidating(false);
    setConsolidationDetails({
      receiverName: '',
      receiverMobile: '',
      receiverAddress: '',
      city: '',
      state: '',
      pincode: '',
    });
    onReload();
  };

  // Quick photo upload simulator
  const handleSnapPhoto = (awb: string) => {
    // Standard mock base64 vector representing checked parcel
    const parcelPhotoBase64 = "https://images.unsplash.com/photo-1566576912321-d58def7a6088?q=80&w=200&auto=format&fit=crop";
    addShipmentPhoto(awb, parcelPhotoBase64, currentUser.id);
    onReload();
    // Update active drawer if open
    if (viewShipment && viewShipment.id === awb) {
      const updated = shipments.find(s => s.id === awb);
      if (updated) setViewShipment(updated);
    }
    alert(`Cargo visual record snapped and attached successfully to ${awb}.`);
  };

  // Quick document attach submission
  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadAwb || !docName) return;

    addShipmentDocument(uploadAwb, docName, docSize, currentUser.id);
    setDocName('');
    setUploadAwb(null);
    onReload();
    
    if (viewShipment && viewShipment.id === uploadAwb) {
      const updated = shipments.find(s => s.id === uploadAwb);
      if (updated) setViewShipment(updated);
    }
  };

  // Filter logic based on tab select
  const filteredList = shipments.filter(s => {
    // Text search
    const matchesQuery = s.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.receiverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (s.city && s.city.toLowerCase().includes(searchQuery.toLowerCase()));

    // Active queue selector
    if (activeQueue === 'All') return matchesQuery;
    
    if (activeQueue === 'Consolidation') {
      // Show un-consolidated, assigned shipments that are waiting for dispatch (ideal for consolidation)
      return matchesQuery && !s.consolidatedInto && !s.isConsolidated && s.status !== 'Delivered' && s.assignedUserId && s.assignedUserId !== 'unassigned';
    }

    return matchesQuery && s.status === activeQueue;
  });

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 font-sans space-y-6 focus-outline">
      {/* Top Welcome Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-5 border-slate-205 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Warehouse Floor Supervisor</h1>
          <p className="text-xs text-slate-500 mt-1">Operator: {currentUser.name} • Sorting Terminal BOM-01</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsIncomingOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow transition-colors cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            Receive Cargo
          </button>

          {selectedAWBs.length >= 2 && (
            <button
              onClick={() => {
                const first = shipments.find(s => s.id === selectedAWBs[0]);
                if (first) {
                  // Populate default dest
                  setConsolidationDetails({
                    receiverName: first.receiverName,
                    receiverMobile: first.receiverMobile,
                    receiverAddress: first.receiverAddress,
                    city: first.city,
                    state: first.state,
                    pincode: first.pincode,
                  });
                }
                setIsConsolidating(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow animate-bounce cursor-pointer"
            >
              <Layers className="w-4.5 h-4.5" />
              Consolidate Selected ({selectedAWBs.length})
            </button>
          )}
        </div>
      </div>

      {/* Warnings & Exclusions Indicator */}
      <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-850 space-y-1">
          <strong className="block font-bold">Restricted Operator Level - Staff View Enabled</strong>
          <p className="leading-relaxed">
            In compliance with client white-labeled contracts, warehouse operators are restricted from viewing billing costs, commercial carrier prices, or profit margins. Shipment priority is Admin-locked and Standard by default.
          </p>
        </div>
      </div>

      {/* Queue Category Horizontal Selector */}
      <div className="flex flex-wrap gap-2 pb-1 border-b border-slate-200">
        <button
          onClick={() => { setActiveQueue('All'); setSelectedAWBs([]); }}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
            activeQueue === 'All'
              ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900 bg-transparent'
          }`}
        >
          All Floor Inventory
        </button>

        <button
          onClick={() => { setActiveQueue('Arrived'); setSelectedAWBs([]); }}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
            activeQueue === 'Arrived'
              ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900 bg-transparent'
          }`}
        >
          Incoming Receives (Arrived)
        </button>

        <button
          onClick={() => { setActiveQueue('Custom Clearance'); setSelectedAWBs([]); }}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
            activeQueue === 'Custom Clearance'
              ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900 bg-transparent'
          }`}
        >
          Custom Clearance Floor
        </button>

        <button
          onClick={() => { setActiveQueue('Consolidation'); setSelectedAWBs([]); }}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
            activeQueue === 'Consolidation'
              ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900 bg-transparent'
          }`}
        >
          Consolidation Queue {selectedAWBs.length > 0 && `(${selectedAWBs.length})`}
        </button>

        <button
          onClick={() => { setActiveQueue('Last mile partner assigned'); setSelectedAWBs([]); }}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
            activeQueue === 'Last mile partner assigned'
              ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900 bg-transparent'
          }`}
        >
          Last Mile Partner Assigned
        </button>

        <button
          onClick={() => { setActiveQueue('Delivered'); setSelectedAWBs([]); }}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
            activeQueue === 'Delivered'
              ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900 bg-transparent'
          }`}
        >
          Completed Deliveries
        </button>
      </div>

      {/* FILTER SEARCH INPUT AND META BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white p-4 border rounded-xl gap-4 shadow-sm">
        <div className="relative max-w-sm flex-1">
          <input
            type="text"
            placeholder="Filter by AWB or Consignee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 px-3.5 py-2 text-xs border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
          />
        </div>

        <div className="text-[11px] text-slate-400">
          Showing <strong className="text-slate-700 font-semibold">{filteredList.length}</strong> items • 
          {activeQueue === 'Consolidation' ? (
            <span className="text-indigo-650 font-medium ml-1">Select boxes of the same customer to bundle.</span>
          ) : (
            <span className="ml-1">Inspecting active warehouse queue.</span>
          )}
        </div>
      </div>

      {/* FLOOR ITEMS GRID LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredList.length === 0 ? (
          <div className="bg-white border rounded-xl p-12 text-center col-span-full text-slate-400">
            <Package className="w-10 h-10 text-slate-200 mx-auto mb-2" />
            <p className="font-semibold text-slate-700 text-sm">No items matching criteria</p>
            <p className="text-xs text-slate-400 mt-1">Incoming manifest shipments, or items inside selected status queue, will register here.</p>
          </div>
        ) : (
          filteredList.map(s => {
            const customerObj = users.find(u => u.id === s.assignedUserId);
            const isSelectedForBundle = selectedAWBs.includes(s.id);

            return (
              <div 
                key={s.id} 
                className={`bg-white border rounded-xl p-5 shadow-sm space-y-4 hover:border-indigo-500/30 transition-all relative overflow-hidden ${
                  isSelectedForBundle ? 'ring-2 ring-indigo-600 border-indigo-600 bg-slate-50/50' : ''
                }`}
              >
                {/* Consolidation Checkbox Overlay (Visible in Consolidation tab) */}
                {activeQueue === 'Consolidation' && (
                  <button 
                    onClick={() => handleToggleAWB(s.id)}
                    className="absolute top-4 right-4 focus:outline-none"
                  >
                    <div className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center transition-all ${
                      isSelectedForBundle ? 'bg-indigo-605 border-indigo-600 text-indigo-600' : 'border-slate-300 hover:border-indigo-550'
                    }`}>
                      {isSelectedForBundle && <Check className="w-4.5 h-4.5 text-white" />}
                    </div>
                  </button>
                )}

                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">WAYBILL AWB</span>
                    <h3 className="text-sm font-bold font-mono text-indigo-800 leading-tight mt-0.5">{s.id}</h3>
                  </div>

                  <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                    s.priority === 'Express' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                    s.priority === 'Priority' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                    'bg-slate-50 text-slate-700 border-slate-100'
                  }`}>
                    Priority: {s.priority}
                  </span>
                </div>

                {/* Receiver & Customer mapping */}
                <div className="space-y-2 text-xs font-sans">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Customer Assign</span>
                    <strong className="text-slate-800 text-xs">
                      {customerObj ? (customerObj.companyName || customerObj.name) : 'Shelves Stack/Unassigned'}
                    </strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block">Delivery Node</span>
                    <p className="font-semibold text-slate-700">{s.receiverName}</p>
                    <p className="text-slate-500 text-[11px] truncate">{s.receiverAddress}, {s.city}</p>
                  </div>

                  {/* Quantity descriptors (No prices show here) */}
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase">Gross Weight</span>
                      <p className="font-bold text-slate-700">{s.weight} kg</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase">Containers</span>
                      <p className="font-bold text-slate-700">{s.packageCount} box(es)</p>
                    </div>
                  </div>
                </div>

                {/* Photos and documents brief indicators */}
                <div className="flex items-center gap-3 text-[10px] text-slate-400 bg-slate-50 p-2 rounded-lg border border-slate-150">
                  <span className="flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                    Photos: <strong className="text-slate-700">{s.photos.length}</strong>
                  </span>
                  
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    Docs: <strong className="text-slate-700">{s.documents.length}</strong>
                  </span>
                </div>

                {/* Operations Actions bar (Floor staff processes status pivots here) */}
                <div className="border-t border-slate-100 pt-3 flex flex-wrap gap-2 items-center justify-between">
                  {/* Status update selector */}
                  <select
                    value={s.status}
                    onChange={(e) => {
                      updateShipmentStatus(s.id, e.target.value as ShipmentStatus, currentUser.id, `Status update on sorting floor BOM-01`);
                      onReload();
                    }}
                    className="bg-slate-50 border border-slate-300 px-2 py-1.5 rounded text-[11px] font-semibold text-slate-800 focus:outline-none"
                  >
                    <option value="Manifested">Manifested</option>
                    <option value="Arrived">Arrived</option>
                    <option value="Custom Clearance">Custom Clearance</option>
                    <option value="Last mile partner assigned">Last mile partner assigned</option>
                  </select>

                  <div className="flex items-center gap-1.5 text-xs">
                    {/* Quick photo trigger */}
                    <button
                      onClick={() => handleSnapPhoto(s.id)}
                      className="p-1.5 border border-slate-300 bg-white hover:bg-slate-50 rounded text-slate-650 cursor-pointer"
                      title="Simulate scanning & snapping parcel verification camera"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>

                    {/* Quick doc trigger */}
                    <button
                      onClick={() => setUploadAwb(s.id)}
                      className="p-1.5 border border-slate-300 bg-white hover:bg-slate-50 rounded text-slate-650 cursor-pointer"
                      title="Attach formal documents"
                    >
                      <FileText className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setViewShipment(s)}
                      className="px-3 py-1.5 bg-indigo-550 text-white rounded font-bold hover:bg-indigo-600 text-[10px] cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* SHIPMENT DETAIL DRAWER / INSPECTION MODAL */}
      {viewShipment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            <div className="bg-slate-50 px-5 py-4 border-b flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-none">Cargo Waybill Certificate</h3>
                <p className="text-[10px] text-indigo-750 font-mono mt-1 font-bold">{viewShipment.id}</p>
              </div>
              <button onClick={() => setViewShipment(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-5 space-y-5 text-xs font-sans">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold mb-0.5">Assigned Customer</span>
                  <p className="font-bold text-slate-800">
                    {users.find(u => u.id === viewShipment.assignedUserId)?.companyName || 'Unassigned'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold mb-0.5">Commodity Category</span>
                  <p className="font-semibold text-slate-800">{viewShipment.commodityDescription || 'General Cargo'}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold mb-0.5">Delivery Location Details</span>
                <p className="font-semibold text-slate-800">{viewShipment.receiverName}</p>
                <p className="text-slate-600 text-xs mt-0.5 leading-snug">{viewShipment.receiverAddress}</p>
                <p className="font-semibold text-slate-700 mt-1">{viewShipment.city}, {viewShipment.state} - {viewShipment.pincode}</p>
              </div>

              {/* Status History Logs (Immensely detailed!) */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
                <span className="text-[10px] text-indigo-750 font-bold block uppercase tracking-wider">Facility Audit Steps</span>
                
                <div className="relative pl-5 space-y-4 border-l border-slate-200 py-1 ml-1.5">
                  {viewShipment.statusHistory.map((step, k) => (
                    <div key={k} className="relative text-[11px] leading-relaxed">
                      <span className="absolute -left-[24.5px] top-1.5 w-2 h-2 rounded-full bg-indigo-650" />
                      <div className="flex justify-between items-start gap-4">
                        <strong className="text-slate-850 block">{step.status}</strong>
                        <span className="text-[9px] text-slate-400 font-mono whitespace-nowrap">
                          {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {step.remarks && <p className="text-slate-500 text-[10px]">{step.remarks}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Verifications Snaps list */}
              {viewShipment.photos.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Verifiable Cargo Snapshots</span>
                  <div className="flex gap-2.5 flex-wrap">
                    {viewShipment.photos.map((ph, idx) => (
                      <div key={idx} className="w-20 h-20 border rounded-lg bg-slate-100 overflow-hidden relative">
                        <img src={ph} alt="Cargo confirmation check" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <span className="absolute bottom-1 right-1 text-[9px] bg-slate-900/70 text-white px-1 rounded">
                          SNAP-{idx+1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Documents verification */}
              {viewShipment.documents.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide block font-bold">Files catalog</span>
                  <div className="divide-y border border-slate-200 rounded-lg">
                    {viewShipment.documents.map(doc => (
                      <div key={doc.id} className="p-2 bg-slate-50 text-[11px] flex justify-between items-center text-slate-700">
                        <div className="truncate pr-4">
                          <p className="font-semibold text-slate-800">{doc.name}</p>
                          <p className="text-[9px] text-slate-400">Attached by: {doc.addedBy}</p>
                        </div>
                        <span className="text-[9px] text-slate-500 font-semibold">{doc.size}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-slate-50 px-5 py-4 border-t flex justify-end gap-3.5">
              <button
                onClick={() => setViewShipment(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE INCOMING CARGO RECEIVE MODAL */}
      {isIncomingOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="bg-slate-50 px-5 py-4 border-b flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Scan & Receive New Incoming Parcel</h3>
              <button onClick={() => setIsIncomingOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form onSubmit={handleCreateIncoming} className="flex-1 overflow-auto p-6 space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Receiver Name *</label>
                  <input
                    type="text"
                    required
                    value={incomingField.receiverName}
                    onChange={(e) => setIncomingField({ ...incomingField, receiverName: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    placeholder="Receiver Name"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Receiver Mobile *</label>
                  <input
                    type="text"
                    required
                    value={incomingField.receiverMobile}
                    onChange={(e) => setIncomingField({ ...incomingField, receiverMobile: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="+91 Mobile"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Receiver Full Address *</label>
                <textarea
                  required
                  rows={2}
                  value={incomingField.receiverAddress}
                  onChange={(e) => setIncomingField({ ...incomingField, receiverAddress: e.target.value })}
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                  placeholder="Receiver Address Line"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={incomingField.city}
                    onChange={(e) => setIncomingField({ ...incomingField, city: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="City Name"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={incomingField.state}
                    onChange={(e) => setIncomingField({ ...incomingField, state: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="State Name"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={incomingField.pincode}
                    onChange={(e) => setIncomingField({ ...incomingField, pincode: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="6 Digits"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={incomingField.weight}
                    onChange={(e) => setIncomingField({ ...incomingField, weight: Number(e.target.value) })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Package Count *</label>
                  <input
                    type="number"
                    required
                    value={incomingField.packageCount}
                    onChange={(e) => setIncomingField({ ...incomingField, packageCount: Number(e.target.value) })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Assign to Customer Account</label>
                <select
                  value={incomingField.assignedUserId}
                  onChange={(e) => setIncomingField({ ...incomingField, assignedUserId: e.target.value })}
                  className="w-full bg-slate-50 px-3 py-2 border text-slate-705 rounded-lg focus:outline-none"
                >
                  <option value="unassigned">Keep unassigned</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.companyName || c.name}</option>
                  ))}
                </select>
              </div>

              <div className="text-right pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsIncomingOpen(false)}
                  className="px-4 py-2 border hover:bg-slate-50 text-slate-700 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors"
                >
                  Confirm Cargo check-in
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONSOLIDATION INPUT DETAIL SUBMIT MODAL */}
      {isConsolidating && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="bg-slate-50 px-5 py-4 border-b flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Define Consolidated Container Destination</h3>
              <button onClick={() => setIsConsolidating(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form onSubmit={handleConsolidationSubmit} className="flex-1 overflow-auto p-6 space-y-4 text-xs font-sans">
              <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-indigo-850 flex items-start gap-2.5">
                <Layers className="w-5 h-5 text-indigo-650 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold">Consolidation Bundle Active</p>
                  <p className="text-[11px] leading-relaxed">
                    You are consolidating <strong className="font-mono text-indigo-900 font-extrabold">{selectedAWBs.length} AWBs</strong> belonging to the same customer ({
                      users.find(u => u.id === (shipments.find(s => s.id === selectedAWBs[0])?.assignedUserId))?.companyName || 'Unknown customer'
                    }). Total Bundle package counts: {
                      selectedAWBs.reduce((sum, id) => sum + (shipments.find(s => s.id === id)?.packageCount || 0), 0)
                    } box(es).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Container Consignee Receiver Name *</label>
                  <input
                    type="text"
                    required
                    value={consolidationDetails.receiverName}
                    onChange={(e) => setConsolidationDetails({ ...consolidationDetails, receiverName: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="E.g. Primary Store Hub, Bengaluru"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Container Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={consolidationDetails.receiverMobile}
                    onChange={(e) => setConsolidationDetails({ ...consolidationDetails, receiverMobile: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="E.g. +91 99887 76655"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Consolidated Shipment Destination Address *</label>
                <textarea
                  required
                  rows={2}
                  value={consolidationDetails.receiverAddress}
                  onChange={(e) => setConsolidationDetails({ ...consolidationDetails, receiverAddress: e.target.value })}
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                  placeholder="Primary Warehouse gate or destination retail storage unit details..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">City Name *</label>
                  <input
                    type="text"
                    required
                    value={consolidationDetails.city}
                    onChange={(e) => setConsolidationDetails({ ...consolidationDetails, city: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="E.g. Bengaluru"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">State Region *</label>
                  <input
                    type="text"
                    required
                    value={consolidationDetails.state}
                    onChange={(e) => setConsolidationDetails({ ...consolidationDetails, state: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="E.g. Karnataka"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Postal Pincode *</label>
                  <input
                    type="text"
                    required
                    value={consolidationDetails.pincode}
                    onChange={(e) => setConsolidationDetails({ ...consolidationDetails, pincode: e.target.value })}
                    className="w-full bg-slate-50 px-3 py-2 border rounded-lg focus:outline-none"
                    placeholder="E.g. 560001"
                  />
                </div>
              </div>

              <div className="text-right pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsConsolidating(false)}
                  className="px-4 py-2 border hover:bg-slate-50 text-slate-700 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow transition-colors"
                >
                  Confirm Consolidation & Compile Parent AWB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK DOCUMENT UPLOAD SIMULATION MODAL */}
      {uploadAwb && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-50 px-5 py-3 border-b flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">Attach Document Verification</h3>
              <button onClick={() => setUploadAwb(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddDocument} className="p-5 space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Document File Name</label>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="commercial_invoice_BOM.pdf"
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-semibold uppercase tracking-wider text-[10px] mb-1">Simulated File Size</label>
                <select
                  value={docSize}
                  onChange={(e) => setDocSize(e.target.value)}
                  className="w-full bg-slate-50 px-3 py-2 border rounded-lg"
                >
                  <option value="125 KB">125 KB</option>
                  <option value="420 KB">420 KB</option>
                  <option value="1.2 MB">1.2 MB</option>
                  <option value="3.5 MB">3.5 MB</option>
                </select>
              </div>

              <div className="text-right pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUploadAwb(null)}
                  className="px-4 py-2 border hover:bg-slate-50 rounded-lg text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Attach Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
