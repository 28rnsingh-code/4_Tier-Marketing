import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { EnterpriseWorkspace, RoleInvitation, User, UserRole } from '../types';
import {
  getParentRoleFor,
  getRolePermissionsSummary,
  isValidBusinessKeyFormat,
  normalizeBusinessKey,
} from '../utils/businessKey';

export type KeyValidationStatus =
  | 'idle'
  | 'invalid_format'
  | 'not_found'
  | 'suspended'
  | 'invite_invalid'
  | 'role_mismatch'
  | 'missing_parent'
  | 'valid';

export interface BusinessKeyValidationResult {
  normalizedKey: string;
  isValid: boolean;
  status: KeyValidationStatus;
  enterprise: EnterpriseWorkspace | null;
  matchedInvitation: RoleInvitation | null;
  parentRole: UserRole | null;
  availableParents: User[];
  permissions: string[];
  errorMessage: string | null;
  hierarchySummary: string | null;
}

/**
 * Validation hook that enforces mandatory Enterprise Business Connectivity Key
 * verification upon account registration across all 4 tiers (C&F, Super Distributor,
 * Regional Distributor, Sales Executive), establishing hierarchical parent linkage
 * and role-scoped permissions.
 */
export function useBusinessKeyValidation(
  keyInput: string,
  selectedRole: UserRole,
  inviteCodeInput?: string
): BusinessKeyValidationResult {
  const { enterprises, invitations, users } = useApp();

  return useMemo(() => {
    const normalizedKey = normalizeBusinessKey(keyInput);
    const permissions = getRolePermissionsSummary(selectedRole);
    const parentRole = getParentRoleFor(selectedRole);

    if (!normalizedKey) {
      return {
        normalizedKey: '',
        isValid: false,
        status: 'idle',
        enterprise: null,
        matchedInvitation: null,
        parentRole,
        availableParents: [],
        permissions,
        errorMessage: 'Enter your Enterprise Business Connectivity Key to verify linkage.',
        hierarchySummary: null,
      };
    }

    if (!isValidBusinessKeyFormat(normalizedKey)) {
      return {
        normalizedKey,
        isValid: false,
        status: 'invalid_format',
        enterprise: null,
        matchedInvitation: null,
        parentRole,
        availableParents: [],
        permissions,
        errorMessage:
          'Invalid key format or checksum. Expected format: DS-XXX-XXXX-XXXX-XX (e.g., DS-FMC-2026-9A4C-K7).',
        hierarchySummary: null,
      };
    }

    const enterprise = enterprises.find(e => e.businessKey === normalizedKey) || null;
    if (!enterprise) {
      return {
        normalizedKey,
        isValid: false,
        status: 'not_found',
        enterprise: null,
        matchedInvitation: null,
        parentRole,
        availableParents: [],
        permissions,
        errorMessage:
          'No active enterprise workspace found for this key. Request the exact key from your C&F or parent distributor.',
        hierarchySummary: null,
      };
    }

    if (enterprise.status !== 'active') {
      return {
        normalizedKey,
        isValid: false,
        status: 'suspended',
        enterprise,
        matchedInvitation: null,
        parentRole,
        availableParents: [],
        permissions,
        errorMessage: 'This Enterprise Business Key has been suspended by C&F Master governance.',
        hierarchySummary: null,
      };
    }

    const enterpriseUsers = users.filter(u => u.businessKey === normalizedKey);
    const availableParents = parentRole
      ? enterpriseUsers.filter(u => u.role === parentRole)
      : [];

    // Optional invite code verification
    const cleanInvite = (inviteCodeInput || '').trim().toUpperCase();
    let matchedInvitation: RoleInvitation | null = null;
    if (cleanInvite) {
      matchedInvitation =
        invitations.find(
          inv =>
            inv.inviteCode.toUpperCase() === cleanInvite &&
            inv.businessKey === normalizedKey &&
            inv.status === 'pending'
        ) || null;

      if (!matchedInvitation) {
        return {
          normalizedKey,
          isValid: false,
          status: 'invite_invalid',
          enterprise,
          matchedInvitation: null,
          parentRole,
          availableParents,
          permissions,
          errorMessage:
            'Invitation code is invalid, revoked, already accepted, or belongs to a different Business Key.',
          hierarchySummary: null,
        };
      }

      if (matchedInvitation.targetRole !== selectedRole) {
        return {
          normalizedKey,
          isValid: false,
          status: 'role_mismatch',
          enterprise,
          matchedInvitation,
          parentRole,
          availableParents,
          permissions,
          errorMessage: `Invite ${matchedInvitation.inviteCode} is restricted to the ${matchedInvitation.targetRole.replace('_', ' ')} tier.`,
          hierarchySummary: null,
        };
      }
    }

    // Ensure hierarchical parent exists for lower tiers
    if (selectedRole === 'sales_executive' && availableParents.length === 0 && !matchedInvitation) {
      return {
        normalizedKey,
        isValid: false,
        status: 'missing_parent',
        enterprise,
        matchedInvitation: null,
        parentRole,
        availableParents: [],
        permissions,
        errorMessage:
          'No Regional Distributor exists under this Business Key yet. A Distributor must connect before onboarding Sales Executives.',
        hierarchySummary: null,
      };
    }

    const hierarchySummary =
      selectedRole === 'super_admin'
        ? `${enterprise.enterpriseName} · Tier 1 C&F Root Node`
        : selectedRole === 'admin'
        ? `${enterprise.enterpriseName} · C&F → Super Distributor`
        : selectedRole === 'distributor'
        ? `${enterprise.enterpriseName} · C&F → Super Dist → Regional Distributor`
        : `${enterprise.enterpriseName} · C&F → Super Dist → Distributor → Sales Executive`;

    return {
      normalizedKey,
      isValid: true,
      status: 'valid',
      enterprise,
      matchedInvitation,
      parentRole,
      availableParents,
      permissions,
      errorMessage: null,
      hierarchySummary,
    };
  }, [keyInput, selectedRole, inviteCodeInput, enterprises, invitations, users]);
}
