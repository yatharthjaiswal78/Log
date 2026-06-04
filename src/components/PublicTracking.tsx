/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shipment, ShipmentStatus, User } from '../types';
import { Search, MapPin, Package, Calendar, Clock, Sparkles, CheckCircle2, User as UserIcon, FileText, FileSignature, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { triggerPODDownload } from '../utils/podDownloader';

interface PublicTrackingProps {
  shipments: Shipment[];
  users: User[];
}

export const PublicTracking: React.FC<PublicTrackingProps> = ({ shipments, users }) => {
  const [searchAWB, setSearchAWB] = useState('');
  const [searchedShipment, setSearchedShipment] = useState<Shipment | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAWB = searchAWB.trim().toUpperCase();
    const found = shipments.find(s => s.id === cleanAWB);
    setSearchedShipment(found || null);
    setHasSearched(true);
  };

  // Find who matches current shipment's client assignment
  const assignedUser = searchedShipment ? users.find(u => u.id === searchedShipment.assignedUserId) : null;
  const branding = assignedUser?.branding;

  // Accents helper corresponding to client colors
  const getAccentColorStyle = (colorId?: string) => {
    switch (colorId) {
      case 'emerald':
        return {
          bgClass: 'bg-emerald-600',
          textClass: 'text-emerald-600',
          borderClass: 'border-emerald-200',
          badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100 border',
          btnClass: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20',
          ringClass: 'focus:ring-emerald-500'
        };
      case 'rose':
        return {
          bgClass: 'bg-rose-600',
          textClass: 'text-rose-600',
          borderClass: 'border-rose-200',
          badgeClass: 'bg-rose-50 text-rose-700 border-rose-100 border',
          btnClass: 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20',
          ringClass: 'focus:ring-rose-500'
        };
      case 'orange':
        return {
          bgClass: 'bg-orange-500',
          textClass: 'text-orange-600',
          borderClass: 'border-orange-200',
          badgeClass: 'bg-orange-50 text-orange-700 border-orange-100 border',
          btnClass: 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20',
          ringClass: 'focus:ring-orange-500'
        };
      case 'violet':
        return {
          bgClass: 'bg-violet-600',
          textClass: 'text-violet-600',
          borderClass: 'border-violet-200',
          badgeClass: 'bg-violet-50 text-violet-700 border-violet-100 border',
          btnClass: 'bg-violet-600 hover:bg-violet-700 shadow-violet-500/20',
          ringClass: 'focus:ring-violet-500'
        };
      case 'amber':
        return {
          bgClass: 'bg-amber-500',
          textClass: 'text-amber-600',
          borderClass: 'border-amber-200',
          badgeClass: 'bg-amber-50 text-amber-700 border-amber-100 border',
          btnClass: 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20',
          ringClass: 'focus:ring-amber-500'
        };
      default: // System default blue/indigo
        return {
          bgClass: 'bg-indigo-600',
          textClass: 'text-indigo-600',
          borderClass: 'border-indigo-200',
          badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-100 border',
          btnClass: 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20',
          ringClass: 'focus:ring-indigo-600'
        };
    }
  };

  const accent = getAccentColorStyle(branding?.brandAccentColor);

  // List of standard statuses in logical sequence to show progress visually
  const statusSequence: ShipmentStatus[] = [
    'Manifested',
    'Arrived',
    'Custom Clearance',
    'Last mile partner assigned',
    'In Transit',
    'Out For Delivery',
    'Delivered'
  ];

  const getStatusIndex = (status: ShipmentStatus) => {
    return statusSequence.indexOf(status);
  };

  const currentStatusIndex = searchedShipment ? getStatusIndex(searchedShipment.status) : -1;

  const getPriorityColor = (priority: Shipment['priority']) => {
    switch (priority) {
      case 'Express':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Priority':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 font-sans focus-outline">
      {/* Search Jumbotron with Dynamic White-Label settings */}
      <div className="text-center mb-10">
        
        {/* If branding is found, show custom header logo block */}
        {branding && (
          <div className="flex items-center justify-center gap-1.5 mb-3 font-sans">
            <span className="text-xs font-bold px-2.5 py-0.5 bg-slate-900 text-white rounded font-mono">
              {branding.brandLogoText || '📦'}
            </span>
            <span className={`text-[11px] font-bold tracking-widest uppercase ${accent.textClass}`}>
              {branding.brandName || 'CARGO'}
            </span>
          </div>
        )}

        <h1 className="text-3.5xl font-black text-slate-900 tracking-tight mb-2">
          {branding?.brandHeroTitle || 'Universal Cargo Tracking'}
        </h1>
        <p className="text-slate-505 max-w-lg mx-auto text-sm leading-relaxed">
          {branding?.brandHeroSub || 'Track shipments in real-time, view transit documents, and access Proof of Delivery (POD) using your platform AWB token.'}
        </p>
        
        <form onSubmit={handleSearch} className="mt-6 max-w-lg mx-auto flex gap-2 font-sans">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Enter AWB Number (e.g. IND2606040001)"
              value={searchAWB}
              onChange={(e) => setSearchAWB(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 shadow-xs text-sm font-sans"
              required
            />
          </div>
          <button
            type="submit"
            className={`px-6 py-3.5 text-white rounded-xl font-bold text-sm tracking-wide shadow-xs transition-colors cursor-pointer ${accent.bgClass} hover:opacity-90`}
          >
            Track Cargo
          </button>
        </form>
      </div>

      <AnimatePresence mode="wait">
        {hasSearched && searchedShipment && (
          <motion.div
            key={searchedShipment.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Overview Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden relative font-sans">
              
              {/* Dynamic Accent Bar */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 ${accent.bgClass}`} />

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className={`text-[10px] font-mono font-bold tracking-wider uppercase ${accent.textClass}`}>
                    {branding?.brandName ? `${branding.brandName} Consignment` : 'Platform Consignment'}
                  </span>
                  <div className="flex items-center gap-2.5 mt-0.5">
                    <h2 className="text-2xl font-bold font-mono text-slate-900">{searchedShipment.id}</h2>
                    <span className={`px-2.5 py-0.5 border text-xs font-semibold rounded-full ${getPriorityColor(searchedShipment.priority)}`}>
                      {searchedShipment.priority} Service
                    </span>
                  </div>
                </div>

                <div className="text-left md:text-right">
                  <span className="text-xs text-slate-400 block font-bold uppercase tracking-wider">Latest Status State</span>
                  <span className={`inline-flex items-center gap-1.5 mt-1 font-extrabold ${accent.textClass} ${accent.badgeClass} px-3 py-1 rounded-lg text-sm uppercase tracking-wide`}>
                    <CheckCircle2 className="w-4 h-4 shrink-0 animate-bounce" />
                    {searchedShipment.status}
                  </span>
                </div>
              </div>

              {/* Dynamic cargo packaging parameters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-450 block font-bold mb-0.5 uppercase text-[9px] tracking-wider">Weight (kg)</span>
                  <p className="font-semibold text-slate-800 font-mono">{searchedShipment.weight} kg</p>
                </div>
                <div>
                  <span className="text-slate-450 block font-bold mb-0.5 uppercase text-[9px] tracking-wider">Package Count</span>
                  <p className="font-semibold text-slate-800">{searchedShipment.packageCount} units</p>
                </div>
                <div>
                  <span className="text-slate-450 block font-bold mb-0.5 uppercase text-[9px] tracking-wider">Sender Partner</span>
                  <p className="font-semibold text-slate-800 truncate">{searchedShipment.senderName}</p>
                </div>
                <div>
                  <span className="text-slate-450 block font-bold mb-0.5 uppercase text-[9px] tracking-wider">Consignee</span>
                  <p className="font-semibold text-slate-800 truncate">{searchedShipment.receiverName}</p>
                </div>
              </div>
            </div>

            {/* Waybill Tracking Steps timeline visualizer */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-6 font-sans flex items-center gap-2">
                <Package className={`w-4.5 h-4.5 ${accent.textClass}`} />
                Logistics Transmission Waypoints
              </h3>

              <div className="relative pl-6 border-l-2 border-slate-150 space-y-6">
                {statusSequence.map((status, index) => {
                  const isCompleted = index <= currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;
                  
                  // Render all 7 standard statuses systematically
                  const shouldSkipRender = false;
                  
                  if (shouldSkipRender) return null;

                  return (
                    <div key={status} className="relative font-sans text-xs">
                      {/* Timeline Dot locator tag */}
                      <span className={`absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full border-2 bg-white flex items-center justify-center transition-all ${
                        isCurrent 
                          ? `${accent.bgClass} ${accent.borderClass} scale-125`
                          : isCompleted
                            ? `${accent.bgClass} ${accent.borderClass}`
                            : 'border-slate-300'
                      }`}>
                        {isCompleted && (
                          <span className="w-1.5 h-1.5 bg-white rounded-full" />
                        )}
                      </span>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 font-sans">
                        <div>
                          <p className={`font-bold ${
                            isCurrent 
                              ? `text-slate-900 text-sm` 
                              : isCompleted 
                                ? 'text-slate-700' 
                                : 'text-slate-400 font-normal'
                          }`}>
                            {status}
                          </p>
                          {isCurrent && (
                            <p className="text-[10px] text-slate-500 mt-0.5 font-normal leading-normal">
                              Cargo safely compiled. Processed at physical distribution platform grid block.
                            </p>
                          )}
                        </div>

                        {isCompleted && (
                          <div className="flex items-center gap-1.5 shrink-0 text-[10px] text-slate-400 font-mono">
                            <Clock className="w-3.5 h-3.5" />
                            <span>10:45 AM</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Shipment details and custom Proof of Delivery (POD) Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Address metadata card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-slate-900 border-b pb-2 uppercase tracking-wider text-slate-400">
                  Cargo Transit Logistics
                </h4>
                
                <div className="space-y-4 text-xs font-sans">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold mb-1">
                      Origin Facility Node
                    </span>
                    <p className="font-semibold text-slate-800">{searchedShipment.senderName}</p>
                    <p className="text-slate-505 mt-0.5 leading-relaxed">{searchedShipment.senderAddress}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold mb-1">
                      Destination Client Address
                    </span>
                    <p className="font-semibold text-slate-800">{searchedShipment.receiverName}</p>
                    <p className="text-slate-505 mt-0.5 leading-relaxed">{searchedShipment.receiverAddress}</p>
                    <p className="font-bold text-slate-800 mt-1 font-sans">
                      {searchedShipment.city}, {searchedShipment.state} - {searchedShipment.pincode}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dynamic branded POD rendered according to client saved templates */}
              <div className="space-y-4 font-sans">
                {searchedShipment.pod ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        Handover Verification
                      </span>
                      <button
                        onClick={() => triggerPODDownload(searchedShipment, assignedUser)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-xs transition-transform active:scale-95 cursor-pointer ${accent.btnClass}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download POD
                      </button>
                    </div>

                    {/* 1. STANDARD STYLE */}
                    {(!branding?.podTemplateStyle || branding.podTemplateStyle === 'standard') && (
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 font-sans relative">
                        <div className="flex justify-between items-center border-b pb-2.5">
                          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            {searchedShipment.dispatchMethod === 'Shiprocket' ? 'Shiprocket Verified POD' : 'Porter Hyperlocal POD'}
                          </span>
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100 font-mono tracking-wider">
                            {searchedShipment.dispatchMethod === 'Shiprocket' ? 'SMS-OTP CHECKED' : 'DELIVERY VERIFIED'}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-500 italic py-2 text-center bg-slate-50 rounded-lg font-sans">
                          "{branding?.podHeaderNote || 'Official Logistics Handover Doc Unit'}"
                        </div>

                        {/* Company Header Logo & Address */}
                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-150 space-y-1 text-slate-800">
                          <div className="flex items-center gap-1.5 font-bold text-xs">
                            <span className="px-1.5 py-0.5 bg-slate-900 text-white rounded font-mono text-[9px]">
                              {branding?.brandLogoText || '📦'}
                            </span>
                            <span className="uppercase">{assignedUser?.companyName || branding?.brandName || 'Client Partner'}</span>
                          </div>
                          {searchedShipment.dispatchMethod === 'Shiprocket' && (
                            <p className="text-[9.5px] text-slate-500 leading-tight">
                              Shipper Location: {searchedShipment.senderAddress || 'Corporate Distribution Node'}
                            </p>
                          )}
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border text-xs space-y-2 font-sans">
                          <div className="flex justify-between border-b border-slate-150 pb-1.5">
                            <span className="text-slate-400">Recipient Consignee:</span>
                            <span className="text-slate-950 font-bold">{searchedShipment.pod.receiverName}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-150 pb-1.5">
                            <span className="text-slate-400">AWB unique Token:</span>
                            <span className="text-slate-950 font-mono font-bold text-[10px] tracking-wider">{searchedShipment.id}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-150 pb-1.5">
                            <span className="text-slate-400">Timestamp:</span>
                            <span className="text-slate-950 font-medium font-mono">
                              {searchedShipment.pod.deliveryDate} @ {searchedShipment.pod.deliveryTime}
                            </span>
                          </div>

                          {searchedShipment.dispatchMethod === 'Shiprocket' ? (
                            <>
                              <div className="flex justify-between border-b border-slate-150 pb-1.5">
                                <span className="text-slate-400">Delivered via:</span>
                                <span className="text-slate-950 font-extrabold">{searchedShipment.pod.courierName || 'Shiprocket (Delhivery)'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Verification protocol:</span>
                                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 text-[10px] flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                                  OTP Token sent to {searchedShipment.pod.otpReceiverMobile || searchedShipment.receiverMobile}
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex justify-between border-b border-slate-150 pb-1.5">
                                <span className="text-slate-400">Delivered via:</span>
                                <span className="text-slate-950 font-extrabold">Porter Hyperlocal Coach</span>
                              </div>
                              <div className="flex justify-between border-b border-slate-150 pb-1.5">
                                <span className="text-slate-400">Driver Coordinator:</span>
                                <span className="text-indigo-700 font-bold text-[11px]">
                                  {searchedShipment.pod.driverName || 'Rajesh Kumar'} ({searchedShipment.pod.driverPhone || '+91 91100 22334'})
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Porter logistics Vehicle:</span>
                                <span className="text-slate-900 font-mono font-bold border border-slate-250 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                                  {searchedShipment.pod.vehicleNumber || 'KA-03-HL-9011'}
                                </span>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="pt-2.5 border-t border-dashed border-slate-200 text-[10px] text-slate-400 leading-normal font-sans">
                          <span className="font-bold block uppercase text-[8px] text-slate-400 mb-0.5">Guidelines Footnote:</span>
                          <p className="leading-relaxed text-slate-505 font-sans">
                            {branding?.podFooterNote || 'Verify physical cargo box integrity upon receiving. Contact dispatch service with issues.'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* 2. PREMIUM GLASS STYLE */}
                    {branding?.podTemplateStyle === 'premium_glass' && (
                      <div className={`border-2 ${accent.borderClass} bg-slate-50/70 backdrop-blur-md rounded-2xl p-5 shadow-md space-y-3 relative overflow-hidden font-sans`}>
                        {/* Radiant highlight asset */}
                        <div className={`absolute -right-6 -top-6 w-20 h-20 rounded-full ${accent.bgClass} opacity-10 blur-xl`} />

                        <div className="flex justify-between items-center border-b border-slate-200/60 pb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${accent.bgClass} animate-pulse`} />
                            <span className="text-[10px] uppercase font-bold text-slate-800 tracking-wide font-mono">
                              {searchedShipment.dispatchMethod === 'Shiprocket' ? 'Shiprocket Premium' : 'Porter Premium'}
                            </span>
                          </div>
                          <span className={`${accent.bgClass} text-white text-[7px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest`}>
                            {searchedShipment.dispatchMethod === 'Shiprocket' ? 'OTP VERIFIED' : 'DELIVERY VERIFIED'}
                          </span>
                        </div>

                        {/* Custom White label logo and sender company address */}
                        <div className="bg-white/95 p-3.5 border border-slate-100 rounded-xl flex flex-col gap-1 shadow-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-900 text-white rounded font-mono">
                              {branding.brandLogoText || '📦'}
                            </span>
                            <span className={`text-[11.5px] font-black tracking-tight uppercase ${accent.textClass}`}>
                              {assignedUser?.companyName || branding.brandName || 'Client Partner'}
                            </span>
                          </div>
                          {searchedShipment.dispatchMethod === 'Shiprocket' && (
                            <p className="text-[9px] text-slate-500 leading-normal font-sans">
                              Sender Location: {searchedShipment.senderAddress || 'Origin distribution center'}
                            </p>
                          )}
                        </div>

                        <div className="bg-slate-100/50 p-3 rounded-xl text-xs space-y-2 border border-slate-200/50 font-sans">
                          <div className="flex justify-between items-center text-slate-50) border-b border-white pb-1.5">
                            <span>Consignee Receiver:</span>
                            <span className="text-slate-900 font-extrabold">{searchedShipment.pod.receiverName}</span>
                          </div>
                          <div className="flex justify-between text-slate-500 border-b border-white pb-1.5">
                            <span>Fulfillment AWB:</span>
                            <span className="text-slate-900 font-mono font-bold text-[10px]">{searchedShipment.id}</span>
                          </div>
                          <div className="flex justify-between text-slate-500 border-b border-white pb-1.5">
                            <span>Delivery Time:</span>
                            <span className="text-slate-900 font-semibold font-mono">{searchedShipment.pod.deliveryDate} @ {searchedShipment.pod.deliveryTime}</span>
                          </div>

                          {searchedShipment.dispatchMethod === 'Shiprocket' ? (
                            <>
                              <div className="flex justify-between text-slate-500 border-b border-white pb-1.5">
                                <span>Transit Channel:</span>
                                <span className={`text-[10px] font-black uppercase ${accent.textClass}`}>{searchedShipment.pod.courierName || 'Shiprocket (Delhivery)'}</span>
                              </div>
                              <div className="flex justify-between items-center text-slate-500">
                                <span>OTP Authentication:</span>
                                <span className="bg-emerald-500 text-white font-bold font-mono text-[9px] px-2 py-0.5 rounded flex items-center gap-1 shadow-xs shadow-emerald-500/10">
                                  ✓ OTP SECURED SMS TO {searchedShipment.pod.otpReceiverMobile || searchedShipment.receiverMobile}
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex justify-between text-slate-500 border-b border-white pb-1.5">
                                <span>Porter Driver Name:</span>
                                <span className="text-slate-900 font-extrabold">{searchedShipment.pod.driverName || 'Rajesh Kumar'}</span>
                              </div>
                              <div className="flex justify-between text-slate-500 border-b border-white pb-1.5">
                                <span>Driver Contact No:</span>
                                <span className="text-slate-900 font-mono font-medium">{searchedShipment.pod.driverPhone || '+91 91100 22334'}</span>
                              </div>
                              <div className="flex justify-between text-slate-500 items-center">
                                <span>Porter Vehicle No:</span>
                                <span className={`text-[9.5px] font-bold ${accent.textClass} bg-white border ${accent.borderClass} px-2 py-0.5 rounded font-mono shadow-xs`}>
                                  {searchedShipment.pod.vehicleNumber || 'KA-03-HL-9011'}
                                </span>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-200/60 leading-relaxed text-[10px]">
                          <span className="text-[8px] text-slate-400 font-bold block uppercase tracking-wider mb-0.5 font-sans">Docket Footnote:</span>
                          <p className="text-slate-500 font-medium font-sans">
                            {branding?.podFooterNote || 'Verify physical cargo box integrity upon receiving. Contact dispatch service with issues.'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* 3. ELEGANT TERMINAL STYLE */}
                    {branding?.podTemplateStyle === 'elegant_terminal' && (
                      <div className="border border-slate-900 bg-slate-950 text-slate-200 rounded-2xl p-5 shadow-lg space-y-3.5 font-mono text-[10px] leading-relaxed">
                        <div className="text-center font-bold tracking-widest border-b border-dashed border-slate-800 pb-2.5 text-slate-400">
                          *** {branding.brandLogoText || 'SYSTEM'} POD VERIFICATION SYSTEM ***
                        </div>

                        <div className="text-emerald-400 font-semibold bg-emerald-950/40 p-2.5 border border-emerald-900/40 rounded-lg">
                          &gt; STATUS: {searchedShipment.dispatchMethod === 'Shiprocket' ? 'SHIPROCKET_SMS_OTP_SECURED' : 'PORTER_DELIVERY_VERIFIED'}
                        </div>

                        <div className="space-y-1.5 text-slate-300 font-mono">
                          <div className="flex justify-between">
                            <span>[CLIENT_BRAND]:</span>
                            <span className="text-white uppercase font-bold">{assignedUser?.companyName || branding.brandName}</span>
                          </div>
                          {searchedShipment.dispatchMethod === 'Shiprocket' && (
                            <div className="flex flex-col text-slate-400 border-l border-slate-800 pl-2 my-1">
                              <span>[CLIENT_ADDR_STREET]: {searchedShipment.senderAddress}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span>[AWB_TOKEN_ID]:</span>
                            <span className="text-amber-400 font-bold">{searchedShipment.id}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>[RECIPIENT]:</span>
                            <span className="text-white font-bold">{searchedShipment.pod.receiverName}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-800 pb-1.5">
                            <span>[DELIVERY_TIMESTAMP]:</span>
                            <span className="text-slate-400 font-mono">{searchedShipment.pod.deliveryDate} @ {searchedShipment.pod.deliveryTime}</span>
                          </div>

                          {searchedShipment.dispatchMethod === 'Shiprocket' ? (
                            <>
                              <div className="flex justify-between">
                                <span>[COURIER_PARTNER]:</span>
                                <span className="text-indigo-400 font-bold">{searchedShipment.pod.courierName || 'Shiprocket Partner'}</span>
                              </div>
                              <div className="flex justify-between text-emerald-400 items-center">
                                <span>[OTP_SMS_PROTOCOL]:</span>
                                <span className="font-bold bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-900 text-[9px]">PASSED: OTP SENT TOReceiver MOBILE {searchedShipment.pod.otpReceiverMobile || searchedShipment.receiverMobile}</span>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex justify-between">
                                <span>[PORTER_DRIVER_NAME]:</span>
                                <span className="text-white font-bold">{searchedShipment.pod.driverName || 'Rajesh Kumar'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>[DRIVER_PHONE_SYSTEM]:</span>
                                <span className="text-slate-400 font-mono">{searchedShipment.pod.driverPhone || '+91 91100 22334'}</span>
                              </div>
                              <div className="flex justify-between items-center text-amber-400">
                                <span>[PORTER_VEHICLE_NUM]:</span>
                                <span className="border border-amber-900 bg-slate-900 px-2 py-0.5 rounded text-amber-300 font-bold font-mono">{searchedShipment.pod.vehicleNumber || 'KA-03-HL-9011'}</span>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-800 font-sans text-[9px] text-slate-500 leading-normal">
                          <span className="font-mono font-bold block uppercase text-[8px] text-slate-450 mb-0.5">COURIER_FOOTNOTE:</span>
                          <p className="font-mono text-slate-400 text-[8.5px]">
                            {branding?.podFooterNote || 'Verify physical cargo unit box integrity upon receiving. Contact dispatch with issues.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  searchedShipment.status === 'Delivered' && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500 font-sans">
                      <Clock className="w-6 h-6 text-slate-450 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700 font-sans">POD Document Preparation Pending</p>
                      <p className="text-xs text-slate-400 mt-1 leading-normal font-sans">
                        Fulfillment team is checking Box integrity, validating dispatch logs, and initializing delivery verification certificate.
                      </p>
                    </div>
                  )
                )}
              </div>

            </div>
          </motion.div>
        )}

        {hasSearched && !searchedShipment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-red-50 border border-red-150 rounded-2xl p-6 text-center space-y-2 mt-8 max-w-lg mx-auto font-sans"
          >
            <MapPin className="w-8 h-8 text-red-500 mx-auto shrink-0" />
            <h3 className="text-base font-bold text-red-800">AWB Consignment Not Detected</h3>
            <p className="text-xs text-red-655 max-w-sm mx-auto leading-relaxed font-sans">
              We couldn't locate tracking records for waybill number <strong className="font-mono text-red-900 font-extrabold">"{searchAWB}"</strong>. 
              Please verify that you typed it correctly or consult your platform administrator.
            </p>
          </motion.div>
        )}

        {!hasSearched && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-16 flex flex-col items-center justify-center text-slate-300 gap-3 border border-dashed border-slate-200 rounded-3xl py-16 px-4 bg-slate-50/50"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-550 border border-indigo-100">
              <Sparkles className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-slate-400 font-semibold text-sm font-sans">Awaiting AWB Search Query</p>
            <p className="text-slate-400 text-xs text-center max-w-xs leading-normal font-sans font-normal">
              Input a waybill token above to pull status updates, timeline records, and POD verification certificates.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
