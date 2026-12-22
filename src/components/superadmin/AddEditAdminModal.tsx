import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, UserCheck, Shield, Calendar, Phone, MessageSquare, CreditCard, DollarSign, MapPin, CheckCircle2 } from 'lucide-react';
import { User } from '../../types';

interface AddEditAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (adminData: Partial<User>) => void;
  adminToEdit?: User | null;
}

export const AddEditAdminModal: React.FC<AddEditAdminModalProps> = ({
  isOpen,
  onClose,
  onSave,
  adminToEdit
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(adminToEdit?.name || '');
  const [email, setEmail] = useState(adminToEdit?.email || '');
  const [phone, setPhone] = useState(adminToEdit?.phone || '');
  const [whatsappNo, setWhatsappNo] = useState(adminToEdit?.whatsappNo || adminToEdit?.phone || '');
  const [state, setState] = useState(adminToEdit?.state || '');
  const [appointmentDate, setAppointmentDate] = useState(
    adminToEdit?.appointmentDate || new Date().toISOString().split('T')[0]
  );
  const [aadhaarNo, setAadhaarNo] = useState(adminToEdit?.aadhaarNo || '');
  const [panNo, setPanNo] = useState(adminToEdit?.panNo || '');
  const [salaryMonthly, setSalaryMonthly] = useState(adminToEdit?.salaryMonthly || 65000);
  const [amountInvested, setAmountInvested] = useState(adminToEdit?.amountInvested || 500000);
  const [amountCredited, setAmountCredited] = useState(adminToEdit?.amountCredited || 450000);
  const [attendanceDaysPresent, setAttendanceDaysPresent] = useState(adminToEdit?.attendanceDaysPresent || 25);
  const [attendanceTotalDays, setAttendanceTotalDays] = useState(adminToEdit?.attendanceTotalDays || 26);
  const [attendanceStatus, setAttendanceStatus] = useState<User['attendanceStatus']>(
    adminToEdit?.attendanceStatus || 'present'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      email: email || `${name.toLowerCase().replace(/\s+/g, '.') || 'admin'}@distrisync.io`,
      phone,
      whatsappNo: whatsappNo || phone,
      state,
      appointmentDate,
      aadhaarNo,
      panNo,
      salaryMonthly: Number(salaryMonthly),
      salaryGiven: Number(salaryMonthly),
      salaryStatus: 'paid',
      amountInvested: Number(amountInvested),
      amountCredited: Number(amountCredited),
      attendanceStatus,
      attendanceDaysPresent: Number(attendanceDaysPresent),
      attendanceTotalDays: Number(attendanceTotalDays),
      role: 'admin',
      status: 'active'
    });
    onClose();
  };

  return createPortal(
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
    >
      <div className="bg-white rounded-3xl border-2 border-[#D8CFEA] shadow-[0_24px_70px_-12px_rgba(109,40,217,0.28)] w-full max-w-2xl overflow-hidden my-auto relative">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#FAF6F0] border-b border-[#E5DDD0] text-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#111111]">
                {adminToEdit ? 'Edit Super Distributor Details' : 'Appoint New Super Distributor'}
              </h3>
              <p className="text-[11px] text-[#52525B]">
                Configure state jurisdiction, appointment date, compensation, and credentials
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#52525B] hover:text-[#111111] hover:bg-[#EFE8DC] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Admin Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. North Zone Super Distributor"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Assigned State / C&F Hub <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={state}
                onChange={e => setState(e.target.value)}
                placeholder="e.g. Uttar Pradesh (Central C&F Hub)"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Official Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. superdistributor@enterprise.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>Appointment Date</span>
              </label>
              <input
                type="date"
                required
                value={appointmentDate}
                onChange={e => setAppointmentDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Contact Numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Calling Contact No. <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 98110 54321"
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>WhatsApp Mobile No. <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="text"
                required
                value={whatsappNo}
                onChange={e => setWhatsappNo(e.target.value)}
                placeholder="+91 98110 54321"
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* KYC Details (Aadhaar & PAN) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-purple-600" />
                <span>Aadhaar Card No. (Optional / KYC)</span>
              </label>
              <input
                type="text"
                value={aadhaarNo}
                onChange={e => setAadhaarNo(e.target.value)}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-amber-600" />
                <span>PAN Card No. (Optional / Tax)</span>
              </label>
              <input
                type="text"
                value={panNo}
                onChange={e => setPanNo(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono uppercase focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Financials & Investment */}
          <div className="bg-purple-50/60 p-3.5 rounded-2xl border border-purple-100 space-y-3">
            <h4 className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-purple-700" />
              <span>Compensation & State Capital Ledger</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-purple-800 block mb-1">
                  Monthly Salary (₹)
                </label>
                <input
                  type="number"
                  value={salaryMonthly}
                  onChange={e => setSalaryMonthly(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-purple-200 text-purple-950 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-purple-800 block mb-1">
                  Amount Invested (₹)
                </label>
                <input
                  type="number"
                  value={amountInvested}
                  onChange={e => setAmountInvested(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-purple-200 text-purple-950 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-purple-800 block mb-1">
                  Amount Credited by Admin (₹)
                </label>
                <input
                  type="number"
                  value={amountCredited}
                  onChange={e => setAmountCredited(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-purple-200 text-purple-950 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Attendance Tracking */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Attendance Status
              </label>
              <select
                value={attendanceStatus}
                onChange={e => setAttendanceStatus(e.target.value as User['attendanceStatus'])}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-blue-500"
              >
                <option value="present">Present on Duty</option>
                <option value="absent">Absent</option>
                <option value="on_leave">Approved Leave</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Days Present (This Month)
              </label>
              <input
                type="number"
                value={attendanceDaysPresent}
                onChange={e => setAttendanceDaysPresent(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Total Working Days
              </label>
              <input
                type="number"
                value={attendanceTotalDays}
                onChange={e => setAttendanceTotalDays(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition flex items-center gap-1.5 shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{adminToEdit ? 'Save Admin Updates' : 'Confirm & Appoint Admin'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
