/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shipment, User, ShipmentStatus, ClientBranding } from '../types';
import { 
  Package, LayoutGrid, MapPin, Calendar, Clock, Eye, Download, FileText, 
  FileSignature, AlertCircle, Info, CreditCard, ChevronRight, X, ArrowUpRight, Sparkles, CheckCircle2, ChevronDown
} from 'lucide-react';
import { updateClientBranding, editShipmentDetails } from '../utils/store';
import { triggerPODDownload } from '../utils/podDownloader';

interface CustomerDashboardProps {
  shipments: Shipment[];
  currentUser: User; // Either John Doe (billing shown) or Jane Smith (billing hidden)
  onReload?: () => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  shipments,
  currentUser,
  onReload,
}) => {
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'shipments' | 'rebranding'>('shipments');
  const [previewType, setPreviewType] = useState<'tracker' | 'pod'>('tracker');

  // Sender Name & Origin Editing
  const [editSenderAwb, setEditSenderAwb] = useState<string | null>(null);
  const [editSenderName, setEditSenderName] = useState('');
  const [editOrigin, setEditOrigin] = useState('');
  const [editSenderCountry, setEditSenderCountry] = useState('');

  const handleSaveSenderDetails = () => {
    if (!editSenderAwb) return;
    editShipmentDetails(editSenderAwb, {
      senderName: editSenderName,
      origin: editOrigin,
      senderCountry: editSenderCountry,
    }, currentUser.id);

    if (selectedShipment && selectedShipment.id === editSenderAwb) {
      setSelectedShipment({
        ...selectedShipment,
        senderName: editSenderName,
        origin: editOrigin,
        senderCountry: editSenderCountry,
      });
    }

    setEditSenderAwb(null);
    if (onReload) onReload();
  };

  const getColorTheme = (color: string) => {
    switch (color) {
      case 'emerald':
        return {
          bg: 'bg-emerald-600',
          text: 'text-emerald-600',
          border: 'border-emerald-200',
          lightBg: 'bg-emerald-50/50 hover:bg-emerald-100/30',
          badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-100 border',
          ringClass: 'focus:ring-emerald-500',
          accentBtn: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
        };
      case 'rose':
        return {
          bg: 'bg-rose-600',
          text: 'text-rose-600',
          border: 'border-rose-200',
          lightBg: 'bg-rose-50/50 hover:bg-rose-100/30',
          badgeBg: 'bg-rose-50 text-rose-700 border-rose-100 border',
          ringClass: 'focus:ring-rose-505',
          accentBtn: 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20'
        };
      case 'orange':
        return {
          bg: 'bg-orange-500',
          text: 'text-orange-500',
          border: 'border-orange-200',
          lightBg: 'bg-orange-50/50 hover:bg-orange-100/30',
          badgeBg: 'bg-orange-50 text-orange-700 border-orange-150 border',
          ringClass: 'focus:ring-orange-550',
          accentBtn: 'bg-orange-505 hover:bg-orange-600 shadow-orange-500/20'
        };
      case 'violet':
        return {
          bg: 'bg-violet-600',
          text: 'text-violet-600',
          border: 'border-violet-200',
          lightBg: 'bg-violet-50/50 hover:bg-violet-100/30',
          badgeBg: 'bg-violet-50 text-violet-700 border-violet-150 border',
          ringClass: 'focus:ring-violet-505',
          accentBtn: 'bg-violet-600 hover:bg-violet-700 shadow-violet-505/20'
        };
      case 'amber':
        return {
          bg: 'bg-amber-500',
          text: 'text-amber-500',
          border: 'border-amber-200',
          lightBg: 'bg-amber-50/50 hover:bg-amber-100/30',
          badgeBg: 'bg-amber-50 text-amber-700 border-amber-150 border',
          ringClass: 'focus:ring-amber-505',
          accentBtn: 'bg-amber-500 hover:bg-amber-600 shadow-amber-520/20'
        };
      default: // blue
        return {
          bg: 'bg-blue-600',
          text: 'text-blue-600',
          border: 'border-blue-200',
          lightBg: 'bg-blue-50/50 hover:bg-blue-100/30',
          badgeBg: 'bg-blue-50 text-blue-700 border-blue-100 border',
          ringClass: 'focus:ring-blue-500',
          accentBtn: 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
        };
    }
  };

  // Filter assigned shipments
  const myShipments = shipments.filter(s => s.assignedUserId === currentUser.id);

  // Stats Counters
  const activeShipmentsCount = myShipments.filter(s => s.status !== 'Delivered').length;
  const completedShipmentsCount = myShipments.filter(s => s.status === 'Delivered').length;
  const totalPackagesReceived = myShipments.reduce((sum, s) => sum + s.packageCount, 0);

  // In compliance with Billing Visibility System: check if admin enabled billing for this customer
  const canSeeBilling = currentUser.showBilling === true;

  // Let's calculate financial elements (Only if enabled)
  const totalOutstandingBilling = canSeeBilling 
    ? myShipments.reduce((sum, s) => sum + ((s.courierCharge || 0) + (s.storageCharge || 0) + (s.fulfillmentCharge || 0)), 0)
    : 0;

  // Initialize branding form values
  const initialBranding = currentUser.branding || {
    brandName: currentUser.companyName || 'My Brand',
    brandLogoText: '📦 LOGI',
    brandAccentColor: 'blue',
    brandHeroTitle: 'Live Cargo Tracking Map',
    brandHeroSub: 'Track waybills, logistics transitions and digital proof of delivery parameters.',
    podTemplateStyle: 'standard',
    podHeaderNote: 'Official Logistics Handover Doc Unit',
    podFooterNote: 'Verify physical cargo unit box integrity upon receiving. Contact dispatch service with issues.'
  };

  const [brandName, setBrandName] = useState(initialBranding.brandName || '');
  const [brandLogoText, setBrandLogoText] = useState(initialBranding.brandLogoText || '');
  const [brandAccentColor, setBrandAccentColor] = useState(initialBranding.brandAccentColor || 'blue');
  const [brandHeroTitle, setBrandHeroTitle] = useState(initialBranding.brandHeroTitle || 'Live Cargo Tracking Map');
  const [brandHeroSub, setBrandHeroSub] = useState(initialBranding.brandHeroSub || 'Track waybills, logistics transitions and digital proof of delivery parameters.');
  const [podTemplateStyle, setPodTemplateStyle] = useState(initialBranding.podTemplateStyle || 'standard');
  const [podHeaderNote, setPodHeaderNote] = useState(initialBranding.podHeaderNote || 'Official Logistics Handover Doc Unit');
  const [podFooterNote, setPodFooterNote] = useState(initialBranding.podFooterNote || 'Verify physical cargo unit box integrity upon receiving. Contact dispatch with issues.');
  const [businessCountry, setBusinessCountry] = useState(currentUser.businessCountry || 'India');

  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: ClientBranding = {
      brandName,
      brandLogoText,
      brandAccentColor,
      brandHeroTitle,
      brandHeroSub,
      podTemplateStyle,
      podHeaderNote,
      podFooterNote
    };
    updateClientBranding(currentUser.id, updated, currentUser.id, businessCountry);
    setIsSavedSuccessfully(true);
    setTimeout(() => {
      setIsSavedSuccessfully(false);
    }, 4000);
    if (onReload) onReload();
  };

  const brandingColors = [
    { id: 'blue', name: 'Blue Sky', colorClass: 'bg-blue-600', ringClass: 'focus:ring-blue-500', textClass: 'text-blue-600', hoverClass: 'hover:bg-blue-50' },
    { id: 'emerald', name: 'Emerald Forest', colorClass: 'bg-emerald-600', ringClass: 'focus:ring-emerald-500', textClass: 'text-emerald-600', hoverClass: 'hover:bg-emerald-50' },
    { id: 'rose', name: 'Rose Blossom', colorClass: 'bg-rose-600', ringClass: 'focus:ring-rose-500', textClass: 'text-rose-600', hoverClass: 'hover:bg-rose-50' },
    { id: 'orange', name: 'Saffron Glow', colorClass: 'bg-orange-500', ringClass: 'focus:ring-orange-500', textClass: 'text-orange-500', hoverClass: 'hover:bg-orange-50' },
    { id: 'violet', name: 'Cyber Orchid', colorClass: 'bg-violet-600', ringClass: 'focus:ring-violet-500', textClass: 'text-violet-600', hoverClass: 'hover:bg-violet-50' },
    { id: 'amber', name: 'Sunset Gold', colorClass: 'bg-amber-500', ringClass: 'focus:ring-amber-500', textClass: 'text-amber-500', hoverClass: 'hover:bg-amber-50' }
  ];

  const activeColor = brandingColors.find(c => c.id === brandAccentColor) || brandingColors[0];

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 font-sans space-y-6 focus-outline">
      {/* Top Welcome Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-5 border-slate-205 gap-4">
        <div>
          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100 font-extrabold uppercase font-mono tracking-wider">
            Client Warehouse Portal
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1.5">Welcome back, {currentUser.name}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Managing logistics for <strong className="font-semibold text-slate-700">{currentUser.companyName || 'Private Account'}</strong>
          </p>
        </div>

        {canSeeBilling && (
          <div className="bg-indigo-600/5 border border-indigo-100 p-4 rounded-xl flex items-center gap-4 text-xs shrink-0">
            <div className="p-2 bg-indigo-600 rounded-lg text-white">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Statement Ledger Outstanding</span>
              <p className="text-lg font-bold font-mono text-indigo-950 mt-0.5">₹ {totalOutstandingBilling.toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>

      {/* Workspace Menu Subtabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveWorkspaceTab('shipments')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all leading-none focus:outline-none cursor-pointer ${
            activeWorkspaceTab === 'shipments'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Waybills & Cargo Tracking ({myShipments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveWorkspaceTab('rebranding')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all leading-none flex items-center gap-1.5 focus:outline-none cursor-pointer ${
            activeWorkspaceTab === 'rebranding'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          White-Label & POD Branding Customizer
        </button>
      </div>

      {activeWorkspaceTab === 'shipments' ? (
        <>
          {/* Stats Counters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-slate-300">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Convections</span>
              <div className="flex items-end justify-between mt-3">
                <p className="text-3xl font-light font-display text-slate-900 leading-none">{activeShipmentsCount} <span className="text-xs font-normal text-slate-400">AWBs</span></p>
                <span className="text-[10px] text-blue-600 font-medium pb-0.5">In Transition</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-slate-300">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Completed Deliveries</span>
              <div className="flex items-end justify-between mt-3">
                <p className="text-3xl font-light font-display text-slate-900 leading-none">{completedShipmentsCount} <span className="text-xs font-normal text-slate-400">AWBs</span></p>
                <span className="text-[10px] text-emerald-600 font-medium pb-0.5">POD Compiled</span>
              </div>
            </div>

            <div className="bg-slate-950 text-white border border-slate-900 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gross Items Accounted</span>
              <div className="flex items-end justify-between mt-3">
                <p className="text-3xl font-light font-display text-white leading-none">{totalPackagesReceived} <span className="text-xs font-normal text-slate-500">Units</span></p>
                <span className="text-[10px] text-slate-400 font-medium pb-0.5">Itemized Units</span>
              </div>
            </div>
          </div>

          {/* Billing visibility hint for evaluating the prototype */}
          <div className="bg-slate-50 border border-slate-205 rounded-xl p-4 flex gap-3.5 items-start">
            <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-650 space-y-1">
              <strong className="block font-bold">Dynamic Billing Guard Activation</strong>
              <p className="leading-relaxed">
                {canSeeBilling ? (
                  <span>
                    Your billing visibility is <strong className="text-indigo-750 font-bold">REVEALED (Admin authorization active)</strong>. Detailed courier, storage, and platform fulfillment costs are visible on waybill inspecting forms. Impersonate <strong className="font-semibold text-slate-800">Jane Smith</strong> inside the Sandbox Controller at the very top to observe complete pricing hide.
                  </span>
                ) : (
                  <span>
                    Your billing visibility is <strong className="text-amber-600 font-bold">HIDDEN (Admin security active)</strong>. Price, invoice metrics, outstanding charges, and statements are entirely blacklisted. You can query cargos and map milestones anonymously under platform white-labels. Toggle John Doe to view statements.
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* SHIPMENTS LIST TABLE */}
          <div className="bg-white border rounded-xl overflow-hidden shadow-sm space-y-4">
            <div className="px-5 py-4 border-b">
              <h3 className="text-sm font-bold text-slate-900">Your Appointed Waybills</h3>
              <p className="text-xs text-slate-500">Track and inspect documents assigned to your business identity.</p>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold border-b">
                    <th className="p-4 uppercase">Platform AWB</th>
                    <th className="p-4 uppercase">Receiver Name</th>
                    <th className="p-4 uppercase">Delivery Nodes</th>
                    <th className="p-4 uppercase">Scope specs</th>
                    <th className="p-4 uppercase font-semibold">Priority Level</th>
                    {canSeeBilling && <th className="p-4 uppercase text-right">Fulfillment Charges</th>}
                    <th className="p-4 uppercase">Transit State</th>
                    <th className="p-4 uppercase text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-700">
                  {myShipments.length === 0 ? (
                    <tr>
                      <td colSpan={canSeeBilling ? 8 : 7} className="p-10 text-center text-slate-400">
                        <Package className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                        <p className="font-semibold text-sm">No shipments currently assigned</p>
                        <p className="text-xs text-slate-400 mt-0.5">As Admin manifests incoming shipments and allocates elements, entries populate here.</p>
                      </td>
                    </tr>
                  ) : (
                    myShipments.map(s => {
                      const grossCost = (s.courierCharge || 0) + (s.storageCharge || 0) + (s.fulfillmentCharge || 0);
                      
                      return (
                        <tr key={s.id} className="hover:bg-slate-50/40 transition-colors font-sans">
                          <td className="p-4 font-mono font-bold text-indigo-705 leading-relaxed">
                            <span>{s.id}</span>
                            {s.isConsolidated && (
                              <span className="block mt-0.5 text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded max-w-fit uppercase">
                                Consolidated Bundle
                              </span>
                            )}
                          </td>

                          <td className="p-4 font-semibold text-slate-800">
                            {s.receiverName}
                          </td>

                          <td className="p-4">
                            <span className="block font-medium text-slate-700">{s.city}</span>
                            <span className="text-[10px] text-slate-400 block">{s.state} - {s.pincode}</span>
                          </td>

                          <td className="p-4 leading-normal">
                            <span className="block font-bold mt-0.5">{s.weight} kg</span>
                            <span className="text-[10px] text-slate-400 block">{s.packageCount} package(s)</span>
                          </td>

                          <td className="p-4">
                            <span className={`px-2 py-0.5 border text-[10px] font-semibold rounded-full ${
                              s.priority === 'Express' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                              s.priority === 'Priority' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                              'bg-slate-50 text-slate-700 border-slate-100'
                            }`}>
                              {s.priority}
                            </span>
                          </td>

                          {canSeeBilling && (
                            <td className="p-4 text-right font-mono font-bold text-slate-850">
                              ₹ {grossCost.toLocaleString()}
                            </td>
                          )}

                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-bold text-indigo-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                              {s.status}
                            </span>
                          </td>

                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedShipment(s)}
                              className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 font-bold rounded text-slate-700 transition"
                            >
                              Inspect Tracking Map
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* WHITE LABEL BRAND DESIGN WORKSPACE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
          
          {/* REBRANDING EDITOR FORM (LEFT) */}
          <div className="lg:col-span-5 space-y-6">
            
            <form onSubmit={handleSaveBranding} className="space-y-6">
              
              {/* BRAND ASSETS CARD */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="border-b pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">1. Brand Identity Assets</h3>
                    <p className="text-[10px] text-slate-500">Set custom public naming and corporate logotype headers.</p>
                  </div>
                  <Sparkles className="w-5 h-5 text-amber-500" />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">White-Label Brand Name</label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="e.g. Acme Tech Logistics"
                      className="w-full bg-white font-sans text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Client Business Country</label>
                    <input
                      type="text"
                      value={businessCountry}
                      onChange={(e) => setBusinessCountry(e.target.value)}
                      placeholder="e.g. India"
                      className="w-full bg-white font-sans text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
                      required
                    />
                    <span className="text-[9px] text-slate-400 block mt-1">
                      Sets the default sender country on newly manifested cargo shipments.
                    </span>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Logo Text & Brand Icon</label>
                    <input
                      type="text"
                      value={brandLogoText}
                      onChange={(e) => setBrandLogoText(e.target.value)}
                      placeholder="e.g. ⚡ VINTAGE_CO"
                      className="w-full bg-white font-sans font-medium text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
                      required
                    />
                    <span className="text-[9px] text-slate-400 block mt-1">Accepts text characters and system emojis for white-label app identification.</span>
                  </div>

                  {/* Dynamic Color Palette Accent Select */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">Accent Visual Color Palette</label>
                    <div className="grid grid-cols-3 gap-2">
                      {brandingColors.map((color) => {
                        const isSelected = brandAccentColor === color.id;
                        return (
                          <button
                            key={color.id}
                            type="button"
                            onClick={() => setBrandAccentColor(color.id)}
                            className={`p-2 rounded-xl border text-left flex items-center gap-1.5 transition text-[10px] cursor-pointer ${
                              isSelected
                                ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${color.colorClass} shrink-0`} />
                            <span className="truncate font-semibold">{color.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* JUMBOTRON HERO DISPLAY CARD */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">2. Tracking Jumbotron Typography</h3>
                  <p className="text-[10px] text-slate-500">Edit custom welcomes shown on waybill searches.</p>
                </div>

                <div className="space-y-4 font-sans">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Hero Display Title</label>
                    <input
                      type="text"
                      value={brandHeroTitle}
                      onChange={(e) => setBrandHeroTitle(e.target.value)}
                      placeholder="e.g. ACME Live Consignment Tracking Map"
                      className="w-full bg-white text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Hero Narrative Subtitle</label>
                    <textarea
                      value={brandHeroSub}
                      onChange={(e) => setBrandHeroSub(e.target.value)}
                      placeholder="Input custom subtitle notes..."
                      rows={3}
                      className="w-full bg-white text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition leading-normal font-sans"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* POD LAYOUT defaults */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">3. Brand Proof of Delivery (POD) Customization</h3>
                  <p className="text-[10px] text-slate-500">Configure visual themes, legal terms and validation disclaimers.</p>
                </div>

                <div className="space-y-4 font-sans">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">POD Invoice Stamp Layout Style</label>
                    <div className="relative">
                      <select
                        value={podTemplateStyle}
                        onChange={(e) => setPodTemplateStyle(e.target.value as any)}
                        className="w-full bg-white text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 appearance-none font-medium cursor-pointer"
                      >
                        <option value="standard">Standard Corporate (Subtle Border Card)</option>
                        <option value="premium_glass">Premium Glassmorphism (Frosted High-tech Overlay)</option>
                        <option value="elegant_terminal">Elegant Retro Terminal (Bold Monospaced Ledger)</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">POD Header Authorization Legal Stamp</label>
                    <textarea
                      value={podHeaderNote}
                      onChange={(e) => setPodHeaderNote(e.target.value)}
                      placeholder="Input legal docket terms..."
                      rows={2}
                      className="w-full bg-white text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition leading-normal font-sans"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">POD Footer Instructions & Claims Note</label>
                    <textarea
                      value={podFooterNote}
                      onChange={(e) => setPodFooterNote(e.target.value)}
                      placeholder="Input support claims footnote..."
                      rows={2.5}
                      className="w-full bg-white text-xs p-2.5 rounded-xl text-slate-800 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition leading-normal font-sans"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* SAVE CTA BUTTON */}
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold font-sans transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2"
                >
                  Save & Publish White-Label Configurations
                </button>
              </div>

              {isSavedSuccessfully && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-150 rounded-xl text-xs text-emerald-800 font-sans flex items-center gap-2">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-bold">Configurations successfully published!</p>
                    <p className="text-[10px] text-emerald-600 mt-0.5">Your settings have loaded onto the live Public Tracking system and POD generation engines.</p>
                  </div>
                </div>
              )}

            </form>

          </div>

          {/* DYNAMIC REAL-TIME SIMULATOR (RIGHT COLUMN - col: 7) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 shadow-xs top-6 sticky space-y-4">
            
            <div className="flex items-center justify-between border-b pb-4.5">
              <div>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">Workspace Interactive Sandbox</span>
                <h4 className="text-xs font-bold text-slate-900 mt-0.5 font-sans">Real-time Device Mockup Monitor</h4>
              </div>

              {/* Selector tabs for preview: Tracker vs. POD document layout */}
              <div className="flex bg-slate-100 p-0.5 rounded-lg border font-sans">
                <button
                  type="button"
                  onClick={() => setPreviewType('tracker')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition cursor-pointer ${
                    previewType === 'tracker'
                      ? `${getColorTheme(brandAccentColor).bg} text-white shadow-xs`
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Live Tracker UI
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewType('pod')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition cursor-pointer ${
                    previewType === 'pod'
                      ? `${getColorTheme(brandAccentColor).bg} text-white shadow-xs`
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Custom POD Certificate
                </button>
              </div>
            </div>

            {/* Simulated Desktop Browser Window */}
            <div className="border border-slate-200 rounded-3xl overflow-hidden shadow-md flex flex-col h-[520px] bg-slate-50 font-sans">
              
              {/* Browser Address Bar Chrome layout */}
              <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center justify-between shrink-0 gap-4">
                <div className="flex gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                </div>
                
                <div className="bg-white border rounded px-3 py-0.5 text-[9px] text-slate-400 font-mono flex-1 text-center truncate select-none shadow-xs">
                  https://tracker.{brandName.toLowerCase().replace(/\s+/g, '') || 'logisos'}.in/track/IND2606040005
                </div>

                <div className="w-12" />
              </div>

              {/* Preview Window Canvas frame body */}
              <div className="flex-1 overflow-auto p-5 space-y-5 bg-white select-none">
                
                {previewType === 'tracker' ? (
                  /* SIMULATOR PUBLIC TRACKING PREVIEW */
                  <div className="space-y-4 font-sans">
                    {/* Header bar branded */}
                    <div className="flex items-center justify-between border-b pb-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[11px] font-display text-slate-900 tracking-tight">{brandLogoText || '📦 EXP'}</span>
                      </div>
                      <span className={`text-[10px] font-bold ${activeColor.textClass} tracking-widest uppercase`}>{brandName || 'CARGO'}</span>
                    </div>

                    {/* Jumbotron section */}
                    <div className="text-center py-6 px-4 bg-slate-50 rounded-2xl relative border border-slate-100 overflow-hidden">
                      {/* Accent color top line inside preview */}
                      <div className={`absolute top-0 left-0 right-0 h-1 ${getColorTheme(brandAccentColor).bg}`} />
                      
                      <h5 className="text-sm font-black text-slate-900 tracking-tight leading-snug">{brandHeroTitle || 'Live Cargo Tracking Map'}</h5>
                      <p className="text-[10px] text-slate-400 mt-1.5 max-w-xs mx-auto leading-normal">{brandHeroSub || 'Track transport milestones.'}</p>

                      <div className="mt-4 flex items-center bg-white border border-slate-200 rounded-lg p-1 max-w-xs mx-auto">
                        <span className="text-[10px] font-mono text-slate-400 flex-1 text-left pl-2">IND2606040005</span>
                        <span className={`px-2 py-1 text-[8px] font-bold text-white rounded ${getColorTheme(brandAccentColor).bg} leading-none`}>SEARCH</span>
                      </div>
                    </div>

                    {/* Sim tracking waybill timeline */}
                    <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-4">
                      <div className="flex justify-between items-center text-[10px] border-b pb-2">
                        <span className="text-slate-400">WAYBILL: <strong className="font-mono text-slate-900">IND2606040005</strong></span>
                        <span className={`font-extrabold px-2 py-0.5 rounded text-[8px] ${getColorTheme(brandAccentColor).badgeBg}`}>IN TRANSIT</span>
                      </div>

                      <div className="relative pl-4 border-l border-slate-100 space-y-4 py-1 ml-1 text-[9px]">
                        <div className="relative">
                          <span className={`absolute -left-[19px] top-1 w-2 h-2 rounded-full border-2 bg-white ${getColorTheme(brandAccentColor).bg} ${getColorTheme(brandAccentColor).border}`} />
                          <div className="flex justify-between text-slate-900 font-bold">
                            <span>Sorting Hub Arrival (Consolidated)</span>
                            <span className="font-mono text-slate-400">10:45 AM</span>
                          </div>
                          <p className="text-[8px] text-slate-400 font-normal">Dispatched out of Bay gate code BOM-01</p>
                        </div>
                        <div className="relative">
                          <span className="absolute -left-[19px] top-1 w-2 h-2 rounded-full border bg-white border-slate-300" />
                          <div className="flex justify-between text-slate-500 font-medium">
                            <span>Received at Warehouse Node</span>
                            <span className="font-mono text-slate-400">07:22 AM</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  /* SIMULATOR POD INVOICE PREVIEW */
                  <div className="space-y-4">
                    
                    {/* Render different styling frames depending on podTemplateStyle */}
                    {podTemplateStyle === 'standard' && (
                      <div className="border border-slate-200 bg-white rounded-2xl p-4 shadow-sm space-y-3">
                        <div className="flex justify-between items-center border-b pb-2">
                          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Proof of Delivery (Standard)</span>
                          <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-widest">VERIFIED</span>
                        </div>

                        <div className="text-[10px] text-slate-500 py-1 italic font-medium text-center font-sans">
                          "{podHeaderNote || 'Official Logistics Handover Doc Unit'}"
                        </div>

                        <div className="bg-slate-50 p-2.5 rounded-lg border text-[9px] space-y-2 font-mono">
                          <div className="flex justify-between text-slate-500">
                            <span>Client Name:</span>
                            <span className="text-slate-900 font-medium">{brandName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Delivery Token-ID:</span>
                            <span className="text-slate-900 font-semibold">IND2606040005-POD</span>
                          </div>
                          <div className="flex justify-between text-slate-500">
                            <span>Delivery Timestamp:</span>
                            <span className="font-semibold text-slate-900 font-mono">2026-06-04 @ 10:45 AM</span>
                          </div>
                        </div>

                        <div className="pt-1.5 border-t border-dashed">
                          <span className="text-[8px] text-slate-400 font-mono block leading-relaxed uppercase">Docket Footnote:</span>
                          <p className="text-[8.5px] text-slate-500 mt-0.5 leading-relaxed font-sans">{podFooterNote || 'Verify package box upon receiving.'}</p>
                        </div>
                      </div>
                    )}

                    {podTemplateStyle === 'premium_glass' && (
                      <div className={`border-2 ${getColorTheme(brandAccentColor).border} bg-slate-50/70 backdrop-blur-md rounded-2xl p-4 shadow-lg space-y-3 relative overflow-hidden`}>
                        {/* Glow corner asset */}
                        <div className={`absolute -right-6 -top-6 w-16 h-16 rounded-full ${getColorTheme(brandAccentColor).bg} opacity-10 blur-xl`} />
                        
                        <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
                          <div className="flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${getColorTheme(brandAccentColor).bg}`} />
                            <span className="text-[9px] uppercase font-bold text-slate-850 tracking-wide">Premium Glassmorphism POD</span>
                          </div>
                          <span className={`${getColorTheme(brandAccentColor).bg} text-white text-[7px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider`}>SECURED LOCK</span>
                        </div>

                        <div className="bg-white/95 p-2 border border-slate-100 rounded-xl flex items-center justify-center text-center">
                          <div className="text-[9px] text-slate-700 font-semibold tracking-tight leading-relaxed font-sans">
                            "{podHeaderNote || 'Official Logistics Handover Doc Unit'}"
                          </div>
                        </div>

                        <div className="bg-slate-100/50 p-2.5 rounded-xl text-[9px] space-y-1.5 border border-slate-200/55 font-mono">
                          <div className="flex justify-between text-slate-500">
                            <span>Carrier Identity:</span>
                            <strong className="text-slate-900 font-bold font-sans">{brandLogoText || '📦'} {brandName}</strong>
                          </div>
                          <div className="flex justify-between text-slate-500">
                            <span>Token-ID:</span>
                            <span className="font-mono font-medium text-slate-800">IND2606040005-POD</span>
                          </div>
                          <div className="flex justify-between text-slate-500 items-center">
                            <span>Delivery Timestamp:</span>
                            <span className="font-semibold font-mono text-slate-900">2026-06-04 @ 10:45 AM</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/60 leading-normal">
                          <span className="text-[8px] text-slate-400 font-semibold block uppercase">Claim Guidelines Footnote:</span>
                          <p className="text-[8.5px] text-slate-500 mt-0.5 font-medium leading-relaxed font-sans">{podFooterNote || 'Verify package box upon receiving.'}</p>
                        </div>
                      </div>
                    )}

                    {podTemplateStyle === 'elegant_terminal' && (
                      <div className="border-2 border-slate-950 bg-slate-950 text-slate-200 rounded-xl p-4 shadow-xl space-y-3 font-mono text-[9px] leading-relaxed">
                        <div className="text-center font-bold tracking-widest border-b border-dashed border-slate-800 pb-2">
                          *** {brandLogoText || 'SYSTEM'} POD VERIFICATION ***
                        </div>

                        <div className="border border-slate-805 p-2 text-slate-300">
                          HEADER TERM LOGIC:
                          <p className="font-semibold text-slate-100 mt-0.5">"{podHeaderNote || 'Official Logistics Handover Doc Unit'}"</p>
                        </div>

                        <div className="space-y-1 py-1">
                          <p>CLIENT VALUE..... [{brandName}]</p>
                          <p>DOCKET HASH..... [IND2606040005-POD]</p>
                          <p>DELIVERY TIME... [2026-06-04 @ 10:45 AM]</p>
                          <p>DELIVERY STATUS.. [DELIVERY VERIFIED]</p>
                        </div>

                        <div className="border-t border-dashed border-slate-850 pt-2 text-slate-400 text-[8px]">
                          DISCLAIMER & CLAIMS POLICY:
                          <p className="text-slate-300 mt-0.5 font-sans leading-relaxed">{podFooterNote || 'Verify package box upon receiving.'}</p>
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>

              {/* Mock Device physical scale bar footer */}
              <div className="p-2.5 bg-slate-50 border-t border-slate-150 text-center text-[9px] font-mono font-medium text-slate-400 shrink-0">
                ACTIVE COUPLER CHANNELS OUT: VITE.PREVIEW.ACTIVE
              </div>

            </div>

          </div>

        </div>
      )}

      {/* DETAILED TRACKING MODAL SPECIFIC FOR CUSTOMER */}
      {selectedShipment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
          <div className="bg-white border rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-slate-50 px-5 py-4 border-b flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-indigo-600 block">Waybill Certificate Platform AWB</span>
                <h3 className="text-base font-extrabold font-mono text-slate-900 leading-none mt-1">{selectedShipment.id}</h3>
              </div>
              <button
                onClick={() => setSelectedShipment(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-auto p-6 space-y-6 text-xs text-slate-750 font-sans">
              
              {/* White Label check: Verify no courier names represent themselves on detail map */}
              <div className="flex justify-between border-b pb-4 gap-4 flex-wrap">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Transit Milestones Status</span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-indigo-705 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg text-xs">
                    <span className="w-2 h-2 rounded-full bg-indigo-650 animate-pulse" />
                    {selectedShipment.status}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Priority Service Rating</span>
                  <span className={`px-2.5 py-1 border text-[11px] font-semibold rounded-lg ${
                    selectedShipment.priority === 'Express' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                    selectedShipment.priority === 'Priority' ? 'bg-amber-50 text-amber-500 border-amber-200' :
                    'bg-slate-50 text-slate-500 border-slate-200'
                  }`}>
                    {selectedShipment.priority} Service
                  </span>
                </div>
              </div>

              {/* Courier pricing summary block (visible if allowed) */}
              {canSeeBilling ? (
                <div className="bg-slate-50 rounded-xl p-4 border border-indigo-100 space-y-3.5">
                  <span className="text-[10px] text-indigo-700 font-bold block uppercase tracking-wider">Commercial billing breakdown</span>
                  
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-white p-2 text-slate-700 rounded border">
                      <span className="text-[9px] text-slate-400 block uppercase">Courier Charges</span>
                      <strong className="font-mono text-slate-900 block mt-0.5">₹ {selectedShipment.courierCharge || 0}</strong>
                    </div>

                    <div className="bg-white p-2 text-slate-700 rounded border">
                      <span className="text-[9px] text-slate-400 block uppercase">Warehouse Storage</span>
                      <strong className="font-mono text-slate-900 block mt-0.5">₹ {selectedShipment.storageCharge || 0}</strong>
                    </div>

                    <div className="bg-white p-2 text-slate-700 rounded border">
                      <span className="text-[9px] text-slate-400 block uppercase font-bold">Platform Ops</span>
                      <strong className="font-mono text-slate-900 block mt-0.5">₹ {selectedShipment.fulfillmentCharge || 0}</strong>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-slate-200 pt-2 flex justify-between font-bold text-slate-900">
                    <span>Total invoiced ledger</span>
                    <span className="font-mono text-indigo-805">
                      ₹ {((selectedShipment.courierCharge || 0) + (selectedShipment.storageCharge || 0) + (selectedShipment.fulfillmentCharge || 0)).toLocaleString()}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl p-3 border text-slate-400 flex items-center gap-2">
                  <AlertCircle className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                  <p className="text-[10px] leading-relaxed">Financial pricing parameters hidden from Customer view under current policy locks.</p>
                </div>
              )}

              {/* Timeline nodes mapping */}
              <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-xs space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-indigo-600" />
                    Facility Transit Timeline
                  </h4>
                  <p className="text-[10px] text-slate-405">Milestones recorded throughout platform lifecycle.</p>
                </div>

                <div className="relative pl-5 space-y-4 border-l border-slate-100 py-1 ml-1.5 text-xs">
                  {selectedShipment.statusHistory.slice().reverse().map((event, index) => {
                    const isLatest = index === 0;
                    return (
                      <div key={index} className="relative">
                        <span className={`absolute -left-[24.5px] top-1.5 w-2 h-2 rounded-full border transition-colors ${
                          isLatest ? 'bg-indigo-650 border-indigo-600 shadow' : 'bg-slate-205 border-slate-200'
                        }`} />

                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <strong className={`font-semibold ${isLatest ? 'text-slate-950 text-sm' : 'text-slate-500'}`}>{event.status}</strong>
                            {event.remarks && <p className="text-slate-400 text-[10px] mt-0.5 font-sans leading-normal">{event.remarks}</p>}
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[10px] text-slate-450 block font-mono">
                              {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className="text-[9px] text-slate-400 block whitespace-nowrap">
                              {new Date(event.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Documents & POD mapping */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Receiver Info */}
                <div className="border rounded-xl p-4 bg-slate-50 space-y-2">
                  <span className="text-[10px] text-slate-405 uppercase font-bold block">Appointed Receiver details</span>
                  <p className="font-extrabold text-slate-800 text-xs leading-normal">{selectedShipment.receiverName}</p>
                  <p className="text-slate-650 leading-relaxed text-[10px]">{selectedShipment.receiverAddress}</p>
                  <p className="font-bold text-slate-705 mt-1">{selectedShipment.city}, {selectedShipment.state} - {selectedShipment.pincode}</p>
                </div>

                {/* Sender/Origin Settings Card */}
                <div className="border rounded-xl p-4 bg-indigo-50/20 border-indigo-100/50 space-y-3 col-span-1 sm:col-span-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-405 uppercase font-bold block">Sender &amp; Origin Identity Settings</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditSenderAwb(selectedShipment.id);
                        setEditSenderName(selectedShipment.senderName || currentUser.companyName || currentUser.name || '');
                        setEditSenderCountry(selectedShipment.senderCountry || businessCountry || 'India');
                        setEditOrigin(selectedShipment.origin || 'Mumbai Central Warehouse');
                      }}
                      className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 active:scale-95 transition-all px-2 py-1 rounded cursor-pointer"
                    >
                      Configure Origin Profile
                    </button>
                  </div>
                  
                  {editSenderAwb === selectedShipment.id ? (
                    <div className="space-y-4 bg-white p-3.5 rounded-xl border border-indigo-100 shadow-sm">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Sender Name</label>
                          <input
                            type="text"
                            value={editSenderName}
                            onChange={(e) => setEditSenderName(e.target.value)}
                            placeholder="e.g. TechCorp Solutions"
                            className="w-full bg-slate-50 border border-slate-250 p-2 text-[10.5px] rounded-lg text-slate-800 font-sans focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Origin Location Node</label>
                          <input
                            type="text"
                            value={editOrigin}
                            onChange={(e) => setEditOrigin(e.target.value)}
                            placeholder="e.g. Warehouse Block C"
                            className="w-full bg-slate-50 border border-slate-250 p-2 text-[10.5px] rounded-lg text-slate-800 font-sans focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Sender Country</label>
                          <input
                            type="text"
                            value={editSenderCountry}
                            onChange={(e) => setEditSenderCountry(e.target.value)}
                            placeholder="e.g. India"
                            className="w-full bg-slate-50 border border-slate-250 p-2 text-[10.5px] rounded-lg text-slate-800 font-sans focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-end gap-2 text-[10px] pt-1">
                        <button
                          type="button"
                          onClick={() => setEditSenderAwb(null)}
                          className="px-2.5 py-1.5 border border-slate-205 hover:bg-slate-50 rounded-lg text-[10.5px] font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveSenderDetails}
                          className="px-3 py-1.5 bg-indigo-600 font-bold text-white rounded-lg text-[10.5px] hover:bg-indigo-700 transition-colors"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3.5 rounded-xl border border-slate-150 text-[10.5px] leading-normal">
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-mono tracking-wider">Sender Identity Name</span>
                        <strong className="text-slate-800 font-bold block mt-0.5">{selectedShipment.senderName || 'Not Handled'}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-mono tracking-wider">Origin Location Node</span>
                        <p className="text-slate-700 font-medium block mt-0.5 break-words">{selectedShipment.origin || 'Not Handled'}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-mono tracking-wider">Sender Origin Country</span>
                        <span className="mt-1 bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded font-extrabold font-mono text-[9.5px] inline-block uppercase">
                          {selectedShipment.senderCountry || businessCountry || 'India'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* POD check */}
                {selectedShipment.pod ? (
                  <div className="border border-indigo-150 rounded-xl p-4 bg-indigo-50/50 space-y-3 relative overflow-hidden font-sans">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-indigo-700 uppercase font-extrabold block">Proof of Delivery Certificate</span>
                      <span className="bg-emerald-600 text-white font-mono text-[8px] px-2 py-0.5 rounded font-extrabold uppercase">
                        {selectedShipment.dispatchMethod === 'Shiprocket' ? 'OTP Verified' : 'Delivery Verified'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-lg border border-slate-200/40 text-[10.5px]">
                      <span className="text-slate-500 font-medium">Delivery Verified Timestamp:</span>
                      <strong className="text-slate-900 font-mono font-bold text-[11px]">{selectedShipment.pod.deliveryDate} @ {selectedShipment.pod.deliveryTime}</strong>
                    </div>

                    {selectedShipment.dispatchMethod === 'Shiprocket' ? (
                      <div className="space-y-2 font-sans [content-visibility:auto]">
                        <div className="bg-white p-2.5 rounded-lg border border-slate-200/60 shadow-xs">
                          <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider">Courier Dispatch Channel</span>
                          <p className="text-xs font-extrabold text-slate-800">{selectedShipment.pod.courierName || 'Shiprocket (Delhivery)'}</p>
                        </div>
                        <div className="bg-emerald-50/50 border border-emerald-100 p-2.5 rounded-lg text-[10.5px] leading-relaxed text-slate-700">
                          <span className="text-[8px] text-emerald-600 font-bold block uppercase tracking-wider mb-0.5">OTP Security Check</span>
                          Waybill handover authorized securely via instant SMS OTP verification code mapped to consignee mobile <strong className="font-mono text-slate-900">{selectedShipment.pod.otpReceiverMobile || selectedShipment.receiverMobile}</strong> on <span className="font-semibold">{selectedShipment.pod.deliveryDate} @ {selectedShipment.pod.deliveryTime}</span>.
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 font-sans [content-visibility:auto]">
                        <div className="bg-white p-2.5 rounded-lg border border-slate-200/60 shadow-xs grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider">Porter Driver</span>
                            <p className="text-xs font-black text-slate-800 leading-tight truncate">{selectedShipment.pod.driverName || 'Rajesh Kumar'}</p>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{selectedShipment.pod.driverPhone || '+91 91100 22334'}</p>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider">Truck Vehicle</span>
                            <p className="text-[10.5px] text-indigo-700 font-mono font-bold mt-1 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 inline-block">
                              {selectedShipment.pod.vehicleNumber || 'KA-03-HL-9011'}
                            </p>
                          </div>
                        </div>
                        <div className="bg-slate-50 border p-2 rounded-lg text-[10px] leading-relaxed text-slate-500 font-mono">
                          Cargo loaded on Porter vehicle <span className="font-bold text-slate-800">{selectedShipment.pod.vehicleNumber || 'KA-03-HL-9011'}</span> and verified at destination coordinator on <span className="font-semibold text-slate-700">{selectedShipment.pod.deliveryDate} @ {selectedShipment.pod.deliveryTime}</span>.
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-[10.5px] font-sans text-slate-700">
                      <span>Consignee: <strong className="text-slate-900 font-bold">{selectedShipment.pod.receiverName}</strong></span>
                      <button
                        onClick={() => triggerPODDownload(selectedShipment, currentUser)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-lg shadow-xs transition-transform active:scale-95 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download POD
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border rounded-xl p-4 bg-slate-50 flex items-center justify-center text-center text-slate-400 text-xs">
                    <div>
                      <Clock className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                      <p className="font-bold">POD Status Pending</p>
                      <p className="text-[10px] text-slate-405 mt-0.5">Proof image compiled upon final driver arrival.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 px-5 py-4 border-t flex justify-end gap-3.5">
              <button
                onClick={() => setSelectedShipment(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Close Tracking Info
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
