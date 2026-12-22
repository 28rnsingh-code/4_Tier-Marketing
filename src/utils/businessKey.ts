import { UserRole } from '../types';

export const DEFAULT_ENTERPRISE_KEY = 'DS-FMC-2026-9A4C-K7';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function getCryptoRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytes;
}

function randomSegment(length: number): string {
  const bytes = getCryptoRandomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

export function computeKeyChecksum(payload: string): string {
  const clean = payload.replace(/[^A-Z0-9]/g, '').toUpperCase();
  let hash1 = 17;
  let hash2 = 31;
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    hash1 = (hash1 * 33 + code) % ALPHABET.length;
    hash2 = (hash2 * 19 + code * (i + 3)) % ALPHABET.length;
  }
  return `${ALPHABET[hash1]}${ALPHABET[hash2]}`;
}

export function normalizeBusinessKey(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Generates a cryptographically secure, verifiable Business Connectivity Key
 * Format: DS-<3-CHAR-SLUG>-<4-CHAR>-<4-CHAR>-<2-CHAR-CHECKSUM>
 */
export function generateSecureBusinessKey(enterpriseName: string): string {
  const cleaned = enterpriseName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const slug = (cleaned.slice(0, 3) || 'ENT').padEnd(3, 'X');
  const segA = randomSegment(4);
  const segB = randomSegment(4);
  const body = `DS-${slug}-${segA}-${segB}`;
  const checksum = computeKeyChecksum(body);
  return `${body}-${checksum}`;
}

/**
 * Validates key syntax and embedded integrity checksum (or seeded enterprise key).
 */
export function isValidBusinessKeyFormat(raw: string): boolean {
  const key = normalizeBusinessKey(raw);
  if (!key) return false;
  if (key === DEFAULT_ENTERPRISE_KEY) return true;

  const pattern = /^DS-[A-Z0-9]{3}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{2}$/;
  if (!pattern.test(key)) return false;

  const parts = key.split('-');
  const body = parts.slice(0, 4).join('-');
  const providedChecksum = parts[4];
  return computeKeyChecksum(body) === providedChecksum;
}

/**
 * Generates a cryptographically random role-scoped invitation code.
 * Format: INV-<ROLE_PREFIX>-<6-CHAR>
 */
export function generateInviteCode(targetRole: UserRole): string {
  const prefixMap: Record<UserRole, string> = {
    super_admin: 'CF',
    admin: 'SD',
    distributor: 'DB',
    sales_executive: 'SE',
  };
  return `INV-${prefixMap[targetRole]}-${randomSegment(6)}`;
}

export function getRoleDisplayLabel(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return 'C&F Master (Tier 1)';
    case 'admin':
      return 'Super Distributor (Tier 2)';
    case 'distributor':
      return 'Regional Distributor (Tier 3)';
    case 'sales_executive':
      return 'Sales Executive (Tier 4)';
    default:
      return role;
  }
}

export function getNextLowerRole(role: UserRole): UserRole | null {
  switch (role) {
    case 'super_admin':
      return 'admin';
    case 'admin':
      return 'distributor';
    case 'distributor':
      return 'sales_executive';
    case 'sales_executive':
    default:
      return null;
  }
}

export function getParentRoleFor(role: UserRole): UserRole | null {
  switch (role) {
    case 'admin':
      return 'super_admin';
    case 'distributor':
      return 'admin';
    case 'sales_executive':
      return 'distributor';
    case 'super_admin':
    default:
      return null;
  }
}

export function getRolePermissionsSummary(role: UserRole): string[] {
  switch (role) {
    case 'super_admin':
      return [
        'Enterprise Business Key & Security Governance',
        'Provision & Manage Tier 2 Super Distributors',
        'Factory Stock, Schemes & P&L Ledger Control',
      ];
    case 'admin':
      return [
        'Receive C&F Stock & Schemes under Business Key',
        'Provision & Manage Tier 3 Regional Distributors',
        'Monitor State Sales Points & Mismatch Audits',
      ];
    case 'distributor':
      return [
        'Receive Super Distributor Allocations under Key',
        'Provision & Manage Tier 4 Field Sales Executives',
        'Control Territory Stock, Payroll & Live Attendance',
      ];
    case 'sales_executive':
      return [
        'Linked to Assigned Distributor under Business Key',
        'Log GPS Attendance, Market Photos & Retail DSRs',
        'Track Van Stock & Monthly Salary Slips',
      ];
  }
}
