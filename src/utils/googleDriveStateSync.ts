/**
 * Google Drive API Service Module for JSON Application State Database
 * Handles authentication, cloud file synchronization, state persistence,
 * and retrieval of the FMCG & Pan Masala SFA database from user's Google Drive.
 */

import { getGoogleAccessToken, isGoogleAuthenticated } from './googleAuthService';

const DRIVE_FOLDER_NAME = 'DistriSync_FMCG_SFA';
const DRIVE_STATE_FILENAME = 'distrisync_fmcg_panmasala_db.json';

export interface DriveJsonSyncStatus {
  isConfigured: boolean;
  folderId: string | null;
  fileId: string | null;
  lastSyncedAt: string | null;
  sizeBytes: number;
  syncState: 'idle' | 'saving' | 'retrieving' | 'synced' | 'error' | 'unauthenticated';
  lastError: string | null;
  version: number;
}

class GoogleDriveStateSyncService {
  private status: DriveJsonSyncStatus = {
    isConfigured: true,
    folderId: null,
    fileId: null,
    lastSyncedAt: null,
    sizeBytes: 0,
    syncState: 'idle',
    lastError: null,
    version: 1,
  };

  private listeners: Array<(status: DriveJsonSyncStatus) => void> = [];

  public subscribe(listener: (status: DriveJsonSyncStatus) => void): () => void {
    this.listeners.push(listener);
    listener(this.status);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l({ ...this.status }));
  }

  public getStatus(): DriveJsonSyncStatus {
    return { ...this.status };
  }

  /**
   * Locate or create the DistriSync_FMCG_SFA folder in the user's personal Google Drive
   */
  public async ensureAppFolder(accessToken: string): Promise<string> {
    if (this.status.folderId) {
      return this.status.folderId;
    }

    const folderQuery = encodeURIComponent(
      `name = '${DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
    );

    const searchRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${folderQuery}&fields=files(id,name)`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      if (searchData.files && searchData.files.length > 0) {
        this.status.folderId = searchData.files[0].id;
        return this.status.folderId;
      }
    }

    // Create folder if not found
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: DRIVE_FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder',
        description: 'Cloud database folder for DistriSync FMCG & Pan Masala SFA Portal',
      }),
    });

    if (!createRes.ok) {
      const err = await createRes.text();
      throw new Error(`Failed to create Google Drive folder (${createRes.status}): ${err}`);
    }

    const folderData = await createRes.json();
    this.status.folderId = folderData.id;
    return this.status.folderId;
  }

  /**
   * Save and synchronize JSON application state as a cloud database on Google Drive
   */
  public async saveJsonStateToDrive(stateData: Record<string, any>): Promise<DriveJsonSyncStatus> {
    const accessToken = await getGoogleAccessToken();
    if (!accessToken) {
      this.status.syncState = 'unauthenticated';
      this.status.lastError = 'Google Account not authenticated. Please sign in to sync with your Drive.';
      this.notify();
      throw new Error(this.status.lastError);
    }

    this.status.syncState = 'saving';
    this.status.lastError = null;
    this.notify();

    try {
      const folderId = await this.ensureAppFolder(accessToken);

      // Package state with sync envelopes
      const payloadObject = {
        app: 'DistriSync FMCG & Pan Masala SFA',
        version: '2.5.0-PORTABLE',
        syncedAt: new Date().toISOString(),
        databaseFormat: 'JSON_APPLICATION_STATE_DB',
        recordCounts: {
          outlets: stateData.outlets?.length || 0,
          inventory_skus: stateData.inventory_skus?.length || 0,
          schemes: stateData.schemes?.length || 0,
          orders: stateData.orders?.length || 0,
          merchandising_audits: stateData.merchandising_audits?.length || 0,
        },
        payload: stateData,
      };

      const jsonString = JSON.stringify(payloadObject, null, 2);
      const enc = new TextEncoder();
      const binaryJson = enc.encode(jsonString);
      this.status.sizeBytes = binaryJson.byteLength;

      // Check if file already exists in folder
      let fileId = this.status.fileId;
      if (!fileId) {
        const fileQuery = encodeURIComponent(
          `name = '${DRIVE_STATE_FILENAME}' and trashed = false and '${folderId}' in parents`
        );
        const searchFileRes = await fetch(
          `https://www.googleapis.com/drive/v3/files?q=${fileQuery}&fields=files(id,name,size,modifiedTime)`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );

        if (searchFileRes.ok) {
          const fileSearchData = await searchFileRes.json();
          if (fileSearchData.files && fileSearchData.files.length > 0) {
            fileId = fileSearchData.files[0].id;
            this.status.fileId = fileId;
          }
        }
      }

      // Multipart upload
      const metadata = {
        name: DRIVE_STATE_FILENAME,
        description: 'DistriSync FMCG & Pan Masala SFA JSON Application State Database',
        mimeType: 'application/json',
        ...(fileId ? {} : { parents: [folderId] }),
      };

      const boundary = '-------DistriSyncJsonSyncBoundary' + Math.random().toString(36).substring(2);
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const metadataPart = `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
        metadata
      )}`;
      const mediaHeader = `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n`;

      const metaBytes = enc.encode(metadataPart);
      const mediaBytes = enc.encode(mediaHeader);
      const closeBytes = enc.encode(closeDelimiter);

      const totalLen = metaBytes.length + mediaBytes.length + binaryJson.length + closeBytes.length;
      const combined = new Uint8Array(totalLen);

      let offset = 0;
      combined.set(metaBytes, offset);
      offset += metaBytes.length;
      combined.set(mediaBytes, offset);
      offset += mediaBytes.length;
      combined.set(binaryJson, offset);
      offset += binaryJson.length;
      combined.set(closeBytes, offset);

      let url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size,modifiedTime';
      let method = 'POST';

      if (fileId) {
        url = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart&fields=id,name,size,modifiedTime`;
        method = 'PATCH';
      }

      const uploadRes = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: combined,
      });

      if (!uploadRes.ok) {
        const errText = await uploadRes.text();
        throw new Error(`Google Drive sync error (${uploadRes.status}): ${errText}`);
      }

      const resJson = await uploadRes.json();
      this.status.fileId = resJson.id;
      this.status.lastSyncedAt = new Date().toISOString();
      this.status.syncState = 'synced';
      this.status.version += 1;
      this.notify();

      return { ...this.status };
    } catch (err: any) {
      console.error('saveJsonStateToDrive failed:', err);
      this.status.syncState = 'error';
      this.status.lastError = err.message || 'Google Drive sync failed';
      this.notify();
      throw err;
    }
  }

  /**
   * Retrieve JSON application state database from Google Drive
   */
  public async retrieveJsonStateFromDrive(): Promise<any> {
    const accessToken = await getGoogleAccessToken();
    if (!accessToken) {
      this.status.syncState = 'unauthenticated';
      this.status.lastError = 'Sign in with Google to retrieve database from Drive.';
      this.notify();
      throw new Error(this.status.lastError);
    }

    this.status.syncState = 'retrieving';
    this.notify();

    try {
      const folderId = await this.ensureAppFolder(accessToken);

      // Locate state file if fileId is unknown
      let fileId = this.status.fileId;
      if (!fileId) {
        const fileQuery = encodeURIComponent(
          `name = '${DRIVE_STATE_FILENAME}' and trashed = false and '${folderId}' in parents`
        );
        const searchRes = await fetch(
          `https://www.googleapis.com/drive/v3/files?q=${fileQuery}&fields=files(id,name,size,modifiedTime)`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );

        if (searchRes.ok) {
          const data = await searchRes.json();
          if (data.files && data.files.length > 0) {
            fileId = data.files[0].id;
            this.status.fileId = fileId;
          }
        }
      }

      if (!fileId) {
        throw new Error(`No saved database file found on Google Drive folder '${DRIVE_FOLDER_NAME}'.`);
      }

      const downloadRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!downloadRes.ok) {
        const err = await downloadRes.text();
        throw new Error(`Failed to download JSON database from Drive (${downloadRes.status}): ${err}`);
      }

      const jsonResult = await downloadRes.json();
      this.status.lastSyncedAt = new Date().toISOString();
      this.status.syncState = 'synced';
      this.notify();

      // Support envelope unwrapping or direct payload
      return jsonResult.payload || jsonResult;
    } catch (err: any) {
      console.error('retrieveJsonStateFromDrive failed:', err);
      this.status.syncState = 'error';
      this.status.lastError = err.message || 'Failed to download from Drive';
      this.notify();
      throw err;
    }
  }
}

export const googleDriveStateSyncService = new GoogleDriveStateSyncService();
