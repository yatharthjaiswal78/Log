/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DispatchPayloadSimulator } from '../utils/store';
import { X, CheckCircle, Server, Terminal, Wifi, CornerDownRight, Play, Cpu } from 'lucide-react';
import { motion } from 'motion/react';

interface DispatchSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: DispatchPayloadSimulator | null;
}

export const DispatchSimulatorModal: React.FC<DispatchSimulatorModalProps> = ({
  isOpen,
  onClose,
  payload,
}) => {
  const [activeTab, setActiveTab] = useState<'request' | 'response'>('request');
  const [processingState, setProcessingState] = useState<'idle' | 'transmitting' | 'done'>('idle');

  useEffect(() => {
    if (isOpen) {
      setProcessingState('transmitting');
      const timer = setTimeout(() => {
        setProcessingState('done');
      }, 1500); // 1.5 seconds network simulation
      return () => clearTimeout(timer);
    } else {
      setProcessingState('idle');
      setActiveTab('request');
    }
  }, [isOpen, payload]);

  if (!isOpen || !payload) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans focus-outline">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-slate-950 border border-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col h-[580px]"
      >
        {/* Modal Header */}
        <div className="bg-slate-900 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-indigo-400 animate-pulse" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-150">Carrier API Tunnel Connector</h3>
                <span className="text-[9px] uppercase tracking-widest font-bold bg-slate-800 px-1.5 py-0.5 rounded text-indigo-400 border border-slate-700">
                  DEVELOPER SIMULATOR
                </span>
              </div>
              <p className="text-xs text-slate-400">Inspecting outbound webhook payloads mapping local AWB and third-party API keys</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live status bar */}
        <div className="bg-slate-950/80 px-5 py-2.5 border-b border-slate-900 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-5 text-slate-400">
            <div className="flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-indigo-400" />
              <span>Target: <strong className="text-indigo-300 font-semibold">{payload.provider}</strong></span>
            </div>
            
            <div className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-indigo-400" />
              <span>Status: {processingState === 'transmitting' ? (
                <span className="text-amber-400 inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                  Transmitting...
                </span>
              ) : (
                <span className="text-emerald-400 font-semibold">200 Connected</span>
              )}</span>
            </div>
          </div>

          <div className="text-slate-500 text-[10px]">
            {payload.url.substring(0, 48)}...
          </div>
        </div>

        {/* Outer body columns */}
        {processingState === 'transmitting' ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 text-slate-400 space-y-3">
            <div className="relative flex justify-center items-center">
              <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
              <Play className="w-4 h-4 text-indigo-400 absolute fill-indigo-400/10" />
            </div>
            <div className="text-center font-mono space-y-1">
              <p className="text-xs text-slate-300">Pushed webhook data trigger...</p>
              <p className="text-[10px] text-slate-500">POST {payload.url.replace('https://', '')}</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tab controls */}
            <div className="flex bg-slate-900 border-b border-slate-800 p-1">
              <button
                onClick={() => setActiveTab('request')}
                className={`flex-1 py-1.5 text-xs font-mono font-medium rounded-md transition-colors ${
                  activeTab === 'request'
                    ? 'bg-slate-850 text-indigo-400 border border-slate-750/50'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                REQUEST BODY (outbound payload)
              </button>
              <button
                onClick={() => setActiveTab('response')}
                className={`flex-1 py-1.5 text-xs font-mono font-medium rounded-md transition-colors ${
                  activeTab === 'response'
                    ? 'bg-slate-850 text-indigo-400 border border-slate-755/50'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                RESPONSE JSON (from {payload.provider === 'Manual' ? 'Local DB' : payload.provider})
              </button>
            </div>

            {/* Code Body */}
            <div className="flex-1 overflow-auto bg-slate-900 p-4 font-mono text-xs text-slate-300 space-y-3">
              <div className="flex items-center justify-between text-[10px] bg-slate-950 px-3 py-1.5 rounded border border-slate-850 text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Interactive Log Console</span>
                </div>
                <span>JSON Data Format</span>
              </div>

              {activeTab === 'request' ? (
                <div className="space-y-4">
                  {/* Headers snippet */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">HTTP Headers</p>
                    <pre className="text-indigo-400 text-[11px] leading-tight">
                      {JSON.stringify(payload.headers, null, 2)}
                    </pre>
                  </div>
                  
                  {/* Body snippet */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">JSON Body</p>
                    <pre className="text-slate-350 text-[11px] leading-relaxed whitespace-pre-wrap">
                      {JSON.stringify(payload.body, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold mb-3 border-b border-emerald-900/40 pb-2">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>201 CREATED (Dispatched Safely)</span>
                    </div>
                    <pre className="text-emerald-300 text-[11px] leading-relaxed whitespace-pre-wrap">
                      {JSON.stringify(payload.response, null, 2)}
                    </pre>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-850 space-y-2 text-slate-400 text-xs font-sans">
                    <div className="flex items-start gap-2">
                      <CornerDownRight className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-200">White-Label Security Rule Activated</p>
                        <p className="leading-relaxed text-[11px]">
                          The outbound carrier tracking number <strong className="font-mono text-indigo-400">"{ (payload.response as any).carrier_tracking_id }"</strong> was mapped successfully. Customers and staff are restricted from viewing this. The tracker page will now project internal waybill events natively under your platform logo.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom bar */}
            <div className="bg-slate-950 px-5 py-4 border-t border-slate-900 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition-colors shadow shadow-indigo-600/10 cursor-pointer"
              >
                Close Simulator Console
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
