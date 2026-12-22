import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import {
  AlertTriangle,
  CheckCircle2,
  X,
  Building2,
  Briefcase,
  MapPin,
  Clock,
  Check
} from 'lucide-react';

interface MismatchAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MismatchAlertModal: React.FC<MismatchAlertModalProps> = ({ isOpen, onClose }) => {
  const { mismatchAlerts, resolveMismatchAlert } = useApp();
  const [activeFilter, setActiveFilter] = useState<'all' | 'unresolved' | 'resolved'>('unresolved');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  if (!isOpen) return null;

  const filteredAlerts = mismatchAlerts.filter(alert => {
    if (activeFilter === 'unresolved') return alert.status === 'unresolved' || alert.status === 'acknowledged';
    if (activeFilter === 'resolved') return alert.status === 'resolved';
    return true;
  });

  const handleResolveSubmit = (id: string) => {
    resolveMismatchAlert(id, resolutionNote || 'Reconciliation completed and audited.');
    setResolvingId(null);
    setResolutionNote('');
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return createPortal(
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
    >
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden my-auto relative">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF6F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#6D28D9]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">
                Discrepancy & Mismatch Alert Center
              </h2>
              <p className="text-xs text-[#71717A]">
                Audit system tracking stocks, collections, and field report variances
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F3ECE1] text-[#71717A] hover:text-[#111111] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="px-6 py-3 border-b border-[#EFE8DC] flex gap-2">
          <button
            onClick={() => setActiveFilter('unresolved')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeFilter === 'unresolved'
                ? 'bg-[#6D28D9] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#52525B] hover:bg-[#F3ECE1]'
            }`}
          >
            Active Issues ({mismatchAlerts.filter(a => a.status !== 'resolved').length})
          </button>
          <button
            onClick={() => setActiveFilter('resolved')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeFilter === 'resolved'
                ? 'bg-[#6D28D9] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#52525B] hover:bg-[#F3ECE1]'
            }`}
          >
            Resolved ({mismatchAlerts.filter(a => a.status === 'resolved').length})
          </button>
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeFilter === 'all'
                ? 'bg-[#6D28D9] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#52525B] hover:bg-[#F3ECE1]'
            }`}
          >
            All Alerts ({mismatchAlerts.length})
          </button>
        </div>

        {/* Alert List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-80" />
              <p className="text-sm font-semibold text-slate-800">No Discrepancies Found</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                All reported dispatches, field collections, and inventory levels are completely synchronized.
              </p>
            </div>
          ) : (
            filteredAlerts.map(alert => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition ${
                  alert.status === 'resolved'
                    ? 'bg-slate-50/70 border-slate-200 opacity-80'
                    : 'bg-white border-slate-200 shadow-sm hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border ${getSeverityBadge(
                        alert.severity
                      )}`}
                    >
                      {alert.severity} priority
                    </span>
                    <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {alert.timestamp}
                    </span>
                  </div>

                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      alert.status === 'resolved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700 animate-pulse'
                    }`}
                  >
                    {alert.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-1">{alert.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">{alert.description}</p>

                {/* Variance Highlight */}
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 font-medium">Variance Detected:</span>
                    <span className="font-bold text-rose-600 font-mono">{alert.discrepancyValue}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <span className="flex items-center gap-1 text-[11px]">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      {alert.distributorName}
                    </span>
                    {alert.executiveName && (
                      <span className="flex items-center gap-1 text-[11px]">
                        <Briefcase className="w-3 h-3 text-slate-400" />
                        {alert.executiveName}
                      </span>
                    )}
                    {alert.salesPoint && (
                      <span className="flex items-center gap-1 text-[11px]">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {alert.salesPoint}
                      </span>
                    )}
                  </div>
                </div>

                {alert.resolutionNotes && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 mb-3">
                    <span className="font-semibold">Resolution Note:</span> {alert.resolutionNotes}
                  </div>
                )}

                {/* Resolution Action */}
                {alert.status !== 'resolved' && (
                  <div>
                    {resolvingId === alert.id ? (
                      <div className="mt-2 space-y-2 pt-2 border-t border-slate-100">
                        <input
                          type="text"
                          value={resolutionNote}
                          onChange={e => setResolutionNote(e.target.value)}
                          placeholder="Enter resolution details (e.g., Credit note issued, Stock adjusted)"
                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setResolvingId(null)}
                            className="px-3 py-1 rounded-md text-xs text-slate-600 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleResolveSubmit(alert.id)}
                            className="px-3 py-1 rounded-md text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Mark Resolved
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setResolvingId(alert.id);
                          setResolutionNote('');
                        }}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolve Discrepancy
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-3 border-t border-[#EFE8DC] bg-[#FAF6F0] flex items-center justify-between text-xs text-[#71717A]">
          <span>Real-time discrepancy watcher active</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#6D28D9] text-white font-medium hover:bg-[#5B21B6] transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
