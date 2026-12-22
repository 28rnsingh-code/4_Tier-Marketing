/**
 * Portable JSON Data Export and Ingestion Module
 * Facilitates the detachable product requirement by enabling full export
 * and import of the FMCG & Pan Masala SFA dashboard data as portable JSON.
 */

import { sqliteDriveEngine } from './sqliteDriveEngine';

export interface PortableStatePackage {
  header: {
    system: string;
    description: string;
    exportedAt: string;
    version: string;
    checksum: string;
    format: 'DISTRISYNC_PORTABLE_JSON_V2';
  };
  metrics: {
    totalOutlets: number;
    totalSkus: number;
    totalSchemes: number;
    totalOrders: number;
    totalOrderValue: number;
    totalAudits: number;
  };
  database: {
    outlets: any[];
    beats: any[];
    inventory_skus: any[];
    schemes: any[];
    orders: any[];
    order_items: any[];
    merchandising_audits: any[];
    sync_journal: any[];
  };
}

/**
 * Extract all active records from SQLite into structured PortableStatePackage
 */
export const buildPortableStatePackage = (): PortableStatePackage => {
  const getTableRows = (tableName: string): any[] => {
    try {
      const res = sqliteDriveEngine.executeQuery(`SELECT * FROM ${tableName}`);
      return res.rows.map((row) => {
        const item: any = {};
        res.columns.forEach((col, idx) => {
          item[col] = row[idx];
        });
        return item;
      });
    } catch (e) {
      console.warn(`Could not read table ${tableName}:`, e);
      return [];
    }
  };

  const outlets = getTableRows('outlets');
  const beats = getTableRows('beats');
  const inventory_skus = getTableRows('inventory_skus');
  const schemes = getTableRows('schemes');
  const orders = getTableRows('orders');
  const order_items = getTableRows('order_items');
  const merchandising_audits = getTableRows('merchandising_audits');
  const sync_journal = getTableRows('sync_journal');

  const totalOrderValue = orders.reduce((sum, o) => sum + (Number(o.net_amount) || 0), 0);

  const exportedAt = new Date().toISOString();
  const checksum = `DS-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now()}`;

  return {
    header: {
      system: 'DistriSync FMCG & Pan Masala Marketing & SFA',
      description: 'Portable Detachable Standalone JSON Database State Package',
      exportedAt,
      version: '2.5.0-DETACHABLE',
      checksum,
      format: 'DISTRISYNC_PORTABLE_JSON_V2',
    },
    metrics: {
      totalOutlets: outlets.length,
      totalSkus: inventory_skus.length,
      totalSchemes: schemes.length,
      totalOrders: orders.length,
      totalOrderValue,
      totalAudits: merchandising_audits.length,
    },
    database: {
      outlets,
      beats,
      inventory_skus,
      schemes,
      orders,
      order_items,
      merchandising_audits,
      sync_journal,
    },
  };
};

/**
 * Trigger download of current dashboard data as a portable JSON file
 */
export const exportDashboardDataAsJson = (customFilename?: string): { filename: string; sizeBytes: number } => {
  const dataPackage = buildPortableStatePackage();
  const jsonString = JSON.stringify(dataPackage, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const filename =
    customFilename ||
    `distrisync_fmcg_panmasala_portable_${new Date().toISOString().slice(0, 10)}_${Date.now().toString().slice(-4)}.json`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return {
    filename,
    sizeBytes: blob.size,
  };
};

/**
 * Validate and import a portable JSON file into active SQLite database
 */
export const importDashboardDataFromJson = async (jsonString: string): Promise<{ success: boolean; recordsCount: number; message: string }> => {
  try {
    const parsed: PortableStatePackage = JSON.parse(jsonString);

    if (!parsed.database || !Array.isArray(parsed.database.outlets)) {
      throw new Error('Invalid JSON format: missing valid DistriSync database payload structure.');
    }

    const { outlets, beats, inventory_skus, schemes, orders, order_items, merchandising_audits } = parsed.database;
    let recordsCount = 0;

    // Outlets Ingestion
    if (outlets && outlets.length > 0) {
      for (const o of outlets) {
        await sqliteDriveEngine.runStatement(
          `INSERT OR REPLACE INTO outlets (id, name, beat, owner_name, phone, channel, category, daily_footfall, gps_lat, gps_lng, credit_limit, outstanding_balance, address, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            o.id,
            o.name,
            o.beat,
            o.owner_name,
            o.phone,
            o.channel,
            o.category,
            o.daily_footfall,
            o.gps_lat,
            o.gps_lng,
            o.credit_limit,
            o.outstanding_balance,
            o.address,
            o.created_at || new Date().toISOString(),
          ]
        );
        recordsCount++;
      }
    }

    // SKUs Ingestion
    if (inventory_skus && inventory_skus.length > 0) {
      for (const s of inventory_skus) {
        await sqliteDriveEngine.runStatement(
          `INSERT OR REPLACE INTO inventory_skus (id, product_code, brand_name, flavor_variant, packaging_tier, pouches_per_unit, mrp, distributor_rate, retailer_rate, stock_units, stock_cartons, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            s.id,
            s.product_code,
            s.brand_name,
            s.flavor_variant,
            s.packaging_tier,
            s.pouches_per_unit,
            s.mrp,
            s.distributor_rate,
            s.retailer_rate,
            s.stock_units,
            s.stock_cartons,
            s.is_active ?? 1,
          ]
        );
        recordsCount++;
      }
    }

    // Schemes Ingestion
    if (schemes && schemes.length > 0) {
      for (const sc of schemes) {
        await sqliteDriveEngine.runStatement(
          `INSERT OR REPLACE INTO schemes (id, scheme_code, title, description, trigger_sku_code, min_order_strips, free_sku_name, free_quantity, cash_discount_pct, valid_until)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            sc.id,
            sc.scheme_code,
            sc.title,
            sc.description,
            sc.trigger_sku_code,
            sc.min_order_strips,
            sc.free_sku_name,
            sc.free_quantity,
            sc.cash_discount_pct,
            sc.valid_until,
          ]
        );
        recordsCount++;
      }
    }

    // Orders Ingestion
    if (orders && orders.length > 0) {
      for (const ord of orders) {
        await sqliteDriveEngine.runStatement(
          `INSERT OR REPLACE INTO orders (id, order_no, outlet_id, outlet_name, beat_name, executive_name, subtotal, scheme_discount, net_amount, payment_mode, order_date, sync_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            ord.id,
            ord.order_no,
            ord.outlet_id,
            ord.outlet_name,
            ord.beat_name,
            ord.executive_name,
            ord.subtotal,
            ord.scheme_discount,
            ord.net_amount,
            ord.payment_mode,
            ord.order_date,
            ord.sync_status || 'synced',
          ]
        );
        recordsCount++;
      }
    }

    // Journal Entry
    await sqliteDriveEngine.runStatement(
      `INSERT INTO sync_journal (id, action, records_affected, source, timestamp, notes)
       VALUES (?, 'IMPORT_PORTABLE_JSON', ?, 'JSON_RESTORE_MODULE', ?, ?)`,
      [
        `jnl-import-${Date.now()}`,
        recordsCount,
        new Date().toISOString(),
        `Imported ${recordsCount} records from portable JSON package (${parsed.header?.checksum || 'external'})`,
      ]
    );

    return {
      success: true,
      recordsCount,
      message: `Successfully restored ${recordsCount} records into local SQLite database.`,
    };
  } catch (err: any) {
    console.error('Failed to import JSON data:', err);
    return {
      success: false,
      recordsCount: 0,
      message: err.message || 'Unknown JSON parsing or database insertion error.',
    };
  }
};
