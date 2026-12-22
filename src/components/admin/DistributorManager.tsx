import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { User, SalesPointArea } from '../../types';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Users,
  Phone,
  Mail,
  Check,
  X,
  TrendingUp,
  Package,
  ArrowRight
} from 'lucide-react';
import { SalesPointDetailModal } from '../distributor/SalesPointDetailModal';

export const DistributorManager: React.FC = () => {
  const {
    users,
    salesPoints,
    addDistributor,
    updateDistributor,
    deleteDistributor,
    dsrReports
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDistributor, setEditingDistributor] = useState<User | null>(null);
  const [selectedSalesPointForDrilldown, setSelectedSalesPointForDrilldown] = useState<SalesPointArea | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [assignedArea, setAssignedArea] = useState('');
  const [salesPointsInput, setSalesPointsInput] = useState('');

  const distributors = users.filter(u => u.role === 'distributor');
  const salesExecutives = users.filter(u => u.role === 'sales_executive');

  const handleOpenAdd = () => {
    setName('');
    setEmail('');
    setPhone('');
    setAssignedArea('');
    setSalesPointsInput('Central Market Point, Sector 10 Hub');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (dist: User) => {
    setEditingDistributor(dist);
    setName(dist.name);
    setEmail(dist.email);
    setPhone(dist.phone);
    setAssignedArea(dist.assignedArea || '');
    setIsAddModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingDistributor) {
      updateDistributor(editingDistributor.id, {
        name,
        email,
        phone,
        assignedArea
      });
    } else {
      const spNames = salesPointsInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      addDistributor(
        {
          name,
          email,
          phone,
          assignedArea
        },
        spNames.length > 0 ? spNames : ['Main City Sales Point']
      );
    }

    setIsAddModalOpen(false);
    setEditingDistributor(null);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove distributor "${name}" and its unassigned routes?`)) {
      deleteDistributor(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">Distributor Management Hub</h2>
          <p className="text-xs text-slate-500">
            Create, update, and manage distributors, mapped sales point territories, and field executive staffing.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Distributor</span>
        </button>
      </div>

      {/* Distributors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {distributors.map(dist => {
          const coveredPoints = salesPoints.filter(sp => sp.distributorId === dist.id);
          const execsUnder = salesExecutives.filter(e => e.distributorId === dist.id);
          const distDSRs = dsrReports.filter(d => d.distributorId === dist.id);
          const totalSales = distDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

          return (
            <div
              key={dist.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-slate-300 transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">{dist.name}</h3>
                      <span className="text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded inline-block mt-0.5">
                        {dist.assignedArea || 'General Zone'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(dist)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition"
                      title="Edit Distributor"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(dist.id, dist.name)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                      title="Delete Distributor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono text-[11px] truncate">{dist.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono text-[11px]">{dist.phone}</span>
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Sales Execs</div>
                    <div className="text-sm font-bold text-blue-700 mt-0.5">{execsUnder.length}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Sales Points</div>
                    <div className="text-sm font-bold text-purple-700 mt-0.5">{coveredPoints.length}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Sales Logged</div>
                    <div className="text-xs font-bold text-emerald-700 mt-0.5 font-mono">
                      ₹{(totalSales / 1000).toFixed(0)}k
                    </div>
                  </div>
                </div>

                {/* Sales Points Covered list */}
                <div className="pt-2">
                  <div className="text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-slate-400" /> Mapped Territory Hubs (Click to Drill Down)</span>
                    <span className="text-[10px] text-blue-600 font-bold">Interactive</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {coveredPoints.length === 0 ? (
                      <span className="text-[11px] text-slate-400 italic">No sales points assigned</span>
                    ) : (
                      coveredPoints.map(p => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedSalesPointForDrilldown(p)}
                          className="text-[10px] px-2.5 py-1 bg-amber-50 text-amber-900 hover:bg-amber-100 hover:border-amber-400 rounded-md border border-amber-200 font-bold flex items-center gap-1 transition shadow-xs"
                          title={`Click to inspect ${p.name} van stocks and field reps`}
                        >
                          <MapPin className="w-3 h-3 text-amber-600" />
                          <span>{p.name}</span>
                          <ArrowRight className="w-2.5 h-2.5 text-amber-500" />
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active Territory
                </span>
                {coveredPoints.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSalesPointForDrilldown(coveredPoints[0])}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
                  >
                    <span>Enter Hub Data</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Distributor Modal */}
      {isAddModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsAddModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 max-w-md w-full overflow-hidden flex flex-col my-auto relative">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                {editingDistributor ? 'Edit Distributor Profile' : 'Add New Distributor'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Distributor Name & Owner
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Apex Consumer Goods (Suresh Gupta)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email Address (Login ID)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. distributor@domain.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Assigned Region / Zone
                  </label>
                  <input
                    type="text"
                    value={assignedArea}
                    onChange={e => setAssignedArea(e.target.value)}
                    placeholder="e.g. North & Central Zone"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {!editingDistributor && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Initial Sales Points Covered (Comma-separated)
                  </label>
                  <textarea
                    rows={2}
                    value={salesPointsInput}
                    onChange={e => setSalesPointsInput(e.target.value)}
                    placeholder="Connaught Market, Karol Bagh, Daryaganj"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-500/20"
                >
                  {editingDistributor ? 'Update Distributor' : 'Save Distributor'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Sales Point Drilldown Modal for Super Distributor */}
      {selectedSalesPointForDrilldown && (
        <SalesPointDetailModal
          salesPoint={selectedSalesPointForDrilldown}
          isOpen={!!selectedSalesPointForDrilldown}
          onClose={() => setSelectedSalesPointForDrilldown(null)}
          isReadOnlyParentView={true}
        />
      )}
    </div>
  );
};
