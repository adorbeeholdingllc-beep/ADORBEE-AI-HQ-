import React, { useState } from 'react';
import {
  Database,
  Search,
  Radio,
  Sparkles,
  Layers,
  ShoppingBag,
  TrendingUp,
  Package,
  Users,
  Truck,
  Bookmark
} from 'lucide-react';
import { BusinessContext, AIMemoryItem } from '../types';

interface MemoryProps {
  businessContext: BusinessContext;
  memories: AIMemoryItem[];
}

export const MemoryBusinessBrainView: React.FC<MemoryProps> = ({
  businessContext,
  memories
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'connect_data' | 'memories'>('connect_data');
  const [memoryTierFilter, setMemoryTierFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMemories = memories.filter(m => {
    const matchesTier = memoryTierFilter === 'ALL' || m.tier === memoryTierFilter;
    const matchesSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTier && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <Database className="w-6 h-6 text-indigo-400" />
          <span>Business Brain & Memory Architecture</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Synchronized business context from ADORBEE CONNECT/Core combined with multi-tiered long-term organizational memory.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/40 border border-slate-800/50 text-xs w-fit backdrop-blur-sm">
        <button
          onClick={() => setActiveSubTab('connect_data')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            activeSubTab === 'connect_data'
              ? 'bg-indigo-600 text-white font-semibold shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Authoritative CONNECT/Core Data
        </button>
        <button
          onClick={() => setActiveSubTab('memories')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            activeSubTab === 'memories'
              ? 'bg-indigo-600 text-white font-semibold shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Multi-Tier AI Memories ({memories.length})
        </button>
      </div>

      {/* Subtab 1: Authoritative CONNECT/Core data */}
      {activeSubTab === 'connect_data' && (
        <div className="space-y-6">
          {/* Revenue & Sales Snapshot */}
          <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-5 backdrop-blur-sm shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>Sales & Financial Context</span>
              </div>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1.5 font-mono">
                <Radio className="w-2.5 h-2.5 animate-pulse" /> Real-time CONNECT Stream
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70">
                <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider">MTD Gross Volume</div>
                <div className="text-xl font-bold font-mono text-white mt-1">
                  ${businessContext.revenue.mtdGmv.toLocaleString()}
                </div>
                <div className="text-emerald-400 text-[10px] font-mono mt-1 font-semibold">+{businessContext.revenue.growthMomPercent}% MoM</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70">
                <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider">Average Order Value</div>
                <div className="text-xl font-bold font-mono text-white mt-1">
                  ${businessContext.revenue.aov.toFixed(2)}
                </div>
                <div className="text-slate-500 font-mono text-[10px] mt-1">Target: $85.00</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70">
                <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider">Blended ROAS</div>
                <div className="text-xl font-bold font-mono text-indigo-400 mt-1">
                  {businessContext.revenue.blendedRoas}x
                </div>
                <div className="text-slate-500 font-mono text-[10px] mt-1">Spend: ${businessContext.revenue.monthlyAdSpend.toLocaleString()}</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70">
                <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider">Gross Margin</div>
                <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                  {businessContext.revenue.grossMarginPercent}%
                </div>
                <div className="text-slate-500 font-mono text-[10px] mt-1">Operational health: Optimal</div>
              </div>
            </div>

            {/* Top Products */}
            <div className="space-y-3 pt-3 border-t border-slate-800/60 text-xs">
              <div className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Top Performing SKUs (MTD):</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {businessContext.topProducts.map((p, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-200">{p.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">{p.salesCount} units sold</div>
                    </div>
                    <div className="text-emerald-400 font-bold font-mono text-sm">${p.revenue.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Inventory & Logistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 backdrop-blur-sm shadow-sm">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <Package className="w-4 h-4" />
                <span>Inventory & Catalog Health</span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-800/70">
                  <span className="text-slate-400">Total In-Stock SKUs</span>
                  <span className="font-bold font-mono text-white">{businessContext.inventoryHealth.inStockSkus} SKUs</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/70">
                  <span className="text-slate-400">Stockout Risk Threshold</span>
                  <span className="font-bold font-mono text-amber-400">{businessContext.inventoryHealth.stockoutRiskSkus} SKUs At Risk</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-400">Turnover Velocity</span>
                  <span className="font-bold font-mono text-white">{businessContext.inventoryHealth.turnoverRatio}x annual</span>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 backdrop-blur-sm shadow-sm">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Truck className="w-4 h-4" />
                <span>Fulfillment & Delivery SLAs</span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-800/70">
                  <span className="text-slate-400">Average Dispatch Hours</span>
                  <span className="font-bold font-mono text-white">{businessContext.fulfillment.averageDispatchHours} hours</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/70">
                  <span className="text-slate-400">On-Time Delivery Rate</span>
                  <span className="font-bold font-mono text-emerald-400">97.4%</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-400">Active Carrier Disruptions</span>
                  <span className="font-bold font-mono text-slate-300">{businessContext.fulfillment.carrierDisruptionsCount} minor</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Multi-tiered memories */}
      {activeSubTab === 'memories' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/50 text-xs backdrop-blur-sm shadow-sm">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search memories..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
              {['ALL', 'COMPANY', 'WORKFORCE', 'EMPLOYEE', 'DECISION'].map(tier => (
                <button
                  key={tier}
                  onClick={() => setMemoryTierFilter(tier)}
                  className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                    memoryTierFilter === tier
                      ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                      : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredMemories.map(mem => (
              <div
                key={mem.id}
                className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/50 hover:border-slate-700/60 transition-all space-y-3.5 text-xs backdrop-blur-sm shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-sm text-white">{mem.title}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-mono shrink-0">
                    {mem.tier}
                  </span>
                </div>

                <p className="text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/70">
                  {mem.summary}
                </p>

                <div className="flex items-center gap-2 flex-wrap pt-1 text-[10px] text-slate-500 font-mono">
                  <span className="text-slate-400">Tags:</span>
                  {mem.tags.map((t, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-400">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
