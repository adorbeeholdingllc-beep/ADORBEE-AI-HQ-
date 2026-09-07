import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Cpu,
  Save,
  CheckCircle2,
  Lock,
  Radio,
  Sliders
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const [modelChoice, setModelChoice] = useState('gemini-2.5-flash');
  const [spendApprovalThreshold, setSpendApprovalThreshold] = useState('500');
  const [priceChangeThreshold, setPriceChangeThreshold] = useState('5');
  const [autoRetryLimit, setAutoRetryLimit] = useState('3');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 pb-12 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-indigo-400" />
          <span>HQ Governance & System Policies</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure architectural boundaries, model routing, autonomous risk ceilings, and approval triggers.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300 backdrop-blur-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Settings & Governance Policies updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Model and Orchestration */}
        <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 backdrop-blur-sm shadow-sm">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
            <Cpu className="w-4 h-4" />
            <span>AI Orchestration Engine (Server-Side)</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">
                Primary Reasoning Model (Gemini SDK)
              </label>
              <select
                value={modelChoice}
                onChange={e => setModelChoice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra-fast, Real-time reasoning)</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Strategic Planning & Math)</option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1.5">
                API credentials are strictly hosted in server-side memory (`process.env.GEMINI_API_KEY`).
              </p>
            </div>
          </div>
        </div>

        {/* Risk Governance Limits */}
        <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 backdrop-blur-sm shadow-sm">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Mandatory Human Approval Thresholds</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">
                Marketing Spend Reallocation Ceilings ($)
              </label>
              <input
                type="number"
                value={spendApprovalThreshold}
                onChange={e => setSpendApprovalThreshold(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Reallocations above this amount must require Founder approval.
              </p>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">
                Catalog Price Change Boundary (%)
              </label>
              <input
                type="number"
                value={priceChangeThreshold}
                onChange={e => setPriceChangeThreshold(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Price variations exceeding this percentage require authorization.
              </p>
            </div>
          </div>
        </div>

        {/* Execution & Retries */}
        <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 backdrop-blur-sm shadow-sm">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <Sliders className="w-4 h-4" />
            <span>Task Execution Policies</span>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1.5">
              Autonomous Retry Limit on Blocked Tasks
            </label>
            <input
              type="number"
              value={autoRetryLimit}
              onChange={e => setAutoRetryLimit(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              Maximum retry attempts before ATLAS flags a task as failed and escalates to Founder.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-2 shadow-xl shadow-indigo-600/20 active:scale-[0.98] transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Governance Policies</span>
          </button>
        </div>
      </form>
    </div>
  );
};
