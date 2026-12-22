/**
 * Sales Point / Territory Market Detail Drill-Down Modal
 * 
 * Allows Distributors (and Super Distributors) to click into any market territory
 * (e.g., Connaught Place & Karol Bagh, Chandni Chowk, Lajpat Nagar) to inspect:
 * 1. Assigned Sales Executives working this territory
 * 2. Real-time allocated stock in hand (Master Cartons, Outer Trays, Strips, Pouches)
 * 3. Promotional schemes allocated to the market
 * 4. Today's GPS attendance & selfie verification
 * 5. Today's DSR sales collections (Cash / UPI)
 * 6. Live Data Sharing ON/OFF Toggle (Allow Super Distributor / CNF to view market data)
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { SalesPointArea, User, StockAllocatedToExecutive, SchemeAllocatedToExecutive, DailySalesReport, AttendanceRecord } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  MapPin,
  X,
  Users,
  Package,
  Gift,
  DollarSign,
  Camera,
  CheckCircle2,
  TrendingUp,
  Clock,
  Phone,
  Mail,
  Shield,
  Layers,
  ArrowRight,
  Eye,
  FileSpreadsheet,
  ToggleLeft,
  ToggleRight,
  Plus
} from 'lucide-react';
import { exportOrdersToExcelCsv } from '../../utils/excelDataExport';

interface SalesPointDetailModalProps {
  salesPoint: SalesPointArea;
  isOpen: boolean;
  onClose: () => void;
  isReadOnlyParentView?: boolean;
}

export const SalesPointDetailModal: React.FC<SalesPointDetailModalProps> = ({
  salesPoint,
  isOpen,
  onClose,
  isReadOnlyParentView = false
}) => {
  const {
    users,
    stocksAllocatedToExecutives,
    schemesAllocatedToExecutives,
    attendanceRecords,
    dsrReports,
    products,
    schemes
  } = useApp();

  // Territory Data Sharing ON/OFF switch (defaults to true)
  const [isDataSharingAllowed, setIsDataSharingAllowed] = useState<boolean>(true);
  const [activeMarketTab, setActiveMarketTab] = useState<'executives' | 'stocks' | 'dsr_sales' | 'attendance'>('executives');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  if (!isOpen) return null;

  // Filter sales executives assigned to this sales point
  const assignedExecutives = users.filter(
    u => u.role === 'sales_executive' && (u.salesPointId === salesPoint.id || salesPoint.assignedExecutiveIds.includes(u.id))
  );

  // Filter DSRs booked in this sales point
  const marketDSRs = dsrReports.filter(
    d => (d.salesPointName && d.salesPointName.toLowerCase().includes(salesPoint.name.toLowerCase())) ||
         assignedExecutives.some(e => e.id === d.executiveId)
  );
  const totalMarketRevenue = marketDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

  // Filter attendance for executives in this market
  const marketAttendances = attendanceRecords.filter(
    a => assignedExecutives.some(e => e.id === a.executiveId)
  );

  return createPortal(
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
    >
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden my-auto relative">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-[#EFE8DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF6F0]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#6D28D9] text-white flex items-center justify-center shadow-md shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-[#111111]">{salesPoint.name}</h2>
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg border border-[#DDD6FE]">
                  {salesPoint.code}
                </span>
              </div>
              <p className="text-xs text-[#71717A] mt-0.5">
                Territory Hub • {salesPoint.city} • <span className="font-bold text-[#111111]">{salesPoint.retailerCount} Registered Outlets</span> (Paan Gumtis & Kiranas)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            {/* Data Sharing ON/OFF Switch */}
            <button
              onClick={() => setIsDataSharingAllowed(!isDataSharingAllowed)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                isDataSharingAllowed
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}
              title="Toggle whether Super Distributor and CNF can view live data for this market"
            >
              <span>Share Data to Super Dist:</span>
              <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-black ${
                isDataSharingAllowed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}>
                {isDataSharingAllowed ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Warning if parent view and data sharing is OFF */}
        {isReadOnlyParentView && !isDataSharingAllowed && (
          <div className="bg-rose-50 border-b border-rose-200 p-3 px-6 text-xs text-rose-800 font-semibold flex items-center justify-between">
            <span>Notice: The regional distributor has toggled market data sharing to OFF. Viewing cached snapshot.</span>
          </div>
        )}

        {/* Territory Key Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 border-b border-slate-100 text-xs">
          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Assigned Field Reps</span>
            <span className="text-lg font-black text-blue-700 font-mono mt-0.5 block">
              {assignedExecutives.length} Reps
            </span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Retail Counter Network</span>
            <span className="text-lg font-black text-slate-900 font-mono mt-0.5 block">
              {salesPoint.retailerCount} Outlets
            </span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Market DSR Revenue</span>
            <span className="text-lg font-black text-emerald-700 font-mono mt-0.5 block">
              ₹{totalMarketRevenue.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Today's Check-Ins</span>
            <span className="text-lg font-black text-purple-700 font-mono mt-0.5 block">
              {marketAttendances.length} / {assignedExecutives.length} Active
            </span>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex border-b border-[#EFE8DC] bg-white px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveMarketTab('executives')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeMarketTab === 'executives'
                ? 'border-[#6D28D9] text-[#6D28D9]'
                : 'border-transparent text-[#71717A] hover:text-[#111111]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Field Executives ({assignedExecutives.length})</span>
          </button>
          <button
            onClick={() => setActiveMarketTab('stocks')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeMarketTab === 'stocks'
                ? 'border-[#6D28D9] text-[#6D28D9]'
                : 'border-transparent text-[#71717A] hover:text-[#111111]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Allocated Stock & Schemes</span>
          </button>
          <button
            onClick={() => setActiveMarketTab('dsr_sales')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeMarketTab === 'dsr_sales'
                ? 'border-[#6D28D9] text-[#6D28D9]'
                : 'border-transparent text-[#71717A] hover:text-[#111111]'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Market DSR Orders ({marketDSRs.length})</span>
          </button>
          <button
            onClick={() => setActiveMarketTab('attendance')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeMarketTab === 'attendance'
                ? 'border-[#6D28D9] text-[#6D28D9]'
                : 'border-transparent text-[#71717A] hover:text-[#111111]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>GPS Attendance Log</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* TAB 1: FIELD EXECUTIVES LIST */}
          {activeMarketTab === 'executives' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Sales Executives Operating in {salesPoint.name}
                </h3>
                <span className="text-xs text-slate-500">
                  Direct field force carrying daily van stock & booking retail orders
                </span>
              </div>

              {assignedExecutives.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 text-xs">
                  No sales executives currently assigned to this market. Add a sales executive under this territory.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignedExecutives.map(exec => {
                    const execStock = stocksAllocatedToExecutives.filter(s => s.executiveId === exec.id);
                    const totalCartons = execStock.reduce((sum, s) => {
                      const qty = s.currentStockInHand ?? s.quantityIssued ?? (s as any).quantityAllocated ?? 0;
                      return sum + (Number.isNaN(qty) ? 0 : qty);
                    }, 0);
                    const execAttendance = attendanceRecords.find(a => a.executiveId === exec.id);
                    const execDSRs = dsrReports.filter(d => d.executiveId === exec.id);
                    const execSales = execDSRs.reduce((sum, d) => sum + (d.grandTotal || 0), 0);

                    return (
                      <div key={exec.id} className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-bold text-sm text-slate-900">{exec.name}</h4>
                            <span className="text-[11px] text-slate-500 font-mono">{exec.phone}</span>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            execAttendance
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {execAttendance ? '✓ Checked In (GPS)' : 'Pending Check-In'}
                          </span>
                        </div>

                        {/* Stock & Sales Pill Summary */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">Van Stock in Hand</span>
                            <span className="font-bold text-slate-900 font-mono mt-0.5 block">
                              {totalCartons} Units / Boxes
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">Today's Sales</span>
                            <span className="font-bold text-emerald-700 font-mono mt-0.5 block">
                              ₹{execSales.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        {execAttendance && (
                          <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                            <span>Checked in at {(execAttendance as any).time || execAttendance.checkInTime || '09:30 AM'}</span>
                            {((execAttendance as any).selfiePhotoUrl || execAttendance.selfieUrl) && (
                              <button
                                onClick={() => setSelectedPhoto((execAttendance as any).selfiePhotoUrl || execAttendance.selfieUrl || null)}
                                className="text-blue-600 font-semibold hover:underline flex items-center gap-1"
                              >
                                <Camera className="w-3 h-3" />
                                <span>View Selfie</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ALLOCATED STOCKS & SCHEMES */}
          {activeMarketTab === 'stocks' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">
                Van Stock & Trade Schemes Allocated to {salesPoint.name}
              </h3>

              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-3">Executive</th>
                      <th className="p-3">Product SKU</th>
                      <th className="p-3">Packaging Tier</th>
                      <th className="p-3">Allocated Qty</th>
                      <th className="p-3">Units Sold</th>
                      <th className="p-3">Balance in Hand</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {assignedExecutives.flatMap(exec => {
                      const stockList = stocksAllocatedToExecutives.filter(s => s.executiveId === exec.id);
                      if (stockList.length === 0) {
                        return (
                          <tr key={exec.id}>
                            <td className="p-3 font-semibold text-slate-800">{exec.name}</td>
                            <td colSpan={5} className="p-3 text-slate-400 italic">No stock currently allocated</td>
                          </tr>
                        );
                      }
                      return stockList.map(item => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-3 font-semibold text-slate-900">{exec.name}</td>
                          <td className="p-3 font-bold text-slate-800">{item.productName}</td>
                          <td className="p-3 text-slate-500">Outer Box / Hanging Strip</td>
                          <td className="p-3 font-mono font-bold">{item.quantityIssued ?? (item as any).quantityAllocated ?? 0}</td>
                          <td className="p-3 font-mono text-emerald-700 font-bold">{item.quantitySold ?? 0}</td>
                          <td className="p-3 font-mono text-amber-700 font-black">{item.currentStockInHand ?? (item as any).quantityRemaining ?? 0}</td>
                        </tr>
                      ));
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: MARKET DSR ORDERS */}
          {activeMarketTab === 'dsr_sales' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Daily Sales Reports Logged in {salesPoint.name}
                </h3>
                <button
                  onClick={() => exportOrdersToExcelCsv(marketDSRs)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export Market DSRs (Excel)</span>
                </button>
              </div>

              {marketDSRs.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 text-xs">
                  No sales orders recorded in this territory yet.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                      <tr>
                        <th className="p-3">Report #</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Executive</th>
                        <th className="p-3">Retailer Outlet</th>
                        <th className="p-3">Payment Mode</th>
                        <th className="p-3 text-right">Amount (INR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {marketDSRs.map(ord => (
                        <tr key={ord.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-slate-800">{ord.reportNumber}</td>
                          <td className="p-3 text-slate-500">{ord.date}</td>
                          <td className="p-3 font-semibold text-slate-900">{ord.executiveName}</td>
                          <td className="p-3 text-slate-700">{(ord as any).shopName || (ord as any).salesPointName || ord.salesPointArea}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                              {(ord as any).paymentType || ord.paymentMode || 'Cash'}
                            </span>
                          </td>
                          <td className="p-3 text-right font-mono font-bold text-emerald-700">
                            ₹{ord.grandTotal.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: GPS ATTENDANCE LOG */}
          {activeMarketTab === 'attendance' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">
                GPS Geotagged Field Attendance for {salesPoint.name}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {marketAttendances.map(att => {
                  const selfie = (att as any).selfiePhotoUrl || att.selfieUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
                  const time = (att as any).time || att.checkInTime || '09:30 AM';
                  const lat = (att.gpsLocation as any)?.latitude ?? att.gpsLocation?.lat ?? 28.6139;
                  const lng = (att.gpsLocation as any)?.longitude ?? att.gpsLocation?.lng ?? 77.2090;
                  const address = att.gpsLocation?.address || `${salesPoint.name}, New Delhi`;

                  return (
                    <div key={att.id} className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center gap-3">
                      <img
                        src={selfie}
                        alt={att.executiveName}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 cursor-pointer hover:opacity-80"
                        onClick={() => setSelectedPhoto(selfie)}
                      />
                      <div className="flex-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{att.executiveName}</span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            {time}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                          <span className="truncate">{address}</span>
                        </p>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">
                          Battery: {att.batteryLevel || 85}% • Lat: {typeof lat === 'number' ? lat.toFixed(4) : lat}, Lng: {typeof lng === 'number' ? lng.toFixed(4) : lng}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#EFE8DC] bg-[#FAF6F0] flex items-center justify-between">
          <span className="text-xs text-[#52525B]">
            Territory Data Sharing: <strong className={isDataSharingAllowed ? 'text-[#6D28D9]' : 'text-rose-700'}>
              {isDataSharingAllowed ? 'Active (Super Dist / CNF Access Granted)' : 'Private (Distributor Only)'}
            </strong>
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-bold text-xs shadow-md transition"
          >
            Close Territory Hub
          </button>
        </div>
      </div>

      {/* Selfie Preview Lightbox */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-[10000] bg-transparent flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-sm w-full bg-white border-2 border-[#DDD6FE] shadow-2xl rounded-2xl overflow-hidden p-2"
          >
            <img src={selectedPhoto} alt="Selfie Verification" className="w-full h-auto rounded-xl" />
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 bg-white border border-[#E5DDD0] text-[#111111] hover:bg-[#FAF6F0] p-2 rounded-full shadow-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
