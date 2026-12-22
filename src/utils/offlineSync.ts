import localforage from 'localforage';
import { AttendanceRecord, DailySalesReport } from '../types';

// Configure localForage dedicated instance
const offlineStore = localforage.createInstance({
  name: 'distrisync_erp',
  storeName: 'offline_queue',
  description: 'DistriSync Sales Executive Offline Cache & Sync Queue'
});

const ATTENDANCE_QUEUE_KEY = 'queued_attendances_v1';
const DSR_QUEUE_KEY = 'queued_dsr_reports_v1';
const SIMULATED_OFFLINE_KEY = 'distrisync_simulated_offline';

export interface QueuedAttendance extends Omit<AttendanceRecord, 'id'> {
  tempId: string;
  queuedAt: string;
  synced: boolean;
}

export interface QueuedDsr extends Omit<DailySalesReport, 'id' | 'reportNumber'> {
  tempId: string;
  tempReportNumber: string;
  queuedAt: string;
  synced: boolean;
}

export interface QueueSummary {
  attendanceCount: number;
  dsrCount: number;
  totalPending: number;
  isOnline: boolean;
  isSimulatedOffline: boolean;
}

// Simulated offline mode (allows field executives & testers to test offline capabilities without unplugging Wi-Fi)
export const isSimulatedOfflineMode = (): boolean => {
  try {
    return localStorage.getItem(SIMULATED_OFFLINE_KEY) === 'true';
  } catch {
    return false;
  }
};

export const setSimulatedOfflineMode = (enabled: boolean): void => {
  try {
    localStorage.setItem(SIMULATED_OFFLINE_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent('distrisync_network_status_changed', { detail: { isSimulated: enabled } }));
  } catch (e) {
    console.error('Error toggling simulated offline mode', e);
  }
};

export const isEffectiveOnline = (): boolean => {
  if (isSimulatedOfflineMode()) {
    return false;
  }
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
};

// Queue notification helper
const notifyQueueChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('distrisync_offline_queue_changed'));
  }
};

/**
 * Attendance Queue Methods
 */
export const saveOfflineAttendance = async (
  record: Omit<AttendanceRecord, 'id'>
): Promise<QueuedAttendance> => {
  const existing = (await offlineStore.getItem<QueuedAttendance[]>(ATTENDANCE_QUEUE_KEY)) || [];
  const tempItem: QueuedAttendance = {
    ...record,
    tempId: `offline-att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    queuedAt: new Date().toISOString(),
    synced: false
  };

  const updated = [tempItem, ...existing];
  await offlineStore.setItem(ATTENDANCE_QUEUE_KEY, updated);
  notifyQueueChange();
  return tempItem;
};

export const getQueuedAttendances = async (): Promise<QueuedAttendance[]> => {
  const items = await offlineStore.getItem<QueuedAttendance[]>(ATTENDANCE_QUEUE_KEY);
  return items || [];
};

export const removeQueuedAttendance = async (tempId: string): Promise<void> => {
  const existing = (await offlineStore.getItem<QueuedAttendance[]>(ATTENDANCE_QUEUE_KEY)) || [];
  const filtered = existing.filter(i => i.tempId !== tempId);
  await offlineStore.setItem(ATTENDANCE_QUEUE_KEY, filtered);
  notifyQueueChange();
};

/**
 * DSR Reports Queue Methods
 */
export const saveOfflineDsr = async (
  dsr: Omit<DailySalesReport, 'id' | 'reportNumber'>
): Promise<QueuedDsr> => {
  const existing = (await offlineStore.getItem<QueuedDsr[]>(DSR_QUEUE_KEY)) || [];
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const tempReportNumber = `OFFLINE-DSR-${dateStr}-${Date.now().toString().slice(-4)}`;

  const tempItem: QueuedDsr = {
    ...dsr,
    tempId: `offline-dsr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    tempReportNumber,
    queuedAt: now.toISOString(),
    synced: false
  };

  const updated = [tempItem, ...existing];
  await offlineStore.setItem(DSR_QUEUE_KEY, updated);
  notifyQueueChange();
  return tempItem;
};

export const getQueuedDsrs = async (): Promise<QueuedDsr[]> => {
  const items = await offlineStore.getItem<QueuedDsr[]>(DSR_QUEUE_KEY);
  return items || [];
};

export const removeQueuedDsr = async (tempId: string): Promise<void> => {
  const existing = (await offlineStore.getItem<QueuedDsr[]>(DSR_QUEUE_KEY)) || [];
  const filtered = existing.filter(i => i.tempId !== tempId);
  await offlineStore.setItem(DSR_QUEUE_KEY, filtered);
  notifyQueueChange();
};

/**
 * Queue Summary & Sync
 */
export const getQueueSummary = async (): Promise<QueueSummary> => {
  const [attendances, dsrs] = await Promise.all([
    getQueuedAttendances(),
    getQueuedDsrs()
  ]);

  return {
    attendanceCount: attendances.length,
    dsrCount: dsrs.length,
    totalPending: attendances.length + dsrs.length,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSimulatedOffline: isSimulatedOfflineMode()
  };
};

export const clearAllOfflineQueue = async (): Promise<void> => {
  await Promise.all([
    offlineStore.removeItem(ATTENDANCE_QUEUE_KEY),
    offlineStore.removeItem(DSR_QUEUE_KEY)
  ]);
  notifyQueueChange();
};

/**
 * Batch Sync Pipeline
 * Synchronizes all pending localForage offline entries into the live application context
 */
export const syncAllOfflineData = async (
  onSyncAttendance: (record: Omit<AttendanceRecord, 'id'>) => void,
  onSyncDsr: (dsr: Omit<DailySalesReport, 'id' | 'reportNumber'>) => void
): Promise<{
  syncedAttendances: number;
  syncedDsrs: number;
  errors: string[];
}> => {
  const results = {
    syncedAttendances: 0,
    syncedDsrs: 0,
    errors: [] as string[]
  };

  try {
    const [attendances, dsrs] = await Promise.all([
      getQueuedAttendances(),
      getQueuedDsrs()
    ]);

    // Process attendances
    for (const item of attendances) {
      try {
        const { tempId, queuedAt, synced, ...recordData } = item;
        // Inject note regarding offline sync
        const enrichedRecord = {
          ...recordData,
          notes: recordData.notes
            ? `${recordData.notes} [Synced from Offline Queue, Captured: ${new Date(queuedAt).toLocaleTimeString()}]`
            : `[Synced from Offline Queue, Captured: ${new Date(queuedAt).toLocaleTimeString()}]`
        };
        onSyncAttendance(enrichedRecord);
        await removeQueuedAttendance(tempId);
        results.syncedAttendances++;
      } catch (err: any) {
        results.errors.push(`Attendance sync error: ${err?.message || 'Unknown error'}`);
      }
    }

    // Process DSRs
    for (const item of dsrs) {
      try {
        const { tempId, tempReportNumber, queuedAt, synced, ...dsrData } = item;
        const enrichedDsr = {
          ...dsrData,
          notes: dsrData.notes
            ? `${dsrData.notes} [Synced from Offline Queue - Local Ref: ${tempReportNumber}]`
            : `[Synced from Offline Queue - Local Ref: ${tempReportNumber}]`
        };
        onSyncDsr(enrichedDsr);
        await removeQueuedDsr(tempId);
        results.syncedDsrs++;
      } catch (err: any) {
        results.errors.push(`DSR sync error for ${item.shopName}: ${err?.message || 'Unknown error'}`);
      }
    }
  } catch (globalErr: any) {
    results.errors.push(`Sync batch failure: ${globalErr?.message || 'Unknown queue error'}`);
  }

  notifyQueueChange();
  return results;
};
