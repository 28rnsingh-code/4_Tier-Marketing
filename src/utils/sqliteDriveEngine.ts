/**
 * DistriSync FMCG & Pan Masala SQLite + Google Drive Database Management Engine
 * Powered by WebAssembly SQLite (sql.js) + localForage IndexedDB + Google Drive API v3
 */

import initSqlJs, { Database, QueryExecResult } from 'sql.js';
import localforage from 'localforage';
import { getGoogleAccessToken } from './googleAuthService';

const DB_STORAGE_KEY = 'DISTRISYNC_PANMASALA_SQLITE_BINARY';
const DRIVE_FILENAME = 'distrisync_panmasala_sfa.sqlite';
const DRIVE_FOLDER_NAME = 'DistriSync_FMCG_SFA';

export interface DriveSyncMetadata {
  fileId: string | null;
  folderId: string | null;
  lastSyncedAt: string | null;
  fileSizeBytes: number;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error' | 'offline_only';
  lastErrorMessage: string | null;
  userEmail: string | null;
  pendingUnsyncedChanges: number;
}

export interface SqlQueryResult {
  columns: string[];
  rows: any[][];
  executionTimeMs: number;
  rowCount: number;
}

class SQLiteDriveEngine {
  private db: Database | null = null;
  private SQL: any = null;
  private isInitialized = false;
  private unsyncedChangesCount = 0;
  private syncMetadata: DriveSyncMetadata = {
    fileId: null,
    folderId: null,
    lastSyncedAt: null,
    fileSizeBytes: 0,
    syncStatus: 'idle',
    lastErrorMessage: null,
    userEmail: null,
    pendingUnsyncedChanges: 0,
  };
  private listeners: Array<() => void> = [];

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public getMetadata(): DriveSyncMetadata {
    return {
      ...this.syncMetadata,
      pendingUnsyncedChanges: this.unsyncedChangesCount,
    };
  }

  /**
   * Helper to ensure valid WebAssembly binary with magic bytes (\0asm)
   */
  private isValidWasmBinary(buffer: ArrayBuffer | Uint8Array | null | undefined): boolean {
    if (!buffer || buffer.byteLength < 4) return false;
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    return bytes[0] === 0x00 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d;
  }

  /**
   * Robust multi-tier WebAssembly binary loader:
   * 1. IndexedDB cache (instant offline load)
   * 2. Local public file /sql-wasm.wasm
   * 3. jsDelivr CDN (matching sql.js 1.15.2)
   * 4. Cloudflare CDN (sql.js 1.12.0)
   */
  private async loadWasmBinary(): Promise<ArrayBuffer> {
    const WASM_STORAGE_KEY = 'DISTRISYNC_SQLITE_WASM_V2';

    // Tier 1: Check offline IndexedDB cache
    try {
      const cached = await localforage.getItem<ArrayBuffer>(WASM_STORAGE_KEY);
      if (cached && this.isValidWasmBinary(cached)) {
        return cached;
      }
    } catch (e) {
      console.warn('WASM cache read error, falling back to network:', e);
    }

    // Tier 2: Potential endpoints with magic-word verification
    const candidates = [
      `/sql-wasm.wasm?v=${Date.now()}`,
      'https://cdn.jsdelivr.net/npm/sql.js@1.15.2/dist/sql-wasm.wasm',
      'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.wasm',
    ];

    for (const url of candidates) {
      try {
        const resp = await fetch(url, { cache: 'no-store' });
        if (!resp.ok) continue;
        const arrayBuf = await resp.arrayBuffer();
        if (this.isValidWasmBinary(arrayBuf)) {
          // Store valid binary for offline use
          try {
            await localforage.setItem(WASM_STORAGE_KEY, arrayBuf);
          } catch (_) {}
          return arrayBuf;
        } else {
          console.warn(`Response from ${url} rejected (expected WebAssembly magic bytes, received HTML or non-wasm data)`);
        }
      } catch (fetchErr) {
        console.warn(`Could not fetch wasm from ${url}:`, fetchErr);
      }
    }

    throw new Error('Could not locate a valid sql-wasm.wasm binary from local or CDN sources.');
  }

  /**
   * Initialize SQL.js and load database from IndexedDB or create fresh Pan Masala FMCG schema
   */
  public async initialize(): Promise<Database> {
    if (this.db && this.isInitialized) {
      return this.db;
    }

    try {
      // 1. Fetch valid WASM binary with magic header validation
      const wasmBinary = await this.loadWasmBinary();

      // 2. Initialize sql.js WebAssembly directly with verified binary
      this.SQL = await initSqlJs({
        wasmBinary,
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.15.2/dist/${file}`,
      });

      // 3. Check localForage for existing saved binary
      const savedBinary = await localforage.getItem<Uint8Array>(DB_STORAGE_KEY);
      const savedMeta = await localforage.getItem<Partial<DriveSyncMetadata>>('DISTRISYNC_DRIVE_META');
      if (savedMeta) {
        this.syncMetadata = { ...this.syncMetadata, ...savedMeta };
      }

      if (savedBinary && savedBinary.length > 0) {
        this.db = new this.SQL.Database(savedBinary);
      } else {
        // Fresh database: build schema and seed FMCG & Pan Masala master data
        this.db = new this.SQL.Database();
        this.createSchema();
        this.seedInitialFMCGData();
        await this.persistToLocal();
      }

      this.isInitialized = true;
      this.notify();
      return this.db!;
    } catch (err: any) {
      console.error('Failed to initialize SQLite engine:', err);
      // Fallback: create in-memory database if wasm instance was partially constructed
      if (this.SQL && !this.db) {
        try {
          this.db = new this.SQL.Database();
          this.createSchema();
          this.seedInitialFMCGData();
          this.isInitialized = true;
        } catch (innerErr) {
          console.error('Fallback in-memory database creation error:', innerErr);
        }
      }
      throw err;
    }
  }

  /**
   * Save current SQLite binary into local IndexedDB
   */
  public async persistToLocal(): Promise<void> {
    if (!this.db) return;
    try {
      const binary = this.db.export();
      await localforage.setItem(DB_STORAGE_KEY, binary);
      this.syncMetadata.fileSizeBytes = binary.byteLength;
      await localforage.setItem('DISTRISYNC_DRIVE_META', this.syncMetadata);
    } catch (e) {
      console.error('Failed to persist SQLite to IndexedDB:', e);
    }
  }

  /**
   * Create FMCG & Pan Masala SFA Schema
   */
  private createSchema() {
    if (!this.db) return;

    this.db.run(`
      CREATE TABLE IF NOT EXISTS outlets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        beat TEXT NOT NULL,
        owner_name TEXT,
        phone TEXT,
        channel TEXT NOT NULL, -- 'Paan Khokha / Gumti', 'Kirana General Store', 'Wholesale Mandi', 'Modern Retail'
        category TEXT NOT NULL, -- 'A+', 'A', 'B', 'C'
        daily_footfall INTEGER DEFAULT 150,
        gps_lat REAL,
        gps_lng REAL,
        credit_limit INTEGER DEFAULT 15000,
        outstanding_balance INTEGER DEFAULT 0,
        address TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS beats (
        id TEXT PRIMARY KEY,
        beat_name TEXT NOT NULL,
        day_of_week TEXT NOT NULL,
        territory TEXT NOT NULL,
        target_outlets INTEGER DEFAULT 25,
        executive_name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS inventory_skus (
        id TEXT PRIMARY KEY,
        product_code TEXT NOT NULL UNIQUE,
        brand_name TEXT NOT NULL,
        flavor_variant TEXT NOT NULL,
        packaging_tier TEXT NOT NULL, -- 'Master Carton (24 Boxes)', 'Outer Tray / Box (30 Strips)', 'Hanging Strip (20 Pouches)', 'Zipper Pouch (50g)', 'Pet Jar (100 Pouches)'
        pouches_per_unit INTEGER NOT NULL,
        mrp REAL NOT NULL,
        distributor_rate REAL NOT NULL,
        retailer_rate REAL NOT NULL,
        stock_units INTEGER DEFAULT 100,
        stock_cartons INTEGER DEFAULT 20,
        is_active INTEGER DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS schemes (
        id TEXT PRIMARY KEY,
        scheme_code TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        trigger_sku_code TEXT NOT NULL,
        min_order_strips INTEGER NOT NULL,
        free_sku_name TEXT NOT NULL,
        free_quantity INTEGER NOT NULL,
        cash_discount_pct REAL DEFAULT 0,
        valid_until TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        order_no TEXT NOT NULL UNIQUE,
        outlet_id TEXT NOT NULL,
        outlet_name TEXT NOT NULL,
        beat_name TEXT NOT NULL,
        executive_name TEXT NOT NULL,
        subtotal REAL NOT NULL,
        scheme_discount REAL DEFAULT 0,
        net_amount REAL NOT NULL,
        payment_mode TEXT NOT NULL, -- 'Cash On Delivery', 'UPI / QR Scan', '7-Day Credit'
        order_date TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending_drive_sync',
        FOREIGN KEY (outlet_id) REFERENCES outlets(id)
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        sku_id TEXT NOT NULL,
        sku_name TEXT NOT NULL,
        packaging TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        total_price REAL NOT NULL,
        free_scheme_units INTEGER DEFAULT 0,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      );

      CREATE TABLE IF NOT EXISTS merchandising_audits (
        id TEXT PRIMARY KEY,
        outlet_id TEXT NOT NULL,
        outlet_name TEXT NOT NULL,
        dangler_displayed INTEGER DEFAULT 1,
        jar_counter_facing INTEGER DEFAULT 1,
        competitor_brand_leader TEXT,
        competitor_market_share_pct REAL DEFAULT 35.0,
        display_photo_status TEXT DEFAULT 'Verified GPS Geo-tagged',
        notes TEXT,
        audit_date TEXT NOT NULL,
        FOREIGN KEY (outlet_id) REFERENCES outlets(id)
      );

      CREATE TABLE IF NOT EXISTS sync_journal (
        id TEXT PRIMARY KEY,
        action TEXT NOT NULL,
        records_affected INTEGER NOT NULL,
        source TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        drive_file_id TEXT,
        notes TEXT
      );
    `);
  }

  /**
   * Seed authentic Pan Masala & FMCG test dataset
   */
  private seedInitialFMCGData() {
    if (!this.db) return;

    // Beats
    const beats = [
      ['beat-1', 'Varanasi Chowk & Godowlia Beat', 'Monday', 'East UP Zone', 32, 'Rahul Singh (Lead SFA)'],
      ['beat-2', 'Kanpur Nayaganj & Birhana Road Mandi', 'Tuesday', 'Central UP Zone', 45, 'Vikram Verma'],
      ['beat-3', 'Lucknow Hazratganj & Aminabad Paan Corridor', 'Wednesday', 'Awadh Zone', 38, 'Amitabh Srivastav'],
      ['beat-4', 'Patna Station & Boring Road Beat', 'Thursday', 'Bihar Zone', 28, 'Deepak Kumar'],
      ['beat-5', 'Delhi Chandni Chowk & Sadar Bazar Hub', 'Friday', 'NCR North Zone', 50, 'Sanjay Gupta'],
      ['beat-6', 'Ahmedabad Manek Chowk & Relief Road', 'Saturday', 'Gujarat Zone', 35, 'Pranav Patel'],
    ];

    beats.forEach((b) => {
      this.db!.run(
        `INSERT OR IGNORE INTO beats (id, beat_name, day_of_week, territory, target_outlets, executive_name) VALUES (?, ?, ?, ?, ?, ?)`,
        b
      );
    });

    // Outlets (Khokhas, Kiranas, Mandis)
    const outlets = [
      [
        'out-101',
        'Shri Kashi Vishwanath Paan Bhandar (Oldest Gumti)',
        'Varanasi Chowk & Godowlia Beat',
        'Pandit Munna Tiwari',
        '+91 98390 12044',
        'Paan Khokha / Gumti',
        'A+',
        450,
        25.3109,
        83.0107,
        25000,
        3200,
        'Dashashwamedh Ghat Cross, Varanasi',
        '2026-01-15'
      ],
      [
        'out-102',
        'Keshav Paan Palace & Colddrinks Kiosk',
        'Varanasi Chowk & Godowlia Beat',
        'Keshav Lal Chaurasia',
        '+91 94152 88319',
        'Paan Khokha / Gumti',
        'A',
        320,
        25.3134,
        83.0089,
        18000,
        0,
        'Godowlia Chauraha, Near Church, Varanasi',
        '2026-01-18'
      ],
      [
        'out-103',
        'Gupta Ji Kirana & Wholesale Corner',
        'Kanpur Nayaganj & Birhana Road Mandi',
        'Radhey Shyam Gupta',
        '+91 98380 44551',
        'Wholesale Mandi',
        'A+',
        600,
        26.467,
        80.354,
        85000,
        12500,
        '14/82 Nayaganj Mandi Market, Kanpur',
        '2026-02-01'
      ],
      [
        'out-104',
        'Chaurasia Paan Corner (High Footfall Bus Stand)',
        'Lucknow Hazratganj & Aminabad Paan Corridor',
        'Dinesh Chaurasia',
        '+91 97920 11928',
        'Paan Khokha / Gumti',
        'A',
        520,
        26.8467,
        80.9462,
        20000,
        1800,
        'Opposite Halwasiya Market, Hazratganj, Lucknow',
        '2026-02-10'
      ],
      [
        'out-105',
        'Jai Bajrang Daily Needs & Confectionery',
        'Delhi Chandni Chowk & Sadar Bazar Hub',
        'Mahesh Chand Goel',
        '+91 98111 65432',
        'Kirana General Store',
        'B',
        280,
        28.6505,
        77.2303,
        30000,
        4500,
        'Shop 44, Katra Neel, Chandni Chowk, Delhi',
        '2026-02-14'
      ],
      [
        'out-106',
        'Royal Mouth Freshener & Tobacco Kiosk',
        'Ahmedabad Manek Chowk & Relief Road',
        'Jigneshbhai Dave',
        '+91 98250 99881',
        'Paan Khokha / Gumti',
        'A',
        380,
        23.0245,
        72.5898,
        22000,
        0,
        'Corner 3, Manek Chowk Night Market, Ahmedabad',
        '2026-02-20'
      ]
    ];

    outlets.forEach((o) => {
      this.db!.run(
        `INSERT OR IGNORE INTO outlets (id, name, beat, owner_name, phone, channel, category, daily_footfall, gps_lat, gps_lng, credit_limit, outstanding_balance, address, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        o
      );
    });

    // SKUs (Pan Masala, Elaichi, Mouth Fresheners, Shachet Strips, Pet Jars)
    const skus = [
      [
        'sku-pm-01',
        'PM-ROYAL-STRIP-5',
        'Royal Raj Pan Masala (Silver Blend)',
        'Kesar Elaichi Fragrance',
        'Hanging Strip (20 Pouches @ ₹5)',
        20,
        100.0,
        78.0,
        84.0,
        150,
        25,
        1
      ],
      [
        'sku-pm-02',
        'PM-ROYAL-STRIP-10',
        'Royal Raj Pan Masala (Gold Saffron)',
        'Pure Shahi Zafrani',
        'Hanging Strip (20 Pouches @ ₹10)',
        20,
        200.0,
        156.0,
        168.0,
        220,
        35,
        1
      ],
      [
        'sku-pm-03',
        'PM-ROYAL-BOX-24',
        'Royal Raj Pan Masala (Gold Saffron)',
        'Pure Shahi Zafrani',
        'Outer Tray / Box (30 Strips)',
        600,
        6000.0,
        4620.0,
        4950.0,
        80,
        12,
        1
      ],
      [
        'sku-pm-04',
        'PM-ROYAL-CARTON-MASTER',
        'Royal Raj Pan Masala Master Shipper',
        'Pure Shahi Zafrani (24 Boxes)',
        'Master Carton (24 Boxes)',
        14400,
        144000.0,
        109800.0,
        117600.0,
        45,
        45,
        1
      ],
      [
        'sku-el-05',
        'EL-SHAHI-JAR-100',
        'Shahi Silver Coated Elaichi Pearls',
        'Natural Green Cardamom',
        'Pet Jar (100 Pouches @ ₹5)',
        100,
        500.0,
        380.0,
        415.0,
        110,
        18,
        1
      ],
      [
        'sku-ch-06',
        'CH-MEETHA-STRIP-20',
        'Kesar Kasturi Meethi Chutney',
        'Sweet Betel Quid Paste',
        'Hanging Strip (20 Sachets @ ₹3)',
        20,
        60.0,
        44.0,
        49.0,
        95,
        15,
        1
      ],
      [
        'sku-zp-07',
        'PM-ZIPPER-50G-TIN',
        'Royal Raj Zafrani Zipper Pouch (50g Pack)',
        'Vacuum Sealed Moisture Barrier',
        'Zipper Pouch (50g @ ₹85)',
        1,
        85.0,
        64.0,
        69.5,
        340,
        28,
        1
      ]
    ];

    skus.forEach((s) => {
      this.db!.run(
        `INSERT OR IGNORE INTO inventory_skus (id, product_code, brand_name, flavor_variant, packaging_tier, pouches_per_unit, mrp, distributor_rate, retailer_rate, stock_units, stock_cartons, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        s
      );
    });

    // Promotional Volume Slab Schemes
    const schemes = [
      [
        'sch-01',
        'SCH-STRIP-10PLUS1',
        'Khokha Special 10+1 Free Hanging Strip Slab',
        'Order 10 Strips of ₹10 Gold Saffron, get 1 Strip of Silver Elaichi Pearls FREE instantly',
        'PM-ROYAL-STRIP-10',
        10,
        'Shahi Silver Coated Elaichi (1 Strip)',
        1,
        0,
        '2026-12-31'
      ],
      [
        'sch-02',
        'SCH-CARTON-JAR-FREE',
        'Wholesaler Master Carton Bonanza',
        'Order 5 Master Cartons, get 2 Shahi Elaichi Pet Jars (100u) FREE + 2.5% Cash UPI discount',
        'PM-ROYAL-CARTON-MASTER',
        5,
        'Shahi Silver Elaichi Pet Jar 100u',
        2,
        2.5,
        '2026-12-31'
      ],
      [
        'sch-03',
        'SCH-MORNING-CASHBACK',
        'Early Morning Beat Dispatch Spot UPI Discount',
        'Book order before 11:00 AM with immediate QR UPI scan payment and receive flat 3.0% ledger cash rebate',
        'PM-ROYAL-STRIP-5',
        5,
        'Spot UPI Rebate Coupon',
        0,
        3.0,
        '2026-12-31'
      ]
    ];

    schemes.forEach((sc) => {
      this.db!.run(
        `INSERT OR IGNORE INTO schemes (id, scheme_code, title, description, trigger_sku_code, min_order_strips, free_sku_name, free_quantity, cash_discount_pct, valid_until)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        sc
      );
    });

    // Sample Orders
    const orders = [
      [
        'ord-5001',
        'ORD-2026-0312',
        'out-101',
        'Shri Kashi Vishwanath Paan Bhandar (Oldest Gumti)',
        'Varanasi Chowk & Godowlia Beat',
        'Rahul Singh (Lead SFA)',
        4200.0,
        210.0,
        3990.0,
        'UPI / QR Scan',
        '2026-10-30 09:45:00',
        'synced'
      ],
      [
        'ord-5002',
        'ORD-2026-0313',
        'out-103',
        'Gupta Ji Kirana & Wholesale Corner',
        'Kanpur Nayaganj & Birhana Road Mandi',
        'Vikram Verma',
        235200.0,
        5880.0,
        229320.0,
        '7-Day Credit',
        '2026-10-31 08:30:00',
        'pending_drive_sync'
      ],
      [
        'ord-5003',
        'ORD-2026-0314',
        'out-104',
        'Chaurasia Paan Corner (High Footfall Bus Stand)',
        'Lucknow Hazratganj & Aminabad Paan Corridor',
        'Amitabh Srivastav',
        3360.0,
        168.0,
        3192.0,
        'Cash On Delivery',
        '2026-10-31 07:15:00',
        'pending_drive_sync'
      ]
    ];

    orders.forEach((ord) => {
      this.db!.run(
        `INSERT OR IGNORE INTO orders (id, order_no, outlet_id, outlet_name, beat_name, executive_name, subtotal, scheme_discount, net_amount, payment_mode, order_date, sync_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ord
      );
    });

    // Order Items
    const items = [
      ['item-1', 'ord-5001', 'sku-pm-02', 'Royal Raj Pan Masala (Gold Saffron)', 'Hanging Strip (20 Pouches @ ₹10)', 25, 168.0, 4200.0, 2],
      ['item-2', 'ord-5002', 'sku-pm-04', 'Royal Raj Pan Masala Master Shipper', 'Master Carton (24 Boxes)', 2, 117600.0, 235200.0, 4],
      ['item-3', 'ord-5003', 'sku-pm-02', 'Royal Raj Pan Masala (Gold Saffron)', 'Hanging Strip (20 Pouches @ ₹10)', 20, 168.0, 3360.0, 2]
    ];

    items.forEach((it) => {
      this.db!.run(
        `INSERT OR IGNORE INTO order_items (id, order_id, sku_id, sku_name, packaging, quantity, unit_price, total_price, free_scheme_units)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        it
      );
    });

    // Merchandising Audits
    const audits = [
      [
        'audit-1',
        'out-101',
        'Shri Kashi Vishwanath Paan Bhandar (Oldest Gumti)',
        1,
        1,
        'Vimal (32%)',
        35.0,
        'Verified GPS Geo-tagged (25.3109 N, 83.0107 E)',
        'Royal Raj hanging dangler front & center above glass counter; 2 pet jars displayed.',
        '2026-10-30 10:00:00'
      ],
      [
        'audit-2',
        'out-104',
        'Chaurasia Paan Corner (High Footfall Bus Stand)',
        1,
        0,
        'Kamla Pasand (40%)',
        42.0,
        'Verified GPS Geo-tagged (26.8467 N, 80.9462 E)',
        'Competitor aggressive visibility; requested distributor to provide LED backlight board.',
        '2026-10-31 07:30:00'
      ]
    ];

    audits.forEach((au) => {
      this.db!.run(
        `INSERT OR IGNORE INTO merchandising_audits (id, outlet_id, outlet_name, dangler_displayed, jar_counter_facing, competitor_brand_leader, competitor_market_share_pct, display_photo_status, notes, audit_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        au
      );
    });

    // Initial Sync Journal
    this.db!.run(
      `INSERT OR IGNORE INTO sync_journal (id, action, records_affected, source, timestamp, drive_file_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        'jnl-init',
        'SYSTEM_BOOTSTRAP',
        25,
        'Local SQLite WASM Engine',
        new Date().toISOString(),
        null,
        'Initial Pan Masala & FMCG SFA database successfully created in WebAssembly SQLite'
      ]
    );

    this.unsyncedChangesCount = 2; // ord-5002, ord-5003 are pending sync
  }

  /**
   * Execute an arbitrary SQL query and return structured results
   */
  public executeQuery(sql: string, params: any[] = []): SqlQueryResult {
    if (!this.db) {
      throw new Error('Database not initialized yet');
    }

    const startTime = performance.now();
    try {
      const execResults: QueryExecResult[] = this.db.exec(sql, params);
      const executionTimeMs = +(performance.now() - startTime).toFixed(2);

      if (execResults.length === 0) {
        return {
          columns: [],
          rows: [],
          executionTimeMs,
          rowCount: 0
        };
      }

      const first = execResults[0];
      return {
        columns: first.columns,
        rows: first.values,
        executionTimeMs,
        rowCount: first.values.length
      };
    } catch (err: any) {
      console.error('SQL Execution Error:', err);
      throw err;
    }
  }

  /**
   * Run a modifying SQL statement (INSERT, UPDATE, DELETE) and persist to local IndexedDB
   */
  public async runStatement(sql: string, params: any[] = []): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    this.db.run(sql, params);
    this.unsyncedChangesCount += 1;
    await this.persistToLocal();
    this.notify();
  }

  /**
   * Create a new FMCG/Pan Masala SFA order
   */
  public async bookOrder(orderData: {
    outletId: string;
    outletName: string;
    beatName: string;
    executiveName: string;
    items: Array<{
      skuId: string;
      skuName: string;
      packaging: string;
      quantity: number;
      unitPrice: number;
      freeUnits?: number;
    }>;
    schemeDiscount: number;
    paymentMode: string;
  }): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');

    const orderId = `ord-${Date.now()}`;
    const orderNo = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const subtotal = orderData.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const netAmount = Math.max(0, subtotal - orderData.schemeDiscount);
    const orderDate = new Date().toISOString().replace('T', ' ').substring(0, 19);

    // Insert Order
    this.db.run(
      `INSERT INTO orders (id, order_no, outlet_id, outlet_name, beat_name, executive_name, subtotal, scheme_discount, net_amount, payment_mode, order_date, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_drive_sync')`,
      [
        orderId,
        orderNo,
        orderData.outletId,
        orderData.outletName,
        orderData.beatName,
        orderData.executiveName,
        subtotal,
        orderData.schemeDiscount,
        netAmount,
        orderData.paymentMode,
        orderDate
      ]
    );

    // Insert Order Items
    orderData.items.forEach((item, index) => {
      const itemId = `item-${Date.now()}-${index}`;
      const totalPrice = item.quantity * item.unitPrice;
      this.db!.run(
        `INSERT INTO order_items (id, order_id, sku_id, sku_name, packaging, quantity, unit_price, total_price, free_scheme_units)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          itemId,
          orderId,
          item.skuId,
          item.skuName,
          item.packaging,
          item.quantity,
          item.unitPrice,
          totalPrice,
          item.freeUnits || 0
        ]
      );
    });

    // Journal Entry
    this.db.run(
      `INSERT INTO sync_journal (id, action, records_affected, source, timestamp, notes)
       VALUES (?, 'BOOK_ORDER', ?, 'SFA_BOOKING_PORTAL', ?, ?)`,
      [
        `jnl-${Date.now()}`,
        1 + orderData.items.length,
        new Date().toISOString(),
        `Order ${orderNo} booked for ${orderData.outletName} (₹${netAmount})`
      ]
    );

    this.unsyncedChangesCount += 1;
    await this.persistToLocal();
    this.notify();
    return orderId;
  }

  /**
   * Save a Merchandising & Competitor Audit record
   */
  public async submitAudit(auditData: {
    outletId: string;
    outletName: string;
    danglerDisplayed: boolean;
    jarCounterFacing: boolean;
    competitorBrandLeader: string;
    competitorMarketSharePct: number;
    notes: string;
  }): Promise<void> {
    if (!this.db) throw new Error('Database not ready');

    const auditId = `audit-${Date.now()}`;
    const auditDate = new Date().toISOString().replace('T', ' ').substring(0, 19);

    this.db.run(
      `INSERT INTO merchandising_audits (id, outlet_id, outlet_name, dangler_displayed, jar_counter_facing, competitor_brand_leader, competitor_market_share_pct, display_photo_status, notes, audit_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'GPS Verified Store Visit', ?, ?)`,
      [
        auditId,
        auditData.outletId,
        auditData.outletName,
        auditData.danglerDisplayed ? 1 : 0,
        auditData.jarCounterFacing ? 1 : 0,
        auditData.competitorBrandLeader,
        auditData.competitorMarketSharePct,
        auditData.notes,
        auditDate
      ]
    );

    this.unsyncedChangesCount += 1;
    await this.persistToLocal();
    this.notify();
  }

  /**
   * Google Drive API v3: Synchronize SQLite Database to user's Google Drive
   */
  public async syncToGoogleDrive(userEmail?: string): Promise<DriveSyncMetadata> {
    const accessToken = await getGoogleAccessToken();
    if (!accessToken) {
      this.syncMetadata.syncStatus = 'offline_only';
      this.syncMetadata.lastErrorMessage =
        'Not signed in with Google Drive permissions. Sign in to sync database with your personal Drive.';
      this.notify();
      throw new Error(this.syncMetadata.lastErrorMessage);
    }

    this.syncMetadata.syncStatus = 'syncing';
    this.syncMetadata.lastErrorMessage = null;
    if (userEmail) this.syncMetadata.userEmail = userEmail;
    this.notify();

    try {
      if (!this.db) await this.initialize();
      const binaryData = this.db!.export();
      this.syncMetadata.fileSizeBytes = binaryData.byteLength;

      // 1. Locate or create folder 'DistriSync_FMCG_SFA'
      let folderId = this.syncMetadata.folderId;
      if (!folderId) {
        const folderQuery = encodeURIComponent(
          `name = '${DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
        );
        const folderSearchRes = await fetch(
          `https://www.googleapis.com/drive/v3/files?q=${folderQuery}&fields=files(id,name)`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );

        if (folderSearchRes.ok) {
          const folderData = await folderSearchRes.json();
          if (folderData.files && folderData.files.length > 0) {
            folderId = folderData.files[0].id;
          }
        }

        // If folder not found, create it
        if (!folderId) {
          const createFolderRes = await fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: DRIVE_FOLDER_NAME,
              mimeType: 'application/vnd.google-apps.folder',
            }),
          });
          if (createFolderRes.ok) {
            const newFolder = await createFolderRes.json();
            folderId = newFolder.id;
          }
        }
        this.syncMetadata.folderId = folderId;
      }

      // 2. Search for existing database file in folder
      let fileId = this.syncMetadata.fileId;
      if (!fileId) {
        const fileQuery = encodeURIComponent(
          `name = '${DRIVE_FILENAME}' and trashed = false ${folderId ? `and '${folderId}' in parents` : ''}`
        );
        const fileSearchRes = await fetch(
          `https://www.googleapis.com/drive/v3/files?q=${fileQuery}&fields=files(id,name,size,modifiedTime)`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );

        if (fileSearchRes.ok) {
          const fileData = await fileSearchRes.json();
          if (fileData.files && fileData.files.length > 0) {
            fileId = fileData.files[0].id;
            this.syncMetadata.fileId = fileId;
          }
        }
      }

      // 3. Upload or update using Drive multipart upload
      const metadata = {
        name: DRIVE_FILENAME,
        description: 'DistriSync FMCG & Pan Masala SFA SQLite Database Backup',
        mimeType: 'application/x-sqlite3',
        ...(folderId && !fileId ? { parents: [folderId] } : {}),
      };

      const boundary = '-------DistriSyncMultipartBoundary' + Math.random().toString(36).substring(2);
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const metadataPart = `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
        metadata
      )}`;
      const mediaHeader = `${delimiter}Content-Type: application/x-sqlite3\r\nContent-Transfer-Encoding: binary\r\n\r\n`;

      const enc = new TextEncoder();
      const metaArray = enc.encode(metadataPart);
      const mediaHeaderArray = enc.encode(mediaHeader);
      const closeArray = enc.encode(closeDelimiter);

      const totalLength = metaArray.length + mediaHeaderArray.length + binaryData.length + closeArray.length;
      const combinedBuffer = new Uint8Array(totalLength);

      let offset = 0;
      combinedBuffer.set(metaArray, offset);
      offset += metaArray.length;
      combinedBuffer.set(mediaHeaderArray, offset);
      offset += mediaHeaderArray.length;
      combinedBuffer.set(binaryData, offset);
      offset += binaryData.length;
      combinedBuffer.set(closeArray, offset);

      let uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size,modifiedTime';
      let httpMethod = 'POST';

      if (fileId) {
        uploadUrl = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart&fields=id,name,size,modifiedTime`;
        httpMethod = 'PATCH';
      }

      const uploadRes = await fetch(uploadUrl, {
        method: httpMethod,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: combinedBuffer,
      });

      if (!uploadRes.ok) {
        const errText = await uploadRes.text();
        throw new Error(`Google Drive upload failed (${uploadRes.status}): ${errText}`);
      }

      const uploadResult = await uploadRes.json();
      this.syncMetadata.fileId = uploadResult.id;
      this.syncMetadata.lastSyncedAt = new Date().toISOString();
      this.syncMetadata.syncStatus = 'synced';
      this.unsyncedChangesCount = 0;

      // Mark all pending orders in SQLite as 'synced'
      this.db!.run(`UPDATE orders SET sync_status = 'synced' WHERE sync_status = 'pending_drive_sync'`);
      this.db!.run(
        `INSERT INTO sync_journal (id, action, records_affected, source, timestamp, drive_file_id, notes)
         VALUES (?, 'DRIVE_CLOUD_SYNC', ?, 'Google Drive v3 API', ?, ?, ?)`,
        [
          `jnl-sync-${Date.now()}`,
          1,
          this.syncMetadata.lastSyncedAt,
          uploadResult.id,
          `Successfully synced ${binaryData.byteLength} bytes to Google Drive file ${uploadResult.id}`
        ]
      );

      await this.persistToLocal();
      this.notify();
      return this.syncMetadata;
    } catch (err: any) {
      console.error('Google Drive Sync error:', err);
      this.syncMetadata.syncStatus = 'error';
      this.syncMetadata.lastErrorMessage = err.message || 'Unknown error during Google Drive sync';
      this.notify();
      throw err;
    }
  }

  /**
   * Pull latest database file from Google Drive and restore local state
   */
  public async pullFromGoogleDrive(): Promise<void> {
    const accessToken = await getGoogleAccessToken();
    if (!accessToken) {
      throw new Error('Please sign in to Google Drive first');
    }

    if (!this.syncMetadata.fileId) {
      throw new Error('No existing database found on Google Drive to restore from.');
    }

    this.syncMetadata.syncStatus = 'syncing';
    this.notify();

    try {
      const downloadRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${this.syncMetadata.fileId}?alt=media`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!downloadRes.ok) {
        throw new Error(`Failed to download from Drive (${downloadRes.status})`);
      }

      const arrayBuffer = await downloadRes.arrayBuffer();
      const binary = new Uint8Array(arrayBuffer);

      if (this.SQL) {
        this.db = new this.SQL.Database(binary);
        await this.persistToLocal();
        this.syncMetadata.syncStatus = 'synced';
        this.syncMetadata.lastSyncedAt = new Date().toISOString();
        this.unsyncedChangesCount = 0;
        this.notify();
      }
    } catch (err: any) {
      this.syncMetadata.syncStatus = 'error';
      this.syncMetadata.lastErrorMessage = err.message || 'Download from Drive failed';
      this.notify();
      throw err;
    }
  }

  /**
   * Download the raw SQLite database file (.sqlite) directly in browser
   */
  public downloadSQLiteFile(filename = 'distrisync_panmasala_fmcg.sqlite') {
    if (!this.db) return;
    const binary = this.db.export();
    const blob = new Blob([binary], { type: 'application/x-sqlite3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Import SQLite database from uploaded .sqlite binary file
   */
  public async importSQLiteFile(file: File): Promise<void> {
    const buffer = await file.arrayBuffer();
    const binary = new Uint8Array(buffer);
    if (!this.SQL) {
      await this.initialize();
    }
    this.db = new this.SQL.Database(binary);
    this.unsyncedChangesCount += 1;
    await this.persistToLocal();
    this.notify();
  }

  /**
   * Generate portable Standalone Detachable Single-File App (HTML + JS + Embedded Data)
   */
  public generateDetachableStandaloneApp(): string {
    if (!this.db) return '';

    // Extract current tables into JSON
    const outletsResult = this.executeQuery('SELECT * FROM outlets ORDER BY name ASC');
    const skusResult = this.executeQuery('SELECT * FROM inventory_skus ORDER BY brand_name ASC');
    const schemesResult = this.executeQuery('SELECT * FROM schemes ORDER BY min_order_strips ASC');
    const ordersResult = this.executeQuery('SELECT * FROM orders ORDER BY order_date DESC LIMIT 50');
    const auditsResult = this.executeQuery('SELECT * FROM merchandising_audits ORDER BY audit_date DESC LIMIT 50');

    const appData = {
      outlets: outletsResult.rows.map((row) => {
        const obj: any = {};
        outletsResult.columns.forEach((col, i) => (obj[col] = row[i]));
        return obj;
      }),
      skus: skusResult.rows.map((row) => {
        const obj: any = {};
        skusResult.columns.forEach((col, i) => (obj[col] = row[i]));
        return obj;
      }),
      schemes: schemesResult.rows.map((row) => {
        const obj: any = {};
        schemesResult.columns.forEach((col, i) => (obj[col] = row[i]));
        return obj;
      }),
      orders: ordersResult.rows.map((row) => {
        const obj: any = {};
        ordersResult.columns.forEach((col, i) => (obj[col] = row[i]));
        return obj;
      }),
      audits: auditsResult.rows.map((row) => {
        const obj: any = {};
        auditsResult.columns.forEach((col, i) => (obj[col] = row[i]));
        return obj;
      }),
      exportedAt: new Date().toISOString(),
      version: '1.0.0-PORTABLE-OFFLINE'
    };

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DistriSync FMCG & Pan Masala SFA - Detachable Standalone Portable Edition</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .badge-paan { background-color: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  </style>
</head>
<body class="bg-slate-100 text-slate-900 min-h-screen">
  <div class="max-w-6xl mx-auto p-4 sm:p-6">
    <header class="bg-gradient-to-r from-amber-600 via-amber-700 to-red-700 text-white p-6 rounded-2xl shadow-lg mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <div class="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider mb-2">
          ⚡ Detachable Standalone App (Zero-Server Portable)
        </div>
        <h1 class="text-2xl sm:text-3xl font-black">DistriSync Pan Masala & FMCG SFA</h1>
        <p class="text-amber-100 text-sm mt-1">Field Force Automation • Beat Routing • Khokha & Kirana Order Booking</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button onclick="downloadJsonData()" class="px-4 py-2 bg-white text-amber-900 font-bold rounded-xl shadow hover:bg-amber-50 text-xs">
          ⬇ Export Local JSON
        </button>
        <button onclick="window.print()" class="px-4 py-2 bg-amber-900 text-white font-bold rounded-xl shadow hover:bg-amber-950 text-xs">
          🖨 Print DSR Sheet
        </button>
      </div>
    </header>

    <!-- Stat Bar -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
      <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div class="text-xs text-slate-500 font-bold">TOTAL OUTLETS</div>
        <div class="text-2xl font-black text-amber-600" id="statOutlets">0</div>
        <div class="text-[11px] text-slate-400">Paan Khokha & Kiranas</div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div class="text-xs text-slate-500 font-bold">ACTIVE SKUS</div>
        <div class="text-2xl font-black text-blue-600" id="statSkus">0</div>
        <div class="text-[11px] text-slate-400">Carton, Tray, Strips</div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div class="text-xs text-slate-500 font-bold">SLAB SCHEMES</div>
        <div class="text-2xl font-black text-emerald-600" id="statSchemes">0</div>
        <div class="text-[11px] text-slate-400">10+1 & Carton Freebies</div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div class="text-xs text-slate-500 font-bold">DSR BOOKINGS</div>
        <div class="text-2xl font-black text-purple-600" id="statOrders">0</div>
        <div class="text-[11px] text-slate-400">Total Booked Orders</div>
      </div>
    </div>

    <!-- Main Navigation Tabs -->
    <div class="flex border-b border-slate-200 mb-6 bg-white rounded-t-xl p-2 gap-2 overflow-x-auto shadow-sm">
      <button onclick="showTab('booking')" id="tabBtn-booking" class="tab-btn px-4 py-2 font-bold text-sm rounded-lg bg-amber-600 text-white">
        📝 Spot Order Booking
      </button>
      <button onclick="showTab('outlets')" id="tabBtn-outlets" class="tab-btn px-4 py-2 font-bold text-sm rounded-lg text-slate-600 hover:bg-slate-100">
        🏪 Outlet Master (${appData.outlets.length})
      </button>
      <button onclick="showTab('skus')" id="tabBtn-skus" class="tab-btn px-4 py-2 font-bold text-sm rounded-lg text-slate-600 hover:bg-slate-100">
        📦 Pan Masala SKUs (${appData.skus.length})
      </button>
      <button onclick="showTab('orders')" id="tabBtn-orders" class="tab-btn px-4 py-2 font-bold text-sm rounded-lg text-slate-600 hover:bg-slate-100">
        📋 Order Book (${appData.orders.length})
      </button>
    </div>

    <!-- Tab 1: Order Booking Form -->
    <div id="tab-booking" class="tab-pane block">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 class="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span>⚡ Khokha / Kirana Quick Order Punch</span>
          </h2>
          <form id="orderForm" onsubmit="handlePlaceOrder(event)" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Select Outlet (Paan Khokha / Kirana / Mandi)</label>
              <select id="selectOutlet" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold" required>
                <!-- Populated via JS -->
              </select>
            </div>

            <div class="border-t border-slate-100 pt-3">
              <label class="block text-xs font-bold text-slate-700 mb-2">Order Items & Quantities</label>
              <div id="itemsContainer" class="space-y-3">
                <!-- Dynamically populated rows -->
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Promotional Slab Scheme</label>
                <select id="selectScheme" onchange="recalculateTotal()" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium">
                  <option value="0">No Special Scheme</option>
                  <!-- Populated via JS -->
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                <select id="paymentMode" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium">
                  <option value="UPI / QR Scan">UPI / QR Scan (Direct to Bank)</option>
                  <option value="Cash On Delivery">Cash On Spot Delivery</option>
                  <option value="7-Day Credit">7-Day Credit Ledger</option>
                </select>
              </div>
            </div>

            <div class="p-4 bg-amber-50 rounded-xl border border-amber-200 flex justify-between items-center">
              <div>
                <span class="text-xs text-amber-800 font-bold block">TOTAL ESTIMATED BILL</span>
                <span class="text-xs text-amber-600" id="schemeSummary">Schemes applied automatically</span>
              </div>
              <div class="text-2xl font-black text-amber-700" id="displayTotal">₹0.00</div>
            </div>

            <button type="submit" class="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-md transition text-sm">
              Confirm & Book Order to Standalone SQLite
            </button>
          </form>
        </div>

        <!-- Right Side Scheme Highlights -->
        <div class="space-y-4">
          <div class="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-2xl border border-amber-200 shadow-sm">
            <h3 class="text-sm font-black text-amber-900 mb-2">🎁 Active Trade Schemes</h3>
            <div id="schemeList" class="space-y-2 text-xs">
              <!-- Populated via JS -->
            </div>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 class="text-sm font-bold text-slate-800 mb-2">💡 Portable Edition Notice</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              This detachable portal contains your full offline FMCG database. Any orders booked here are stored in your device's browser local memory and can be exported as a JSON or synchronized when you reconnect.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Outlets List -->
    <div id="tab-outlets" class="tab-pane hidden">
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 class="font-bold text-slate-800 text-sm">Retailers & Paan Outlets Beat Master</h2>
          <span class="text-xs text-slate-500 font-semibold">${appData.outlets.length} Outlets</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider">
              <tr>
                <th class="p-3">Store Name</th>
                <th class="p-3">Channel</th>
                <th class="p-3">Beat</th>
                <th class="p-3">Owner & Contact</th>
                <th class="p-3">Footfall / Day</th>
                <th class="p-3">Credit Limit</th>
              </tr>
            </thead>
            <tbody id="outletsTbody" class="divide-y divide-slate-100 font-medium text-slate-700">
              <!-- Populated via JS -->
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Tab 3: SKUs List -->
    <div id="tab-skus" class="tab-pane hidden">
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 class="font-bold text-slate-800 text-sm">FMCG & Pan Masala Packaging Hierarchy</h2>
          <span class="text-xs text-slate-500 font-semibold">${appData.skus.length} SKUs</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider">
              <tr>
                <th class="p-3">Brand & Variant</th>
                <th class="p-3">Packaging Tier</th>
                <th class="p-3">Pouches / Pack</th>
                <th class="p-3">MRP</th>
                <th class="p-3">Distributor Rate</th>
                <th class="p-3">Retailer Rate</th>
                <th class="p-3">Margin</th>
              </tr>
            </thead>
            <tbody id="skusTbody" class="divide-y divide-slate-100 font-medium text-slate-700">
              <!-- Populated via JS -->
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Tab 4: Orders Book -->
    <div id="tab-orders" class="tab-pane hidden">
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 class="font-bold text-slate-800 text-sm">Recorded Sales & Orders</h2>
          <span class="text-xs text-slate-500 font-semibold" id="ordersCount">${appData.orders.length} Records</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider">
              <tr>
                <th class="p-3">Order No</th>
                <th class="p-3">Outlet</th>
                <th class="p-3">Beat</th>
                <th class="p-3">Amount</th>
                <th class="p-3">Payment</th>
                <th class="p-3">Date</th>
                <th class="p-3">Status</th>
              </tr>
            </thead>
            <tbody id="ordersTbody" class="divide-y divide-slate-100 font-medium text-slate-700">
              <!-- Populated via JS -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <script>
    const INITIAL_DATA = ${JSON.stringify(appData)};
    let currentData = JSON.parse(localStorage.getItem('DISTRISYNC_OFFLINE_APP_DATA') || JSON.stringify(INITIAL_DATA));

    function saveData() {
      localStorage.setItem('DISTRISYNC_OFFLINE_APP_DATA', JSON.stringify(currentData));
      renderAll();
    }

    function renderAll() {
      document.getElementById('statOutlets').textContent = currentData.outlets.length;
      document.getElementById('statSkus').textContent = currentData.skus.length;
      document.getElementById('statSchemes').textContent = currentData.schemes.length;
      document.getElementById('statOrders').textContent = currentData.orders.length;

      // Populate Outlets Select
      const selectOutlet = document.getElementById('selectOutlet');
      selectOutlet.innerHTML = currentData.outlets.map(o => 
        '<option value="' + o.id + '">' + o.name + ' (' + o.channel + ') - ' + o.beat + '</option>'
      ).join('');

      // Populate Items Container
      const itemsContainer = document.getElementById('itemsContainer');
      itemsContainer.innerHTML = currentData.skus.slice(0, 4).map((sku, idx) => 
        '<div class="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">' +
          '<div class="flex-1">' +
            '<div class="font-bold text-xs text-slate-800">' + sku.brand_name + '</div>' +
            '<div class="text-[11px] text-slate-500">' + sku.packaging_tier + ' • Retailer: ₹' + sku.retailer_rate + '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            '<span class="text-xs font-semibold text-slate-600">Qty:</span>' +
            '<input type="number" min="0" value="' + (idx === 0 ? 5 : 0) + '" data-sku-id="' + sku.id + '" data-price="' + sku.retailer_rate + '" oninput="recalculateTotal()" class="sku-qty-input w-20 p-2 text-center text-sm font-bold bg-white border border-slate-300 rounded-lg">' +
          '</div>' +
        '</div>'
      ).join('');

      // Populate Scheme Select
      const selectScheme = document.getElementById('selectScheme');
      selectScheme.innerHTML = '<option value="0">No Scheme Discount</option>' + 
        currentData.schemes.map(s => '<option value="' + s.cash_discount_pct + '">' + s.title + ' (' + s.free_sku_name + ')</option>').join('');

      // Populate Scheme List
      const schemeList = document.getElementById('schemeList');
      schemeList.innerHTML = currentData.schemes.map(s => 
        '<div class="p-2.5 bg-white rounded-lg border border-amber-200">' +
          '<div class="font-bold text-amber-900">' + s.title + '</div>' +
          '<div class="text-[11px] text-amber-700 mt-0.5">' + s.description + '</div>' +
        '</div>'
      ).join('');

      // Render Outlets Table
      document.getElementById('outletsTbody').innerHTML = currentData.outlets.map(o => 
        '<tr class="hover:bg-slate-50">' +
          '<td class="p-3 font-bold text-slate-800">' + o.name + '<br><span class="text-[10px] text-slate-400 font-normal">' + (o.address || '') + '</span></td>' +
          '<td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] font-bold ' + (o.channel.includes('Paan') ? 'badge-paan' : 'bg-blue-50 text-blue-700 border border-blue-200') + '">' + o.channel + '</span></td>' +
          '<td class="p-3">' + o.beat + '</td>' +
          '<td class="p-3 font-medium">' + o.owner_name + '<br><span class="text-slate-400 text-[10px]">' + o.phone + '</span></td>' +
          '<td class="p-3 font-bold text-emerald-600">' + o.daily_footfall + '</td>' +
          '<td class="p-3 font-semibold text-slate-800">₹' + o.credit_limit.toLocaleString() + '</td>' +
        '</tr>'
      ).join('');

      // Render SKUs Table
      document.getElementById('skusTbody').innerHTML = currentData.skus.map(s => 
        '<tr class="hover:bg-slate-50">' +
          '<td class="p-3 font-bold text-slate-800">' + s.brand_name + '<br><span class="text-[10px] text-slate-400">' + s.flavor_variant + '</span></td>' +
          '<td class="p-3 font-medium text-amber-800">' + s.packaging_tier + '</td>' +
          '<td class="p-3 font-bold">' + s.pouches_per_unit + '</td>' +
          '<td class="p-3">₹' + s.mrp + '</td>' +
          '<td class="p-3 text-slate-600">₹' + s.distributor_rate + '</td>' +
          '<td class="p-3 font-bold text-blue-700">₹' + s.retailer_rate + '</td>' +
          '<td class="p-3 font-bold text-emerald-600">₹' + (s.mrp - s.retailer_rate).toFixed(1) + '</td>' +
        '</tr>'
      ).join('');

      // Render Orders Table
      document.getElementById('ordersTbody').innerHTML = currentData.orders.map(o => 
        '<tr class="hover:bg-slate-50">' +
          '<td class="p-3 font-mono font-bold text-slate-800">' + o.order_no + '</td>' +
          '<td class="p-3 font-medium text-slate-800">' + o.outlet_name + '</td>' +
          '<td class="p-3 text-slate-500">' + o.beat_name + '</td>' +
          '<td class="p-3 font-black text-amber-700">₹' + Number(o.net_amount).toLocaleString() + '</td>' +
          '<td class="p-3 font-semibold text-xs">' + o.payment_mode + '</td>' +
          '<td class="p-3 text-slate-400 text-[11px]">' + o.order_date + '</td>' +
          '<td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] font-bold ' + (o.sync_status === 'synced' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800') + '">' + o.sync_status + '</span></td>' +
        '</tr>'
      ).join('');

      recalculateTotal();
    }

    function recalculateTotal() {
      let subtotal = 0;
      const inputs = document.querySelectorAll('.sku-qty-input');
      inputs.forEach(input => {
        const qty = parseInt(input.value) || 0;
        const price = parseFloat(input.getAttribute('data-price')) || 0;
        subtotal += qty * price;
      });

      const discPct = parseFloat(document.getElementById('selectScheme').value) || 0;
      const discount = (subtotal * discPct) / 100;
      const total = Math.max(0, subtotal - discount);

      document.getElementById('displayTotal').textContent = '₹' + total.toFixed(2);
      document.getElementById('schemeSummary').textContent = discPct > 0 ? (discPct + '% Trade Discount applied (-₹' + discount.toFixed(2) + ')') : 'Standard wholesale billing';
    }

    function handlePlaceOrder(e) {
      e.preventDefault();
      const outletId = document.getElementById('selectOutlet').value;
      const outlet = currentData.outlets.find(o => o.id === outletId);
      const paymentMode = document.getElementById('paymentMode').value;

      let subtotal = 0;
      const inputs = document.querySelectorAll('.sku-qty-input');
      inputs.forEach(input => {
        const qty = parseInt(input.value) || 0;
        const price = parseFloat(input.getAttribute('data-price')) || 0;
        subtotal += qty * price;
      });

      if (subtotal <= 0) {
        alert('Please enter a quantity greater than 0');
        return;
      }

      const discPct = parseFloat(document.getElementById('selectScheme').value) || 0;
      const discount = (subtotal * discPct) / 100;
      const netAmount = subtotal - discount;

      const newOrder = {
        id: 'ord-' + Date.now(),
        order_no: 'ORD-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000),
        outlet_id: outletId,
        outlet_name: outlet ? outlet.name : 'Outlet',
        beat_name: outlet ? outlet.beat : 'Field Beat',
        executive_name: 'Rahul Singh (SFA Lead)',
        subtotal: subtotal,
        scheme_discount: discount,
        net_amount: netAmount,
        payment_mode: paymentMode,
        order_date: new Date().toISOString().replace('T', ' ').substring(0, 19),
        sync_status: 'local_offline'
      };

      currentData.orders.unshift(newOrder);
      saveData();
      showTab('orders');
      alert('Order booked successfully in local portable SQLite storage! Order No: ' + newOrder.order_no);
    }

    function showTab(tabName) {
      document.querySelectorAll('.tab-pane').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('block'));
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-amber-600', 'text-white');
        btn.classList.add('text-slate-600');
      });

      const targetPane = document.getElementById('tab-' + tabName);
      if (targetPane) {
        targetPane.classList.remove('hidden');
        targetPane.classList.add('block');
      }

      const targetBtn = document.getElementById('tabBtn-' + tabName);
      if (targetBtn) {
        targetBtn.classList.add('bg-amber-600', 'text-white');
        targetBtn.classList.remove('text-slate-600');
      }
    }

    function downloadJsonData() {
      const blob = new Blob([JSON.stringify(currentData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'distrisync_fmcg_panmasala_data_' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    renderAll();
  </script>
</body>
</html>`;
  }

  /**
   * Detach and trigger browser download of the standalone single-file offline app
   */
  public downloadDetachableApp(filename = 'DistriSync_PanMasala_SFA_Standalone.html') {
    const htmlContent = this.generateDetachableStandaloneApp();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

export const sqliteDriveEngine = new SQLiteDriveEngine();
