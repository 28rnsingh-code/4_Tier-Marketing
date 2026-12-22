/**
 * Excel / CSV Data Export and Import Module for FMCG & Pan Masala Distribution
 * Designed for FMCG company managers, marketing heads, and distributors who work with Excel spreadsheets.
 * Handles generation and ingestion of Excel-compatible CSVs for Outlets, Orders, Stock, and Dispatches.
 */

import { sqliteDriveEngine } from './sqliteDriveEngine';

/**
 * Trigger browser file download
 */
export const downloadFile = (content: string, filename: string, mimeType = 'text/csv;charset=utf-8;') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Helper to escape CSV cell values
 */
const escapeCsv = (val: any): string => {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
};

/**
 * Export Outlets & Retailer Directory as Excel-compatible CSV
 */
export const exportOutletsToExcelCsv = (outlets?: any[]): { filename: string; count: number } => {
  const data = outlets && outlets.length > 0 ? outlets : getTableData('outlets');
  
  const headers = [
    'Outlet ID',
    'Retailer Shop Name',
    'Beat Route',
    'Owner / Contact Person',
    'Mobile Phone',
    'Retail Channel',
    'Category',
    'Daily Footfall',
    'GPS Latitude',
    'GPS Longitude',
    'Credit Limit (INR)',
    'Outstanding Balance (INR)',
    'Shop Address',
    'Registered Date'
  ];

  const rows = data.map((o: any) => [
    escapeCsv(o.id),
    escapeCsv(o.name),
    escapeCsv(o.beat),
    escapeCsv(o.owner_name || o.owner),
    escapeCsv(o.phone),
    escapeCsv(o.channel),
    escapeCsv(o.category),
    escapeCsv(o.daily_footfall || 150),
    escapeCsv(o.gps_lat || ''),
    escapeCsv(o.gps_lng || ''),
    escapeCsv(o.credit_limit || 15000),
    escapeCsv(o.outstanding_balance || 0),
    escapeCsv(o.address || ''),
    escapeCsv(o.created_at || new Date().toISOString().split('T')[0])
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const filename = `PanMasala_Outlets_Master_${new Date().toISOString().split('T')[0]}.csv`;
  downloadFile(csvContent, filename);

  return { filename, count: data.length };
};

/**
 * Export Daily Orders & DSR Billing Report as Excel-compatible CSV
 */
export const exportOrdersToExcelCsv = (orders?: any[]): { filename: string; count: number; totalValue: number } => {
  const data = orders && orders.length > 0 ? orders : getTableData('orders');
  
  const headers = [
    'Order No',
    'Order Date',
    'Outlet Name',
    'Beat Route',
    'Total Boxes / Cartons',
    'Free Scheme Strips',
    'Gross Amount (INR)',
    'Scheme Discount (INR)',
    'Net Payable (INR)',
    'Payment Mode',
    'Payment Status',
    'Executive In-Charge',
    'Sync Status'
  ];

  let totalValue = 0;
  const rows = data.map((ord: any) => {
    const net = Number(ord.net_amount || ord.grandTotal || 0);
    totalValue += net;
    return [
      escapeCsv(ord.order_no || ord.id),
      escapeCsv(ord.order_date || ord.date),
      escapeCsv(ord.outlet_name || ord.salesPointName || 'Retailer Outlet'),
      escapeCsv(ord.beat_name || 'Assigned Beat'),
      escapeCsv(ord.total_units || ord.totalQuantity || 10),
      escapeCsv(ord.free_scheme_units || ord.freeSchemesGiven || 0),
      escapeCsv(ord.gross_amount || ord.grandTotal || 0),
      escapeCsv(ord.scheme_discount || 0),
      escapeCsv(net),
      escapeCsv(ord.payment_mode || ord.paymentType || 'Cash'),
      escapeCsv(ord.payment_status || 'Collected / Paid'),
      escapeCsv(ord.booked_by || 'Field Rep'),
      escapeCsv(ord.sync_status || 'Synced')
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const filename = `PanMasala_Daily_Orders_DSR_${new Date().toISOString().split('T')[0]}.csv`;
  downloadFile(csvContent, filename);

  return { filename, count: data.length, totalValue };
};

/**
 * Export Complete Master Distribution Excel Workbook (Combined Multi-Section CSV)
 */
export const exportMasterDistributionExcel = (): { filename: string; totalRecords: number } => {
  const outlets = getTableData('outlets');
  const skus = getTableData('inventory_skus');
  const schemes = getTableData('schemes');
  const orders = getTableData('orders');
  const audits = getTableData('merchandising_audits');

  const lines: string[] = [];

  // Header Banner
  lines.push('FMCG & PAN MASALA MARKETING AND SFA - MASTER DISTRIBUTION LEDGER');
  lines.push(`Generated: ${new Date().toLocaleString()}, Cloud Backup: Google Drive Connected`);
  lines.push('');

  // 1. OUTLETS SECTION
  lines.push('=== SECTION 1: OUTLETS & RETAILER DIRECTORY ===');
  lines.push(['Outlet ID', 'Shop Name', 'Beat Route', 'Owner', 'Phone', 'Channel', 'Category', 'Balance (INR)'].map(escapeCsv).join(','));
  outlets.forEach((o: any) => {
    lines.push([
      escapeCsv(o.id),
      escapeCsv(o.name),
      escapeCsv(o.beat),
      escapeCsv(o.owner_name),
      escapeCsv(o.phone),
      escapeCsv(o.channel),
      escapeCsv(o.category),
      escapeCsv(o.outstanding_balance)
    ].join(','));
  });
  lines.push('');

  // 2. INVENTORY SKUS SECTION
  lines.push('=== SECTION 2: PRODUCT SKUS & PACKAGING TIERS ===');
  lines.push(['SKU Code', 'Brand Name', 'Flavor Variant', 'Packaging Tier', 'Units/Box', 'MRP (INR)', 'Trade Price (INR)'].map(escapeCsv).join(','));
  skus.forEach((s: any) => {
    lines.push([
      escapeCsv(s.product_code),
      escapeCsv(s.brand_name),
      escapeCsv(s.flavor_variant),
      escapeCsv(s.packaging_tier),
      escapeCsv(s.pouches_per_unit),
      escapeCsv(s.mrp),
      escapeCsv(s.trade_price)
    ].join(','));
  });
  lines.push('');

  // 3. TRADE SCHEMES SECTION
  lines.push('=== SECTION 3: PROMOTIONAL & TRADE SCHEMES ===');
  lines.push(['Scheme Name', 'Min Order Units', 'Free Benefit', 'Cash Discount %', 'Display Hanger'].map(escapeCsv).join(','));
  schemes.forEach((sc: any) => {
    lines.push([
      escapeCsv(sc.name),
      escapeCsv(sc.min_order_strips),
      escapeCsv(sc.free_benefit),
      escapeCsv(sc.cash_discount_percent),
      escapeCsv(sc.dangler_included ? 'Yes' : 'No')
    ].join(','));
  });
  lines.push('');

  // 4. ORDERS & DSR SECTION
  lines.push('=== SECTION 4: ORDERS & DSR BILLING ===');
  lines.push(['Order No', 'Date', 'Outlet Name', 'Net Amount (INR)', 'Payment Mode', 'Status'].map(escapeCsv).join(','));
  orders.forEach((ord: any) => {
    lines.push([
      escapeCsv(ord.order_no),
      escapeCsv(ord.order_date),
      escapeCsv(ord.outlet_name),
      escapeCsv(ord.net_amount),
      escapeCsv(ord.payment_mode),
      escapeCsv(ord.payment_status)
    ].join(','));
  });
  lines.push('');

  // 5. MERCHANDISING AUDITS SECTION
  lines.push('=== SECTION 5: MERCHANDISING & COMPETITOR SHARE AUDITS ===');
  lines.push(['Audit Date', 'Outlet Name', 'Dangler Displayed', 'Jar Facing', 'Top Competitor', 'Competitor Share %'].map(escapeCsv).join(','));
  audits.forEach((a: any) => {
    lines.push([
      escapeCsv(a.audit_date),
      escapeCsv(a.outlet_name),
      escapeCsv(a.dangler_verified ? 'Yes' : 'No'),
      escapeCsv(a.jar_facing_front ? 'Yes' : 'No'),
      escapeCsv(a.competitor_brand),
      escapeCsv(`${a.competitor_market_share}%`)
    ].join(','));
  });

  const fullContent = lines.join('\r\n');
  const filename = `PanMasala_Master_Distribution_Workbook_${new Date().toISOString().split('T')[0]}.csv`;
  downloadFile(fullContent, filename);

  const totalRecords = outlets.length + skus.length + schemes.length + orders.length + audits.length;
  return { filename, totalRecords };
};

/**
 * Import Outlets from CSV string
 */
export const importOutletsFromExcelCsv = async (csvText: string): Promise<{ success: boolean; importedCount: number; message: string }> => {
  try {
    const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 2) {
      return { success: false, importedCount: 0, message: 'CSV file contains no data rows.' };
    }

    // Skip header
    const dataLines = lines.slice(1);
    let imported = 0;

    for (const line of dataLines) {
      // Basic CSV splitter handling quotes
      const values: string[] = [];
      let inQuotes = false;
      let curr = '';
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') {
          inQuotes = !inQuotes;
        } else if (c === ',' && !inQuotes) {
          values.push(curr.trim());
          curr = '';
        } else {
          curr += c;
        }
      }
      values.push(curr.trim());

      if (values.length >= 2 && values[1]) {
        const id = values[0] || `OUT-IMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const name = values[1];
        const beat = values[2] || 'Varanasi Chowk Beat';
        const owner = values[3] || 'Shopkeeper';
        const phone = values[4] || '9876543210';
        const channel = values[5] || 'Paan Khokha / Gumti';
        const category = values[6] || 'A';
        const footfall = parseInt(values[7], 10) || 150;

        await sqliteDriveEngine.runStatement(
          `INSERT OR REPLACE INTO outlets (id, name, beat, owner_name, phone, channel, category, daily_footfall, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
          [id, name, beat, owner, phone, channel, category, footfall]
        );
        imported++;
      }
    }

    return {
      success: true,
      importedCount: imported,
      message: `Successfully imported ${imported} outlets from Excel spreadsheet!`
    };
  } catch (err: any) {
    return {
      success: false,
      importedCount: 0,
      message: `Failed to import CSV: ${err.message}`
    };
  }
};

/**
 * Helper to get rows from SQLite table safely
 */
function getTableData(tableName: string): any[] {
  try {
    const res = sqliteDriveEngine.executeQuery(`SELECT * FROM ${tableName}`);
    return res.rows.map((row) => {
      const obj: any = {};
      res.columns.forEach((col, idx) => {
        obj[col] = row[idx];
      });
      return obj;
    });
  } catch (e) {
    return [];
  }
}
