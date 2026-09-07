import React, { useState } from 'react';
import {
  Cpu,
  Plug,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Radio,
  FileCode2,
  Play,
  ArrowRight,
  ExternalLink,
  Layers
} from 'lucide-react';
import { ConnectCapability } from '../types';

interface ConnectCapabilitiesViewProps {
  capabilities: ConnectCapability[];
  onDispatchCapability: (capability: string, payload: any) => Promise<any>;
}

export const ConnectCapabilitiesView: React.FC<ConnectCapabilitiesViewProps> = ({
  capabilities,
  onDispatchCapability
}) => {
  const [selectedCapability, setSelectedCapability] = useState<ConnectCapability | null>(
    capabilities[0] || null
  );
  const [testPayload, setTestPayload] = useState('{\n  "dateRange": "last_30_days"\n}');
  const [dispatchResult, setDispatchResult] = useState<any | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const handleTestDispatch = async () => {
    if (!selectedCapability || isExecuting) return;

    try {
      setIsExecuting(true);
      const parsed = JSON.parse(testPayload);
      const res = await onDispatchCapability(selectedCapability.name, parsed);
      setDispatchResult(res);
    } catch (err: any) {
      setDispatchResult({ error: err.message || 'Malformed JSON or execution error' });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <Cpu className="w-6 h-6 text-indigo-400" />
          <span>CONNECT Tool Registry & Capability Contracts</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Authorized functional boundaries. ADORBEE AI HQ interacts with corporate systems exclusively via verified CONNECT capability requests.
        </p>
      </div>

      {/* Architectural Separation Notice */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/40 border border-indigo-500/30 flex items-start gap-3.5 backdrop-blur-sm shadow-sm">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-bold text-slate-200">
            Strict Architecture Guarantee: Zero Direct External API Keys
          </div>
          <p className="text-slate-400 leading-relaxed">
            ADORBEE AI HQ does NOT maintain API keys or direct connections to Shopify, Amazon, Meta, or Stripe. All queries and write actions are dispatched via typed contracts to ADORBEE CONNECT / Core, which handles credentials, rate limits, and audit guarantees.
          </p>
        </div>
      </div>

      {/* Main split view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Capability Registry List (5 cols) */}
        <div className="lg:col-span-5 rounded-3xl bg-slate-900/40 border border-slate-800/50 p-5 sm:p-6 space-y-4 backdrop-blur-sm shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Registered Service Contracts ({capabilities.length})
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {capabilities.map(cap => {
              const isSelected = selectedCapability?.name === cap.name;

              return (
                <div
                  key={cap.name}
                  onClick={() => {
                    setSelectedCapability(cap);
                    setDispatchResult(null);
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 text-xs ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500/60 shadow-sm'
                      : 'bg-slate-950/70 border-slate-800/70 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-indigo-300 text-[11px] truncate max-w-[200px]">
                      {cap.name}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        cap.requiresApproval
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {cap.requiresApproval ? 'Gate: Approval' : 'Autonomous'}
                    </span>
                  </div>

                  <p className="text-slate-400 text-[11px] line-clamp-2 leading-relaxed">{cap.description}</p>

                  <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>Target: {cap.targetDomain}</span>
                    <span className="text-slate-400">Tier: {cap.riskLevel}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Capability Details & Dispatch Simulator (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {selectedCapability ? (
            <div className="rounded-3xl bg-slate-900/40 border border-slate-800/50 p-6 sm:p-7 space-y-6 backdrop-blur-sm shadow-xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800/70 pb-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-mono font-bold text-base text-white">
                      {selectedCapability.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                      {selectedCapability.targetDomain}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {selectedCapability.description}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 ${
                    selectedCapability.riskLevel === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : selectedCapability.riskLevel === 'HIGH'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}
                >
                  {selectedCapability.riskLevel} Risk
                </span>
              </div>

              {/* Authorized Agents */}
              <div className="text-xs space-y-2">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Authorized AI Employees:</span>
                <div className="flex flex-wrap gap-2">
                  {selectedCapability.authorizedEmployees.map((emp, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 font-mono font-medium text-xs">
                      {emp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Schema Inspector */}
              <div className="space-y-2 text-xs">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Contract Payload Schema:</span>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-40 shadow-inner">
                  <pre>{JSON.stringify(selectedCapability.parameters, null, 2)}</pre>
                </div>
              </div>

              {/* Simulator Dispatch Sandbox */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800/70 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-bold flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Contract Dispatch Simulator</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Live JSON Payload</span>
                </div>

                <textarea
                  value={testPayload}
                  onChange={e => setTestPayload(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleTestDispatch}
                    disabled={isExecuting}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold flex items-center gap-2 shadow-xl shadow-indigo-600/20 transition-all active:scale-[0.98]"
                  >
                    {isExecuting ? (
                      <>
                        <Radio className="w-3.5 h-3.5 animate-spin" />
                        <span>Invoking CONNECT...</span>
                      </>
                    ) : (
                      <>
                        <Plug className="w-3.5 h-3.5" />
                        <span>Dispatch Capability Request</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Simulator Result */}
              {dispatchResult && (
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2 text-xs shadow-inner">
                  <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>CONNECT/Core Response Returned</span>
                  </div>
                  <pre className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-48">
                    {JSON.stringify(dispatchResult, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="p-14 text-center text-slate-500 bg-slate-900/30 rounded-3xl border border-slate-800/50 text-xs backdrop-blur-sm">
              Select a capability contract from the registry to inspect parameters and test dispatching.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
