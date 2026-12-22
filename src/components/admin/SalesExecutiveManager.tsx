import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { User, AttendanceRecord, SalaryStructure } from '../../types';
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Building2,
  Calendar,
  Clock,
  Battery,
  DollarSign,
  Camera,
  X,
  Phone,
  Mail,
  CheckCircle2,
  UserCheck
} from 'lucide-react';

export const SalesExecutiveManager: React.FC = () => {
  const {
    users,
    salesPoints,
    attendanceRecords,
    salaryStructures,
    dsrReports,
    addSalesExecutive,
    updateSalesExecutive,
    deleteSalesExecutive
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExec, setEditingExec] = useState<User | null>(null);
  const [selectedAttendanceModal, setSelectedAttendanceModal] = useState<AttendanceRecord | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [distributorId, setDistributorId] = useState('');
  const [salesPointId, setSalesPointId] = useState('');
  const [baseSalary, setBaseSalary] = useState(24000);
  const [dailyAllowance, setDailyAllowance] = useState(350);
  const [monthlyTarget, setMonthlyTarget] = useState(120000);

  const distributors = users.filter(u => u.role === 'distributor');
  const salesExecutives = users.filter(u => u.role === 'sales_executive');

  const handleOpenAdd = () => {
    setName('');
    setEmail('');
    setPhone('');
    setDistributorId(distributors[0]?.id || '');
    setSalesPointId(salesPoints[0]?.id || '');
    setBaseSalary(24000);
    setDailyAllowance(350);
    setMonthlyTarget(120000);
    setEditingExec(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (exec: User) => {
    setEditingExec(exec);
    setName(exec.name);
    setEmail(exec.email);
    setPhone(exec.phone);
    setDistributorId(exec.distributorId || distributors[0]?.id || '');
    setSalesPointId(exec.salesPointId || salesPoints[0]?.id || '');

    const sal = salaryStructures.find(s => s.executiveId === exec.id);
    if (sal) {
      setBaseSalary(sal.baseSalaryMonthly);
      setDailyAllowance(sal.dailyAllowance);
      setMonthlyTarget(sal.salesTargetMonthly);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = salesPoints.find(p => p.id === salesPointId);

    if (editingExec) {
      updateSalesExecutive(editingExec.id, {
        name,
        email,
        phone,
        distributorId,
        salesPointId,
        assignedArea: sp ? sp.name : 'Assigned Route'
      });
    } else {
      addSalesExecutive(
        {
          name,
          email,
          phone,
          distributorId,
          salesPointId,
          assignedArea: sp ? sp.name : 'Assigned Route'
        },
        {
          baseSalaryMonthly: Number(baseSalary),
          dailyAllowance: Number(dailyAllowance),
          salesTargetMonthly: Number(monthlyTarget)
        }
      );
    }

    setIsModalOpen(false);
    setEditingExec(null);
  };

  const handleDelete = (id: string, execName: string) => {
    if (window.confirm(`Are you sure you want to remove sales executive "${execName}"?`)) {
      deleteSalesExecutive(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">Sales Executive Force Command</h2>
          <p className="text-xs text-slate-500">
            Manage field executives, assign distributors & sales point routes, monitor live attendance & targets.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Sales Executive</span>
        </button>
      </div>

      {/* Executives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {salesExecutives.map(exec => {
          const dist = distributors.find(d => d.id === exec.distributorId);
          const sp = salesPoints.find(p => p.id === exec.salesPointId || p.assignedExecutiveIds.includes(exec.id));
          const latestAtt = attendanceRecords.find(a => a.executiveId === exec.id);
          const sal = salaryStructures.find(s => s.executiveId === exec.id);
          const execDSRs = dsrReports.filter(d => d.executiveId === exec.id);
          const totalSales = execDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

          return (
            <div
              key={exec.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-slate-300 transition"
            >
              <div className="space-y-3">
                {/* Top Info */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {latestAtt?.selfieUrl ? (
                        <img
                          src={latestAtt.selfieUrl}
                          alt={exec.name}
                          className="w-11 h-11 rounded-xl object-cover border border-slate-200 shadow-sm"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm">
                          {exec.name[0]}
                        </div>
                      )}
                      <span
                        className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                          latestAtt?.status === 'present' ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                        title={latestAtt?.status === 'present' ? 'Checked-in' : 'Offline'}
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">{exec.name}</h3>
                      <div className="text-[11px] text-slate-500 font-mono">{exec.phone}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(exec)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                      title="Edit Executive"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(exec.id, exec.name)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                      title="Delete Executive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Distributor & Sales Point Area Mapped */}
                <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400" /> Distributor:
                    </span>
                    <span className="font-semibold text-slate-900 truncate max-w-[140px]">
                      {dist ? dist.name.split('(')[0] : 'Unassigned'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" /> Sales Point:
                    </span>
                    <span className="font-semibold text-blue-700 truncate max-w-[140px]">
                      {sp ? sp.name : exec.assignedArea || 'Not assigned'}
                    </span>
                  </div>
                </div>

                {/* Live Attendance Snapshot */}
                <div className="p-3 rounded-xl border border-slate-100 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> Today's Attendance
                    </span>
                    {latestAtt ? (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {latestAtt.status} ({latestAtt.checkInTime})
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Not checked in
                      </span>
                    )}
                  </div>

                  {latestAtt && (
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate max-w-[180px]">
                        GPS: {latestAtt.gpsLocation.address.slice(0, 24)}...
                      </span>
                      {latestAtt.selfieUrl && (
                        <button
                          onClick={() => setSelectedAttendanceModal(latestAtt)}
                          className="text-blue-600 hover:underline flex items-center gap-0.5 font-medium"
                        >
                          <Camera className="w-3 h-3" /> View Photo
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Salary & Performance Summary */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Base Salary</div>
                    <div className="font-bold text-slate-900 font-mono mt-0.5">
                      ₹{sal?.baseSalaryMonthly.toLocaleString('en-IN') || '22,000'}/mo
                    </div>
                    <div className="text-[10px] text-slate-500">+ ₹{sal?.dailyAllowance || 350}/day DA</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Sales Logged</div>
                    <div className="font-bold text-emerald-700 font-mono mt-0.5">
                      ₹{totalSales.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-500">Target: ₹{(sal?.salesTargetMonthly || 100000)/1000}k</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Joined {exec.joinedDate}</span>
                <span className="text-blue-600 font-medium">{execDSRs.length} orders billed</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance Detail Photo Preview Modal */}
      {selectedAttendanceModal && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedAttendanceModal(null); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 max-w-md w-full overflow-hidden my-auto relative">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Market Check-in: {selectedAttendanceModal.executiveName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedAttendanceModal(null)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="w-full h-64 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={selectedAttendanceModal.selfieUrl}
                  alt="Market Check-in Selfie"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span className="text-slate-500 font-medium">Check-in Timestamp:</span>
                  <span className="font-bold text-slate-900">
                    {selectedAttendanceModal.date} at {selectedAttendanceModal.checkInTime}
                  </span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span className="text-slate-500 font-medium">Sales Point Location:</span>
                  <span className="font-bold text-slate-900">{selectedAttendanceModal.salesPoint}</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-slate-500 font-medium block mb-0.5">GPS Geofence Address:</span>
                  <span className="font-mono text-[11px] text-slate-800">
                    {selectedAttendanceModal.gpsLocation.address} ({selectedAttendanceModal.gpsLocation.lat.toFixed(4)}, {selectedAttendanceModal.gpsLocation.lng.toFixed(4)})
                  </span>
                </div>
                {selectedAttendanceModal.notes && (
                  <div className="p-2 rounded-lg bg-blue-50 border border-blue-100 text-blue-900">
                    <span className="font-semibold block mb-0.5">Field Notes:</span>
                    {selectedAttendanceModal.notes}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[#EFE8DC] bg-[#FAF6F0] flex justify-end">
              <button
                onClick={() => setSelectedAttendanceModal(null)}
                className="px-4 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-lg text-xs font-semibold transition"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Add / Edit Sales Executive Modal */}
      {isModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 max-w-lg w-full overflow-hidden flex flex-col my-auto relative">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                {editingExec ? 'Edit Sales Executive Profile' : 'Add New Field Sales Executive'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Executive Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 97000 00000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email (App Login)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. rahul@sales.io"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Assigned Distributor
                  </label>
                  <select
                    value={distributorId}
                    onChange={e => setDistributorId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    required
                  >
                    {distributors.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name.split('(')[0]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Sales Point Area Mapped
                  </label>
                  <select
                    value={salesPointId}
                    onChange={e => setSalesPointId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    required
                  >
                    {salesPoints.map(sp => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name} ({sp.city})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <h4 className="font-bold text-slate-900 mb-2">Salary & Performance Targets</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Base Pay (₹/mo)</label>
                    <input
                      type="number"
                      value={baseSalary}
                      onChange={e => setBaseSalary(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Daily DA (₹/day)</label>
                    <input
                      type="number"
                      value={dailyAllowance}
                      onChange={e => setDailyAllowance(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Sales Target (₹)</label>
                    <input
                      type="number"
                      value={monthlyTarget}
                      onChange={e => setMonthlyTarget(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-500/20"
                >
                  {editingExec ? 'Save Changes' : 'Create Sales Executive'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
