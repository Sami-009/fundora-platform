import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sliders, Save, Trash2, AlertTriangle } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const SimulationLabView = () => {
  const { activeStartupId } = useAuth();
  const [name, setName] = useState('Target Seed Round');
  const [raiseAmount, setRaiseAmount] = useState(2500000);
  const [preMoneyValuation, setPreMoneyValuation] = useState(12500000);
  const [optionPoolPct, setOptionPoolPct] = useState(10);
  const [liquidationPreference, setLiquidationPreference] = useState('1x Non-Participating');
  const [scenarios, setScenarios] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadScenarios = async () => {
    try {
      const q = activeStartupId ? `?startupId=${activeStartupId}` : '';
      const data = await api.get(`/simulations${q}`);
      setScenarios(data.scenarios || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadScenarios();
  }, [activeStartupId]);

  const postMoney = preMoneyValuation + raiseAmount;
  const investorDilution = Number(((raiseAmount / postMoney) * 100).toFixed(2));
  const founderOwnership = Number(Math.max(0, 100 - investorDilution - optionPoolPct).toFixed(2));
  const prefFloor = raiseAmount * (liquidationPreference.startsWith('2x') ? 2 : 1);

  const handleSaveScenario = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/simulations', {
        startupId: activeStartupId,
        name,
        raiseAmount,
        preMoneyValuation,
        optionPoolPct,
        liquidationPreference,
      });
      await loadScenarios();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/simulations/${id}`);
      await loadScenarios();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Fundraising Simulation Lab</h1>
        <p className="text-sm text-[#667085]">
          Model round valuations, dilution percentages, and liquidation preferences across saved scenarios.
        </p>
      </div>

      {/* Explicit Simulation Disclaimer */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
        <span>
          <strong>Simulation Notice:</strong> Outputs are mathematical estimates for planning and comparison only — not financial, tax, or legal advice.
        </span>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <form onSubmit={handleSaveScenario} className="lg:col-span-6 p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
            <Sliders className="w-4 h-4 text-[#2563EB]" />
            <span>Configure Funding Scenario</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Scenario Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#667085]">Target Raise Amount</span>
              <span className="font-bold text-[#111827]">${(raiseAmount / 1000000).toFixed(2)}M</span>
            </div>
            <input type="range" min={250000} max={15000000} step={250000} value={raiseAmount} onChange={(e) => setRaiseAmount(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#667085]">Pre-Money Valuation</span>
              <span className="font-bold text-[#111827]">${(preMoneyValuation / 1000000).toFixed(2)}M</span>
            </div>
            <input type="range" min={2000000} max={60000000} step={500000} value={preMoneyValuation} onChange={(e) => setPreMoneyValuation(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#667085]">Option Pool</span>
                <span className="font-bold text-[#111827]">{optionPoolPct}%</span>
              </div>
              <input type="range" min={0} max={25} step={1} value={optionPoolPct} onChange={(e) => setOptionPoolPct(Number(e.target.value))} className="w-full accent-[#7C3AED]" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Liquidation Pref</label>
              <select value={liquidationPreference} onChange={(e) => setLiquidationPreference(e.target.value)} className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-[#E5E7EB] bg-white">
                <option value="1x Non-Participating">1x Non-Participating</option>
                <option value="1x Participating">1x Participating</option>
                <option value="2x Non-Participating">2x Non-Participating</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-[#111827] hover:bg-[#1f2937] flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Scenario for Comparison'}</span>
          </button>
        </form>

        {/* Live Calculation Summary */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-sm font-bold text-[#111827] mb-4">Projected Ownership &amp; Term Impact</h2>
            <div className="grid grid-cols-2 gap-3 text-xs mb-5">
              <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
                <div className="text-[#667085]">Post-Money Valuation</div>
                <div className="text-lg font-bold text-[#111827]">${(postMoney / 1000000).toFixed(2)}M</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
                <div className="text-[#667085]">Liquidation Waterfall Floor</div>
                <div className="text-lg font-bold text-[#111827]">${(prefFloor / 1000000).toFixed(2)}M</div>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
                <div className="text-blue-800">New Investor Equity</div>
                <div className="text-lg font-bold text-[#2563EB]">{investorDilution}%</div>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <div className="text-emerald-800">Founders Retained</div>
                <div className="text-lg font-bold text-emerald-700">{founderOwnership}%</div>
              </div>
            </div>

            <div className="h-4 w-full rounded-full bg-gray-200 overflow-hidden flex">
              <div style={{ width: `${founderOwnership}%` }} className="bg-emerald-500" />
              <div style={{ width: `${investorDilution}%` }} className="bg-[#2563EB]" />
              <div style={{ width: `${optionPoolPct}%` }} className="bg-[#7C3AED]" />
            </div>
            <div className="flex justify-between text-[11px] font-mono mt-2 text-[#667085]">
              <span>Founders: {founderOwnership}%</span>
              <span>Investors: {investorDilution}%</span>
              <span>Pool: {optionPoolPct}%</span>
            </div>
          </div>

          <div className="text-[11px] text-[#667085] pt-3 border-t border-[#E5E7EB]">
            Term insight: {liquidationPreference} returns ${(prefFloor / 1000000).toFixed(2)}M preference before common distribution in an exit.
          </div>
        </div>
      </div>

      {/* Saved Scenarios Comparison Table */}
      <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle">
        <h2 className="text-sm font-bold text-[#111827] mb-3">Saved Scenarios Comparison ({scenarios.length})</h2>
        {scenarios.length === 0 ? (
          <p className="text-xs text-[#667085]">Save scenarios above to compare dilution outcomes side-by-side.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#667085]">
                  <th className="py-2 pr-4">Scenario</th>
                  <th className="py-2 pr-4">Raise</th>
                  <th className="py-2 pr-4">Pre-Money</th>
                  <th className="py-2 pr-4">Post-Money</th>
                  <th className="py-2 pr-4">Dilution</th>
                  <th className="py-2 pr-4">Founders</th>
                  <th className="py-2 pr-4">Terms</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s) => {
                  const r = s.results || {};
                  return (
                    <tr key={s.id} className="border-b border-[#E5E7EB]/60">
                      <td className="py-2.5 pr-4 font-semibold text-[#111827]">{s.name}</td>
                      <td className="py-2.5 pr-4">${(Number(s.raise_amount) / 1000000).toFixed(2)}M</td>
                      <td className="py-2.5 pr-4">${(Number(s.pre_money_valuation) / 1000000).toFixed(2)}M</td>
                      <td className="py-2.5 pr-4">${(Number(r.postMoneyValuation || 0) / 1000000).toFixed(2)}M</td>
                      <td className="py-2.5 pr-4 text-[#2563EB] font-semibold">{r.investorDilutionPct}%</td>
                      <td className="py-2.5 pr-4 text-emerald-700 font-semibold">{r.founderOwnershipPct}%</td>
                      <td className="py-2.5 pr-4 text-[#667085]">{s.liquidation_preference}</td>
                      <td className="py-2.5 text-right">
                        <button type="button" onClick={() => handleDelete(s.id)} className="text-[#667085] hover:text-rose-600">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
};
