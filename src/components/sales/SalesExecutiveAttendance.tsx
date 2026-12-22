import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  isEffectiveOnline,
  saveOfflineAttendance,
  getQueuedAttendances,
  QueuedAttendance
} from '../../utils/offlineSync';
import {
  Camera,
  MapPin,
  Clock,
  Battery,
  CheckCircle2,
  AlertCircle,
  Upload,
  Calendar,
  Sparkles,
  Wifi,
  WifiOff,
  HardDrive
} from 'lucide-react';

interface SalesExecutiveAttendanceProps {
  executiveId: string;
}

export const SalesExecutiveAttendance: React.FC<SalesExecutiveAttendanceProps> = ({ executiveId }) => {
  const {
    currentUser,
    attendanceRecords,
    salesPoints,
    markAttendance,
    showToast
  } = useApp();

  const [queuedItems, setQueuedItems] = useState<QueuedAttendance[]>([]);
  const isOnline = isEffectiveOnline();

  const loadOfflineQueued = async () => {
    const list = await getQueuedAttendances();
    setQueuedItems(list.filter(q => q.executiveId === executiveId));
  };

  useEffect(() => {
    loadOfflineQueued();

    const handleQueueChange = () => {
      loadOfflineQueued();
    };

    window.addEventListener('distrisync_offline_queue_changed', handleQueueChange);
    window.addEventListener('distrisync_network_status_changed', handleQueueChange);

    return () => {
      window.removeEventListener('distrisync_offline_queue_changed', handleQueueChange);
      window.removeEventListener('distrisync_network_status_changed', handleQueueChange);
    };
  }, [executiveId]);

  const myRecords = attendanceRecords.filter(a => a.executiveId === executiveId);
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = myRecords.find(a => a.date === todayStr);
  const todayQueuedRecord = queuedItems.find(a => a.date === todayStr);

  const [salesPointName, setSalesPointName] = useState(
    currentUser?.assignedArea || 'Central Market Hub'
  );
  const [notes, setNotes] = useState('');
  const [selfiePreview, setSelfiePreview] = useState<string>(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Mock Photo library choices for quick market selfie select
  const sampleSelfies = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSelfiePreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitAttendance = async (e: React.FormEvent) => {
    e.preventDefault();

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const recordData = {
      executiveId,
      executiveName: currentUser?.name || 'Sales Rep',
      distributorId: currentUser?.distributorId || '',
      date: todayStr,
      checkInTime: timeStr,
      salesPoint: salesPointName,
      selfieUrl: selfiePreview,
      gpsLocation: {
        lat: 28.6139 + (Math.random() - 0.5) * 0.02,
        lng: 77.2090 + (Math.random() - 0.5) * 0.02,
        address: `${salesPointName}, Sector Market Commercial Point, New Delhi`
      },
      status: 'present' as const,
      batteryLevel: 88,
      notes: notes || 'Reached market point on time for morning retailer route.'
    };

    if (isEffectiveOnline()) {
      markAttendance(recordData);
      setSuccessMessage('Attendance check-in logged to live ERP database!');
    } else {
      // Save to localforage
      await saveOfflineAttendance(recordData);
      await loadOfflineQueued();
      setSuccessMessage('Attendance recorded in LocalForage offline queue! Will auto-sync when network reconnects.');
      showToast('Attendance saved offline in LocalForage.');
    }

    setTimeout(() => setSuccessMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Market Daily Attendance & Selfie Check-In
            </h2>
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                isOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{isOnline ? 'ONLINE SYNC' : 'LOCALFORAGE OFFLINE'}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Geo-tagged attendance with mandatory live market selfie and timestamp verification (works offline).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {todayRecord ? (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-semibold text-xs flex items-center gap-1.5 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
              <span>Checked in at {todayRecord.checkInTime}</span>
            </div>
          ) : todayQueuedRecord ? (
            <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-semibold text-xs flex items-center gap-1.5 border border-amber-200">
              <HardDrive className="w-4 h-4 text-amber-600" />
              <span>Queued Offline ({todayQueuedRecord.checkInTime})</span>
            </div>
          ) : (
            <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-semibold text-xs flex items-center gap-1.5 border border-amber-200">
              <Clock className="w-4 h-4" />
              <span>Pending Today's Check-in</span>
            </div>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Submission Form */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Camera className="w-4 h-4 text-blue-600" />
              <span>{todayRecord || todayQueuedRecord ? 'Update Daily Field Check-In' : 'Punch Today\'s Attendance'}</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">{todayStr}</span>
          </div>

          <form onSubmit={handleSubmitAttendance} className="space-y-4 text-xs">
            {/* Selfie Capture / Upload Box */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Market Location Selfie Photo
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300">
                <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shadow-inner flex-shrink-0">
                  <img
                    src={selfiePreview}
                    alt="Market Selfie Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] px-1 py-0.5 rounded font-mono">
                    LIVE
                  </div>
                </div>

                <div className="space-y-2 text-left w-full">
                  <div className="text-[11px] text-slate-500">
                    Snap a selfie at your assigned sales point market outlet to verify physical presence.
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>

                    {/* Quick sample pickers */}
                    <div className="flex items-center gap-1">
                      {sampleSelfies.map((s, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelfiePreview(s)}
                          className="w-7 h-7 rounded-lg overflow-hidden border border-slate-300 hover:scale-105 transition"
                          title={`Preset ${idx + 1}`}
                        >
                          <img src={s} alt={`Preset ${idx}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sales Point Field */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Sales Point Area / Route Location
              </label>
              <input
                type="text"
                value={salesPointName}
                onChange={e => setSalesPointName(e.target.value)}
                placeholder="e.g. Connaught Place Circle"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* GPS Geofence Simulator */}
            <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl space-y-1 text-slate-700">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold flex items-center gap-1 text-blue-900">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" /> GPS Geofence Status:
                </span>
                <span className="text-emerald-700 font-bold font-mono">LOCKED (Accuracy 4m)</span>
              </div>
              <p className="text-[10px] text-slate-500">
                Coords: 28.6139° N, 77.2090° E &bull; Battery: 88% &bull; Storage: LocalForage IndexedDB
              </p>
            </div>

            {/* Notes */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Field Notes / Route Plan</label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. Planning to visit 15 retail stores in block A & B"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {!isOnline
                  ? 'Queue Attendance Offline (LocalForage)'
                  : todayRecord || todayQueuedRecord
                  ? 'Update Daily Check-In'
                  : 'Punch Attendance Now'}
              </span>
            </button>
          </form>
        </div>

        {/* Attendance History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Past Attendance Records ({myRecords.length + queuedItems.length} Days)</span>
            </h3>
            {queuedItems.length > 0 && (
              <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
                <HardDrive className="w-3 h-3" />
                <span>{queuedItems.length} Offline Queued</span>
              </span>
            )}
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {/* Show Offline Queued items first */}
            {queuedItems.map(q => (
              <div
                key={q.tempId}
                className="p-3.5 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/50 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={q.selfieUrl}
                    alt="Selfie"
                    className="w-10 h-10 rounded-lg object-cover border border-amber-300 shadow-sm flex-shrink-0"
                  />
                  <div>
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{q.date}</span>
                      <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                        Queued in LocalForage
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-amber-600" /> {q.checkInTime} &bull; {q.salesPoint}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 inline-block">
                    PENDING SYNC
                  </span>
                  <div className="text-[10px] text-slate-400 font-mono mt-1">Bat: {q.batteryLevel}%</div>
                </div>
              </div>
            ))}

            {/* Live synced records */}
            {myRecords.map(rec => (
              <div
                key={rec.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  {rec.selfieUrl ? (
                    <img
                      src={rec.selfieUrl}
                      alt="Selfie"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shadow-sm flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center font-bold text-slate-500">
                      IMG
                    </div>
                  )}

                  <div>
                    <div className="font-bold text-slate-900">{rec.date}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-slate-400" /> {rec.checkInTime} &bull; {rec.salesPoint}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 inline-block">
                    {rec.status}
                  </span>
                  <div className="text-[10px] text-slate-400 font-mono mt-1">Bat: {rec.batteryLevel}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
