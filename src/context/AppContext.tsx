import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  UserRole,
  AdminStockDispatch,
  AdminSchemeDispatch,
  SalesPointArea,
  Product,
  Scheme,
  AttendanceRecord,
  MarketVisitPhoto,
  DailySalesReport,
  StockDispatchToDistributor,
  SchemeDispatchToDistributor,
  StockAllocatedToExecutive,
  SchemeAllocatedToExecutive,
  SalaryStructure,
  SalaryDisbursement,
  AccountLedgerEntry,
  MismatchAlert,
  ProfitLossCustomFormula,
  ClientQuoteInquiry,
  EnterpriseWorkspace,
  RoleInvitation
} from '../types';
import {
  DEFAULT_ENTERPRISE_KEY,
  generateSecureBusinessKey,
  generateInviteCode,
  normalizeBusinessKey,
  isValidBusinessKeyFormat
} from '../utils/businessKey';
import {
  INITIAL_USERS,
  INITIAL_ADMIN_STOCK_DISPATCHES,
  INITIAL_ADMIN_SCHEME_DISPATCHES,
  INITIAL_SALES_POINTS,
  INITIAL_PRODUCTS,
  INITIAL_SCHEMES,
  INITIAL_ATTENDANCE,
  INITIAL_MARKET_PHOTOS,
  INITIAL_DSRS,
  INITIAL_STOCK_DISPATCH_TO_DISTRIBUTOR,
  INITIAL_SCHEME_DISPATCH_TO_DISTRIBUTOR,
  INITIAL_STOCK_ALLOCATED_TO_EXECUTIVES,
  INITIAL_SCHEMES_ALLOCATED_TO_EXECUTIVES,
  INITIAL_SALARY_STRUCTURES,
  INITIAL_SALARY_DISBURSEMENTS,
  INITIAL_ACCOUNT_LEDGERS,
  INITIAL_MISMATCH_ALERTS,
  INITIAL_PL_FORMULA_CONFIG,
  INITIAL_QUOTE_INQUIRIES
} from '../data/initialData';

export type PageNavigation =
  | 'home'
  | 'quote'
  | 'app';

interface AppContextType {
  // Navigation & Active View
  activePage: PageNavigation;
  setActivePage: (page: PageNavigation) => void;
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchUserRole: (role: UserRole, specificUserId?: string) => void;
  openPanelDirectly: (role: UserRole, targetTab?: string, specificUserId?: string) => void;
  targetDashboardTab: string | null;
  setTargetDashboardTab: (tab: string | null) => void;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  viewMode: 'desktop' | 'mobile_preview';
  setViewMode: (mode: 'desktop' | 'mobile_preview') => void;
  isMobileView: boolean;
  toggleMobileView: () => void;

  // Enterprise Business Connectivity Key & Role Propagation
  enterprises: EnterpriseWorkspace[];
  invitations: RoleInvitation[];
  activeEnterprise: EnterpriseWorkspace | null;
  activeBusinessKey: string;
  createEnterpriseWithKey: (data: {
    enterpriseName: string;
    ownerName: string;
    email: string;
    phone: string;
    headquartersState?: string;
  }) => { enterprise: EnterpriseWorkspace; user: User; businessKey: string };
  registerUserWithBusinessKey: (data: {
    businessKey: string;
    role: UserRole;
    name: string;
    email: string;
    phone: string;
    state?: string;
    assignedArea?: string;
    parentUserId?: string;
    inviteCode?: string;
  }) => { success: boolean; message: string; user?: User };
  createRoleInvitation: (data: {
    targetRole: UserRole;
    inviteeName: string;
    inviteeEmail: string;
    inviteePhone: string;
    state?: string;
    assignedArea?: string;
    parentUserId?: string;
  }) => RoleInvitation;
  revokeRoleInvitation: (inviteId: string) => void;
  assignLowerRoleDirectly: (data: {
    targetRole: UserRole;
    name: string;
    email: string;
    phone: string;
    state?: string;
    assignedArea?: string;
    parentUserId?: string;
  }) => User;
  regenerateEnterpriseKey: (enterpriseId: string) => string | null;

  // Password Unlock Gatekeeper
  unlockPanelWithPassword: (
    panelKey: 'super_admin' | 'admin' | 'distributor' | 'sales_executive',
    passwordInput: string,
    specificUserId?: string
  ) => { success: boolean; message: string };

  // Toast System
  toast: string | null;
  showToast: (msg: string) => void;

  // Data
  users: User[];
  salesPoints: SalesPointArea[];
  products: Product[];
  schemes: Scheme[];
  attendanceRecords: AttendanceRecord[];
  marketPhotos: MarketVisitPhoto[];
  dsrReports: DailySalesReport[];
  adminStockDispatches: AdminStockDispatch[];
  adminSchemeDispatches: AdminSchemeDispatch[];
  stockDispatchesToDistributors: StockDispatchToDistributor[];
  schemeDispatchesToDistributors: SchemeDispatchToDistributor[];
  stocksAllocatedToExecutives: StockAllocatedToExecutive[];
  schemesAllocatedToExecutives: SchemeAllocatedToExecutive[];
  salaryStructures: SalaryStructure[];
  salaryDisbursements: SalaryDisbursement[];
  accountLedgers: AccountLedgerEntry[];
  mismatchAlerts: MismatchAlert[];
  plConfig: ProfitLossCustomFormula;
  quoteInquiries: ClientQuoteInquiry[];

  // Quote & Requirement Intake
  addQuoteInquiry: (inquiry: Omit<ClientQuoteInquiry, 'id' | 'createdAt' | 'status'>) => void;
  updateQuoteInquiryStatus: (id: string, status: ClientQuoteInquiry['status']) => void;

  // Admin Management Actions (Super Admin -> State/C&F Admin)
  addAdmin: (adminData: Partial<User>) => void;
  updateAdmin: (id: string, updates: Partial<User>) => void;
  deleteAdmin: (id: string) => void;
  dispatchStockToAdmin: (dispatch: Omit<AdminStockDispatch, 'id' | 'dispatchNo'>) => void;
  updateAdminStockDispatchStatus: (id: string, status: AdminStockDispatch['status']) => void;
  dispatchSchemeToAdmin: (schemeDispatch: Omit<AdminSchemeDispatch, 'id' | 'dispatchNo'>) => void;
  updateAdminAttendance: (adminId: string, status: 'present' | 'absent' | 'on_leave') => void;
  updateAdminFinancials: (adminId: string, invested: number, credited: number, salaryMonthly?: number, salaryGiven?: number) => void;

  // Distributor Management Actions (Admin -> Distributor)
  addDistributor: (distributor: Partial<User>, salesPointNames: string[]) => void;
  updateDistributor: (id: string, updates: Partial<User>) => void;
  deleteDistributor: (id: string) => void;

  addSalesExecutive: (executive: Partial<User>, salaryData?: Partial<SalaryStructure>) => void;
  updateSalesExecutive: (id: string, updates: Partial<User>) => void;
  deleteSalesExecutive: (id: string) => void;

  addSalesPointArea: (area: Partial<SalesPointArea>) => void;
  updateSalesPointArea: (id: string, updates: Partial<SalesPointArea>) => void;

  dispatchStockToDistributor: (dispatch: Omit<StockDispatchToDistributor, 'id' | 'dispatchNo'>) => void;
  updateStockDispatchStatus: (id: string, status: StockDispatchToDistributor['status'], receivedQty?: number, reason?: string) => void;

  dispatchSchemeToDistributor: (schemeDispatch: Omit<SchemeDispatchToDistributor, 'id' | 'dispatchNo'>) => void;

  allocateStockToExecutive: (stockAlloc: Omit<StockAllocatedToExecutive, 'id' | 'lastUpdated'>) => void;
  allocateSchemeToExecutive: (schemeAlloc: Omit<SchemeAllocatedToExecutive, 'id'>) => void;

  markAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  uploadMarketPhoto: (photo: Omit<MarketVisitPhoto, 'id' | 'timestamp'>) => void;
  submitDsrReport: (dsr: Omit<DailySalesReport, 'id' | 'reportNumber'>) => void;

  setSalaryStructure: (salary: SalaryStructure) => void;
  updateSalaryDisbursementStatus: (id: string, status: SalaryDisbursement['creditStatus'], creditDate?: string, ref?: string) => void;
  generateMonthlySalaryDisbursements: (month: string, year: number) => void;

  resolveMismatchAlert: (alertId: string, notes?: string) => void;
  addMismatchAlert: (alert: Omit<MismatchAlert, 'id' | 'timestamp'>) => void;

  updatePlFormulaConfig: (config: Partial<ProfitLossCustomFormula>) => void;
  addAccountLedgerEntry: (entry: Omit<AccountLedgerEntry, 'id'>) => void;

  // Products & Schemes with Warehouse Stock Tracking
  addProduct: (product: Partial<Product>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateProductWarehouseStock: (id: string, newWarehouseStock: number) => void;

  addScheme: (scheme: Partial<Scheme>) => void;
  updateScheme: (id: string, updates: Partial<Scheme>) => void;
  deleteScheme: (id: string) => void;
  updateSchemeWarehouseStock: (id: string, newWarehouseStock: number) => void;

  // Cloud & Drive Backup Exports
  exportDatabaseAsJSON: () => string;
  importDatabaseFromJSON: (jsonString: string) => boolean;
  saveAllDataToDatabase: () => void;
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'distrisync_v4_clean_';

// Clear any stale legacy v3 test datasets once on startup
if (typeof window !== 'undefined') {
  try {
    Object.keys(window.localStorage).forEach(k => {
      if (k.startsWith('distrisync_v3_')) {
        window.localStorage.removeItem(k);
      }
    });
  } catch {
    // Ignore storage access errors
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Helper for localStorage
  const loadState = <T,>(key: string, fallback: T): T => {
    try {
      const item = localStorage.getItem(LOCAL_STORAGE_PREFIX + key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  };

  const saveState = <T,>(key: string, value: T) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.error('Error saving state:', e);
    }
  };

  // Navigation State
  const [activePage, setActivePage] = useState<PageNavigation>('home');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Enterprise Workspaces & Business Connectivity Keys
  const defaultEnterprise: EnterpriseWorkspace = {
    id: 'ent-default-01',
    enterpriseName: 'DistriSync Enterprise',
    businessKey: DEFAULT_ENTERPRISE_KEY,
    ownerUserId: 'cnf-root',
    ownerName: 'C&F Master Command',
    ownerEmail: 'admin@enterprise.com',
    ownerPhone: '',
    headquartersState: 'National HQ',
    createdAt: new Date().toISOString().split('T')[0],
    status: 'active',
    tierLimits: {
      maxAdmins: 36,
      maxDistributors: 250,
      maxExecutives: 2500
    }
  };

  const [enterprises, setEnterprises] = useState<EnterpriseWorkspace[]>(() => {
    const loaded = loadState<EnterpriseWorkspace[]>('enterprises', [defaultEnterprise]);
    if (!loaded.some(e => e.businessKey === DEFAULT_ENTERPRISE_KEY)) {
      return [defaultEnterprise, ...loaded];
    }
    return loaded;
  });

  const [invitations, setInvitations] = useState<RoleInvitation[]>(() =>
    loadState<RoleInvitation[]>('invitations', [])
  );

  // State Management
  const [users, setUsers] = useState<User[]>(() => {
    const loaded = loadState<User[]>('users', INITIAL_USERS);
    return loaded.map(u => ({
      ...u,
      businessKey: u.businessKey || DEFAULT_ENTERPRISE_KEY
    }));
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedUser = loadState<User | null>('currentUser', null);
    if (savedUser) {
      const match = users.find(u => u.id === savedUser.id);
      if (match) return match;
    }
    return users.find(u => u.role === 'super_admin') || users[0] || INITIAL_USERS[0];
  });

  const [salesPoints, setSalesPoints] = useState<SalesPointArea[]>(() =>
    loadState('salesPoints', INITIAL_SALES_POINTS)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    loadState<Product[]>('products', INITIAL_PRODUCTS)
  );
  const [schemes, setSchemes] = useState<Scheme[]>(() =>
    loadState<Scheme[]>('schemes', INITIAL_SCHEMES)
  );

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() =>
    loadState('attendance', INITIAL_ATTENDANCE)
  );
  const [marketPhotos, setMarketPhotos] = useState<MarketVisitPhoto[]>(() =>
    loadState('photos', INITIAL_MARKET_PHOTOS)
  );
  const [dsrReports, setDsrReports] = useState<DailySalesReport[]>(() =>
    loadState('dsrs', INITIAL_DSRS)
  );

  const [adminStockDispatches, setAdminStockDispatches] = useState<AdminStockDispatch[]>(() =>
    loadState<AdminStockDispatch[]>('adminStockDispatches', INITIAL_ADMIN_STOCK_DISPATCHES)
  );

  const [adminSchemeDispatches, setAdminSchemeDispatches] = useState<AdminSchemeDispatch[]>(() =>
    loadState<AdminSchemeDispatch[]>('adminSchemeDispatches', INITIAL_ADMIN_SCHEME_DISPATCHES)
  );

  const [stockDispatchesToDistributors, setStockDispatchesToDistributors] = useState<
    StockDispatchToDistributor[]
  >(() => loadState('stockDispatches', INITIAL_STOCK_DISPATCH_TO_DISTRIBUTOR));

  const [schemeDispatchesToDistributors, setSchemeDispatchesToDistributors] = useState<
    SchemeDispatchToDistributor[]
  >(() => loadState('schemeDispatches', INITIAL_SCHEME_DISPATCH_TO_DISTRIBUTOR));

  const [stocksAllocatedToExecutives, setStocksAllocatedToExecutives] = useState<
    StockAllocatedToExecutive[]
  >(() => loadState('stocksAllocated', INITIAL_STOCK_ALLOCATED_TO_EXECUTIVES));

  const [schemesAllocatedToExecutives, setSchemesAllocatedToExecutives] = useState<
    SchemeAllocatedToExecutive[]
  >(() => loadState('schemesAllocated', INITIAL_SCHEMES_ALLOCATED_TO_EXECUTIVES));

  const [salaryStructures, setSalaryStructures] = useState<SalaryStructure[]>(() =>
    loadState('salaryStructures', INITIAL_SALARY_STRUCTURES)
  );
  const [salaryDisbursements, setSalaryDisbursements] = useState<SalaryDisbursement[]>(() =>
    loadState('salaryDisbursements', INITIAL_SALARY_DISBURSEMENTS)
  );

  const [accountLedgers, setAccountLedgers] = useState<AccountLedgerEntry[]>(() =>
    loadState('accountLedgers', INITIAL_ACCOUNT_LEDGERS)
  );
  const [mismatchAlerts, setMismatchAlerts] = useState<MismatchAlert[]>(() =>
    loadState('mismatchAlerts', INITIAL_MISMATCH_ALERTS)
  );
  const [plConfig, setPlConfig] = useState<ProfitLossCustomFormula>(() =>
    loadState('plConfig', INITIAL_PL_FORMULA_CONFIG)
  );
  const [quoteInquiries, setQuoteInquiries] = useState<ClientQuoteInquiry[]>(() =>
    loadState('quoteInquiries', INITIAL_QUOTE_INQUIRIES)
  );

  const [viewMode, setViewMode] = useState<'desktop' | 'mobile_preview'>('desktop');
  const isMobileView = viewMode === 'mobile_preview';
  const toggleMobileView = () =>
    setViewMode(prev => (prev === 'desktop' ? 'mobile_preview' : 'desktop'));

  const activeBusinessKey = currentUser.businessKey || DEFAULT_ENTERPRISE_KEY;
  const activeEnterprise =
    enterprises.find(e => e.businessKey === activeBusinessKey) || enterprises[0] || null;

  // Sync to localStorage
  useEffect(() => saveState('enterprises', enterprises), [enterprises]);
  useEffect(() => saveState('invitations', invitations), [invitations]);
  useEffect(() => saveState('users', users), [users]);
  useEffect(() => saveState('currentUser', currentUser), [currentUser]);
  useEffect(() => saveState('salesPoints', salesPoints), [salesPoints]);
  useEffect(() => saveState('products', products), [products]);
  useEffect(() => saveState('schemes', schemes), [schemes]);
  useEffect(() => saveState('attendance', attendanceRecords), [attendanceRecords]);
  useEffect(() => saveState('photos', marketPhotos), [marketPhotos]);
  useEffect(() => saveState('dsrs', dsrReports), [dsrReports]);
  useEffect(() => saveState('adminStockDispatches', adminStockDispatches), [adminStockDispatches]);
  useEffect(() => saveState('adminSchemeDispatches', adminSchemeDispatches), [adminSchemeDispatches]);
  useEffect(() => saveState('stockDispatches', stockDispatchesToDistributors), [stockDispatchesToDistributors]);
  useEffect(() => saveState('schemeDispatches', schemeDispatchesToDistributors), [schemeDispatchesToDistributors]);
  useEffect(() => saveState('stocksAllocated', stocksAllocatedToExecutives), [stocksAllocatedToExecutives]);
  useEffect(() => saveState('schemesAllocated', schemesAllocatedToExecutives), [schemesAllocatedToExecutives]);
  useEffect(() => saveState('salaryStructures', salaryStructures), [salaryStructures]);
  useEffect(() => saveState('salaryDisbursements', salaryDisbursements), [salaryDisbursements]);
  useEffect(() => saveState('accountLedgers', accountLedgers), [accountLedgers]);
  useEffect(() => saveState('mismatchAlerts', mismatchAlerts), [mismatchAlerts]);
  useEffect(() => saveState('plConfig', plConfig), [plConfig]);
  useEffect(() => saveState('quoteInquiries', quoteInquiries), [quoteInquiries]);

  // Enterprise Business Key Generator & Role Propagation Actions
  const createEnterpriseWithKey = (data: {
    enterpriseName: string;
    ownerName: string;
    email: string;
    phone: string;
    headquartersState?: string;
  }) => {
    let generatedKey = generateSecureBusinessKey(data.enterpriseName);
    while (enterprises.some(e => e.businessKey === generatedKey)) {
      generatedKey = generateSecureBusinessKey(data.enterpriseName);
    }

    const ownerId = `cnf-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];

    const newOwner: User = {
      id: ownerId,
      name: data.ownerName.trim(),
      email: data.email.trim().toLowerCase(),
      role: 'super_admin',
      phone: data.phone.trim(),
      state: data.headquartersState?.trim() || 'National HQ (C&F)',
      status: 'active',
      joinedDate: today,
      businessKey: generatedKey
    };

    const newEnterprise: EnterpriseWorkspace = {
      id: `ent-${Date.now()}`,
      enterpriseName: data.enterpriseName.trim(),
      businessKey: generatedKey,
      ownerUserId: ownerId,
      ownerName: newOwner.name,
      ownerEmail: newOwner.email,
      ownerPhone: newOwner.phone,
      headquartersState: newOwner.state || 'National HQ (C&F)',
      createdAt: today,
      status: 'active',
      tierLimits: {
        maxAdmins: 36,
        maxDistributors: 250,
        maxExecutives: 2500
      }
    };

    setEnterprises(prev => [newEnterprise, ...prev]);
    setUsers(prev => [newOwner, ...prev]);
    setCurrentUser(newOwner);
    setActivePage('app');
    showToast(`Enterprise "${newEnterprise.enterpriseName}" created! Business Key: ${generatedKey}`);

    return { enterprise: newEnterprise, user: newOwner, businessKey: generatedKey };
  };

  const registerUserWithBusinessKey = (data: {
    businessKey: string;
    role: UserRole;
    name: string;
    email: string;
    phone: string;
    state?: string;
    assignedArea?: string;
    parentUserId?: string;
    inviteCode?: string;
  }): { success: boolean; message: string; user?: User } => {
    const normalizedKey = normalizeBusinessKey(data.businessKey);
    if (!isValidBusinessKeyFormat(normalizedKey)) {
      return {
        success: false,
        message: 'Invalid Business Connectivity Key format or checksum. Verify the key provided by your enterprise.'
      };
    }

    const enterprise = enterprises.find(e => e.businessKey === normalizedKey);
    if (!enterprise) {
      return {
        success: false,
        message: 'No active enterprise workspace matches this Business Connectivity Key.'
      };
    }
    if (enterprise.status !== 'active') {
      return {
        success: false,
        message: 'This enterprise Business Key is currently suspended.'
      };
    }

    const cleanEmail = data.email.trim().toLowerCase();
    if (users.some(u => u.email.toLowerCase() === cleanEmail && u.businessKey === normalizedKey)) {
      return {
        success: false,
        message: 'An account with this email is already registered under this Business Key.'
      };
    }

    const cleanInviteCode = data.inviteCode?.trim().toUpperCase();
    const matchedInvite = cleanInviteCode
      ? invitations.find(
          inv =>
            inv.inviteCode.toUpperCase() === cleanInviteCode &&
            inv.businessKey === normalizedKey &&
            inv.status === 'pending'
        )
      : undefined;

    if (cleanInviteCode && !matchedInvite) {
      return {
        success: false,
        message: 'Invite code is invalid, already used, or does not belong to this Business Key.'
      };
    }

    if (matchedInvite && matchedInvite.targetRole !== data.role) {
      return {
        success: false,
        message: `Invite code ${matchedInvite.inviteCode} is issued for ${matchedInvite.targetRole.replace('_', ' ')} role.`
      };
    }

    // Resolve hierarchical parent linkage inside the same Business Key
    const enterpriseUsers = users.filter(u => u.businessKey === normalizedKey);
    let resolvedParentId = matchedInvite?.parentUserId || data.parentUserId;

    if (data.role === 'admin' && !resolvedParentId) {
      resolvedParentId = enterprise.ownerUserId || enterpriseUsers.find(u => u.role === 'super_admin')?.id;
    } else if (data.role === 'distributor' && !resolvedParentId) {
      resolvedParentId = enterpriseUsers.find(u => u.role === 'admin')?.id || enterprise.ownerUserId;
    } else if (data.role === 'sales_executive' && !resolvedParentId) {
      resolvedParentId = enterpriseUsers.find(u => u.role === 'distributor')?.id;
      if (!resolvedParentId) {
        return {
          success: false,
          message: 'No Regional Distributor is registered under this Business Key yet. Ask your Distributor to onboard first.'
        };
      }
    }

    const newId =
      data.role === 'super_admin'
        ? `cnf-${Date.now()}`
        : data.role === 'admin'
        ? `user-admin-${Date.now()}`
        : data.role === 'distributor'
        ? `dist-${Date.now()}`
        : `exec-${Date.now()}`;

    const today = new Date().toISOString().split('T')[0];
    const newUser: User = {
      id: newId,
      name: data.name.trim(),
      email: cleanEmail,
      role: data.role,
      phone: data.phone.trim(),
      whatsappNo: data.phone.trim(),
      state: data.state?.trim() || matchedInvite?.state || enterprise.headquartersState,
      assignedArea: data.assignedArea?.trim() || matchedInvite?.assignedArea || 'Assigned Territory',
      appointmentDate: today,
      joinedDate: today,
      status: 'active',
      businessKey: normalizedKey,
      parentUserId: resolvedParentId,
      invitedByUserId: matchedInvite?.invitedByUserId || resolvedParentId,
      adminId: data.role === 'distributor' ? resolvedParentId : undefined,
      distributorId: data.role === 'sales_executive' ? resolvedParentId : undefined,
      salaryMonthly: data.role === 'admin' ? 60000 : undefined,
      salaryGiven: data.role === 'admin' ? 0 : undefined,
      salaryStatus: data.role === 'admin' ? 'pending' : undefined,
      amountInvested: data.role === 'admin' ? 0 : undefined,
      amountCredited: data.role === 'admin' ? 0 : undefined,
      attendanceStatus: 'present'
    };

    setUsers(prev => [...prev, newUser]);

    if (data.role === 'distributor') {
      const areaName = newUser.assignedArea || 'Primary Market Territory';
      setSalesPoints(prev => [
        ...prev,
        {
          id: `sp-${Date.now()}`,
          name: areaName,
          code: `SP-${Date.now().toString().slice(-4)}`,
          city: newUser.state || 'Zone HQ',
          zone: areaName,
          distributorId: newId,
          retailerCount: 30,
          assignedExecutiveIds: []
        }
      ]);
    }

    if (matchedInvite) {
      setInvitations(prev =>
        prev.map(inv =>
          inv.id === matchedInvite.id
            ? { ...inv, status: 'accepted', acceptedAt: today, acceptedUserId: newId }
            : inv
        )
      );
    }

    setCurrentUser(newUser);
    setActivePage('app');
    showToast(`Connected to ${enterprise.enterpriseName} under key ${normalizedKey}!`);
    return {
      success: true,
      message: `Account registered and hierarchically linked under ${enterprise.enterpriseName}.`,
      user: newUser
    };
  };

  const createRoleInvitation = (data: {
    targetRole: UserRole;
    inviteeName: string;
    inviteeEmail: string;
    inviteePhone: string;
    state?: string;
    assignedArea?: string;
    parentUserId?: string;
  }): RoleInvitation => {
    const key = currentUser.businessKey || DEFAULT_ENTERPRISE_KEY;
    const entName = activeEnterprise?.enterpriseName || 'DistriSync Enterprise';
    const newInvite: RoleInvitation = {
      id: `inv-${Date.now()}`,
      inviteCode: generateInviteCode(data.targetRole),
      businessKey: key,
      enterpriseName: entName,
      targetRole: data.targetRole,
      invitedByUserId: currentUser.id,
      invitedByName: currentUser.name,
      invitedByRole: currentUser.role,
      parentUserId: data.parentUserId || currentUser.id,
      inviteeName: data.inviteeName.trim(),
      inviteeEmail: data.inviteeEmail.trim().toLowerCase(),
      inviteePhone: data.inviteePhone.trim(),
      state: data.state?.trim(),
      assignedArea: data.assignedArea?.trim(),
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setInvitations(prev => [newInvite, ...prev]);
    showToast(`Invitation ${newInvite.inviteCode} issued for ${newInvite.inviteeName} under key ${key}`);
    return newInvite;
  };

  const revokeRoleInvitation = (inviteId: string) => {
    setInvitations(prev =>
      prev.map(inv => (inv.id === inviteId ? { ...inv, status: 'revoked' } : inv))
    );
    showToast('Role invitation revoked.');
  };

  const assignLowerRoleDirectly = (data: {
    targetRole: UserRole;
    name: string;
    email: string;
    phone: string;
    state?: string;
    assignedArea?: string;
    parentUserId?: string;
  }): User => {
    const key = currentUser.businessKey || DEFAULT_ENTERPRISE_KEY;
    const parentId = data.parentUserId || currentUser.id;
    const today = new Date().toISOString().split('T')[0];
    const newId =
      data.targetRole === 'admin'
        ? `user-admin-${Date.now()}`
        : data.targetRole === 'distributor'
        ? `dist-${Date.now()}`
        : `exec-${Date.now()}`;

    const newUser: User = {
      id: newId,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.targetRole,
      phone: data.phone.trim(),
      whatsappNo: data.phone.trim(),
      state: data.state?.trim() || currentUser.state || 'Assigned State',
      assignedArea: data.assignedArea?.trim() || data.state?.trim() || 'Assigned Territory',
      appointmentDate: today,
      joinedDate: today,
      status: 'active',
      businessKey: key,
      parentUserId: parentId,
      invitedByUserId: currentUser.id,
      adminId: data.targetRole === 'distributor' ? parentId : undefined,
      distributorId: data.targetRole === 'sales_executive' ? parentId : undefined,
      salaryMonthly: data.targetRole === 'admin' ? 60000 : undefined,
      salaryGiven: data.targetRole === 'admin' ? 0 : undefined,
      salaryStatus: data.targetRole === 'admin' ? 'pending' : undefined,
      amountInvested: data.targetRole === 'admin' ? 0 : undefined,
      amountCredited: data.targetRole === 'admin' ? 0 : undefined,
      attendanceStatus: 'present'
    };

    setUsers(prev => [...prev, newUser]);

    if (data.targetRole === 'distributor') {
      setSalesPoints(prev => [
        ...prev,
        {
          id: `sp-${Date.now()}`,
          name: newUser.assignedArea || 'Primary Sales Territory',
          code: `SP-${Date.now().toString().slice(-4)}`,
          city: newUser.state || 'Regional Hub',
          zone: newUser.assignedArea || 'Active Zone',
          distributorId: newId,
          retailerCount: 30,
          assignedExecutiveIds: []
        }
      ]);
    }

    showToast(`${newUser.name} provisioned & linked under Business Key ${key}!`);
    return newUser;
  };

  const regenerateEnterpriseKey = (enterpriseId: string): string | null => {
    const target = enterprises.find(e => e.id === enterpriseId);
    if (!target) return null;

    const oldKey = target.businessKey;
    const newKey = generateSecureBusinessKey(target.enterpriseName);

    setEnterprises(prev =>
      prev.map(e => (e.id === enterpriseId ? { ...e, businessKey: newKey } : e))
    );
    setUsers(prev =>
      prev.map(u => (u.businessKey === oldKey ? { ...u, businessKey: newKey } : u))
    );
    setInvitations(prev =>
      prev.map(inv => (inv.businessKey === oldKey ? { ...inv, businessKey: newKey } : inv))
    );
    if (currentUser.businessKey === oldKey) {
      setCurrentUser(prev => ({ ...prev, businessKey: newKey }));
    }
    showToast(`Business Connectivity Key rotated to ${newKey} across all linked tiers!`);
    return newKey;
  };

  // Role switching
  const switchUserRole = (role: UserRole, specificUserId?: string) => {
    if (specificUserId) {
      const found = users.find(u => u.id === specificUserId);
      if (found) {
        setCurrentUser(found);
        setActivePage('app');
        showToast(`Switched active profile to ${found.name} (${role.replace('_', ' ')})`);
        return;
      }
    }
    const foundRoleUser = users.find(u => u.role === role);
    if (foundRoleUser) {
      setCurrentUser(foundRoleUser);
      setActivePage('app');
      showToast(`Switched active role to ${foundRoleUser.name} (${role.replace('_', ' ')})`);
      return;
    }

    // Transient empty-tier workspace view (does not add any test user to the database)
    const roleTitles: Record<UserRole, string> = {
      super_admin: 'C&F Master Command',
      admin: 'Super Distributor Panel',
      distributor: 'Regional Distributor Panel',
      sales_executive: 'Sales Executive Panel'
    };
    const transientProfile: User = {
      id: `unassigned-${role}`,
      name: roleTitles[role],
      email: '',
      role,
      phone: '',
      status: 'active',
      joinedDate: new Date().toISOString().split('T')[0],
      businessKey: activeBusinessKey
    };
    setCurrentUser(transientProfile);
    setActivePage('app');
    showToast(`No ${role.replace('_', ' ')} registered yet. Onboard or invite accounts under Business Key ${activeBusinessKey}.`);
  };

  const [targetDashboardTab, setTargetDashboardTab] = useState<string | null>(null);

  // Direct 1-Click Panel Launch
  const openPanelDirectly = (role: UserRole, targetTab?: string, specificUserId?: string) => {
    if (targetTab) {
      setTargetDashboardTab(targetTab);
    }
    switchUserRole(role, specificUserId);
    setActivePage('app');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Password Verification for Panels Page: Panelname@1234
  const unlockPanelWithPassword = (
    panelKey: 'super_admin' | 'admin' | 'distributor' | 'sales_executive',
    passwordInput: string,
    specificUserId?: string
  ): { success: boolean; message: string } => {
    const cleanInput = passwordInput.trim();
    const cleanLower = cleanInput.toLowerCase();

    const panelNames: Record<string, string[]> = {
      super_admin: ['superadmin@1234', 'super admin@1234', 'superadmin', 'panelname@1234'],
      admin: ['admin@1234', 'admin', 'superdistributor@1234', 'panelname@1234'],
      distributor: ['distributor@1234', 'distributor', 'panelname@1234'],
      sales_executive: ['salesexecutive@1234', 'sales@1234', 'executive@1234', 'panelname@1234']
    };

    const validPasswords = panelNames[panelKey] || ['panelname@1234'];
    const isValid =
      validPasswords.includes(cleanLower) ||
      cleanLower === 'panelname@1234' ||
      cleanLower === 'admin@1234' ||
      cleanLower === '1234' ||
      cleanLower === `${panelKey.replace('_', '')}@1234`;

    if (isValid) {
      switchUserRole(panelKey, specificUserId);
      setActivePage('app');
      return { success: true, message: `Access Granted! Unlocked ${panelKey.replace('_', ' ').toUpperCase()} Panel.` };
    }

    return {
      success: false,
      message: `Invalid Password. Expected format: "${panelKey.replace('_', '')}@1234" (e.g. Superadmin@1234, Admin@1234, Distributor@1234, Salesexecutive@1234)`
    };
  };

  const login = (email: string, _pass: string): boolean => {
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setCurrentUser(found);
      setActivePage('app');
      showToast(`Welcome back, ${found.name}!`);
      return true;
    }
    return false;
  };

  const logout = () => {
    setActivePage('home');
    showToast('Logged out to Home Portal.');
  };

  // State Admin Operations (Super Admin -> State/C&F Admin)
  const addAdmin = (adminData: Partial<User>) => {
    const newId = `user-admin-${Date.now()}`;
    const newAdmin: User = {
      id: newId,
      name: adminData.name || 'New State Admin',
      email: adminData.email || `admin-${newId}@distrisync.io`,
      role: 'admin',
      phone: adminData.phone || '+91 98000 00000',
      whatsappNo: adminData.whatsappNo || adminData.phone || '+91 98000 00000',
      aadhaarNo: adminData.aadhaarNo || '',
      panNo: adminData.panNo || '',
      state: adminData.state || 'New State / C&F Hub',
      appointmentDate: adminData.appointmentDate || new Date().toISOString().split('T')[0],
      salaryMonthly: adminData.salaryMonthly || 60000,
      salaryGiven: adminData.salaryGiven || 60000,
      salaryStatus: adminData.salaryStatus || 'paid',
      amountInvested: adminData.amountInvested || 500000,
      amountCredited: adminData.amountCredited || 450000,
      attendanceStatus: adminData.attendanceStatus || 'present',
      attendanceDaysPresent: adminData.attendanceDaysPresent || 25,
      attendanceTotalDays: adminData.attendanceTotalDays || 26,
      status: 'active',
      joinedDate: new Date().toISOString().split('T')[0],
      businessKey: adminData.businessKey || activeBusinessKey,
      parentUserId: adminData.parentUserId || currentUser.id,
      invitedByUserId: currentUser.id
    };

    setUsers(prev => [...prev, newAdmin]);
    showToast(`State Admin ${newAdmin.name} appointed for ${newAdmin.state}!`);
  };

  const updateAdmin = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, ...updates } : u)));
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, ...updates }));
    }
    showToast('State Admin profile updated successfully!');
  };

  const deleteAdmin = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    showToast('State Admin removed from directory.');
  };

  const dispatchStockToAdmin = (dispatch: Omit<AdminStockDispatch, 'id' | 'dispatchNo'>) => {
    const newDispatch: AdminStockDispatch = {
      ...dispatch,
      id: `adm-stk-${Date.now()}`,
      dispatchNo: `DISP-HQ-${Date.now().toString().slice(-6)}`
    };
    setAdminStockDispatches(prev => [newDispatch, ...prev]);

    // Super Admin Ledger entry for stock investment
    addAccountLedgerEntry({
      entityType: 'super_admin',
      entityId: 'super-admin',
      referenceId: newDispatch.dispatchNo,
      date: newDispatch.dispatchedDate,
      category: 'product_purchase',
      description: `Dispatched ${newDispatch.baggageCount} ${newDispatch.baggageType} (${newDispatch.totalUnits} units) of ${newDispatch.productName} to Admin ${newDispatch.adminName} (${newDispatch.state})`,
      type: 'outgoing',
      amount: newDispatch.totalCostValue,
      balanceAfter: 2500000 - newDispatch.totalCostValue,
      status: 'completed'
    });

    showToast(`Dispatched ${newDispatch.baggageCount} ${newDispatch.baggageType} to State Admin ${newDispatch.adminName}!`);
  };

  const updateAdminStockDispatchStatus = (id: string, status: AdminStockDispatch['status']) => {
    setAdminStockDispatches(prev =>
      prev.map(d => (d.id === id ? { ...d, status } : d))
    );
    showToast(`State stock dispatch status updated to "${status.toUpperCase()}"!`);
  };

  const dispatchSchemeToAdmin = (schemeDispatch: Omit<AdminSchemeDispatch, 'id' | 'dispatchNo'>) => {
    const newSchemeDispatch: AdminSchemeDispatch = {
      ...schemeDispatch,
      id: `adm-sch-${Date.now()}`,
      dispatchNo: `SCH-HQ-${Date.now().toString().slice(-6)}`
    };
    setAdminSchemeDispatches(prev => [newSchemeDispatch, ...prev]);
    showToast(`Allocated promotional scheme baggage to State Admin ${newSchemeDispatch.adminName}!`);
  };

  const updateAdminAttendance = (adminId: string, status: 'present' | 'absent' | 'on_leave') => {
    setUsers(prev =>
      prev.map(u => (u.id === adminId ? { ...u, attendanceStatus: status } : u))
    );
    showToast(`Updated attendance status to ${status.toUpperCase()} for State Admin`);
  };

  const updateAdminFinancials = (
    adminId: string,
    invested: number,
    credited: number,
    salaryMonthly?: number,
    salaryGiven?: number
  ) => {
    setUsers(prev =>
      prev.map(u =>
        u.id === adminId
          ? {
              ...u,
              amountInvested: invested,
              amountCredited: credited,
              ...(salaryMonthly !== undefined ? { salaryMonthly } : {}),
              ...(salaryGiven !== undefined ? { salaryGiven } : {})
            }
          : u
      )
    );
    showToast('State Admin financial metrics & investment accounts updated!');
  };

  // Distributor Operations
  const addDistributor = (distributorData: Partial<User>, salesPointNames: string[]) => {
    const newId = `dist-${Date.now()}`;
    const newDistributor: User = {
      id: newId,
      name: distributorData.name || 'New Distributor Hub',
      email: distributorData.email || `distributor-${newId}@distrisync.io`,
      role: 'distributor',
      phone: distributorData.phone || '+91 99999 00000',
      assignedArea: distributorData.assignedArea || 'Assigned Territory',
      status: 'active',
      joinedDate: new Date().toISOString().split('T')[0],
      businessKey: distributorData.businessKey || activeBusinessKey,
      adminId: distributorData.adminId || (currentUser.role === 'admin' ? currentUser.id : currentUser.id),
      parentUserId: distributorData.parentUserId || currentUser.id,
      invitedByUserId: currentUser.id
    };

    const newSalesPoints: SalesPointArea[] = salesPointNames.map((spName, idx) => ({
      id: `sp-${Date.now()}-${idx}`,
      name: spName,
      code: `SP-NEW-${idx + 1}`,
      city: distributorData.assignedArea || 'City Area',
      zone: 'Active Territory',
      distributorId: newId,
      retailerCount: 25,
      assignedExecutiveIds: []
    }));

    setUsers(prev => [...prev, newDistributor]);
    setSalesPoints(prev => [...prev, ...newSalesPoints]);
    showToast(`Distributor ${newDistributor.name} registered with ${newSalesPoints.length} sales points!`);
  };

  const updateDistributor = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, ...updates } : u)));
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, ...updates }));
    }
    showToast('Distributor details updated successfully!');
  };

  const deleteDistributor = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    setSalesPoints(prev => prev.filter(sp => sp.distributorId !== id));
    showToast('Distributor removed from system directory.');
  };

  // Sales Executive Operations
  const addSalesExecutive = (execData: Partial<User>, salaryData?: Partial<SalaryStructure>) => {
    const newId = `exec-${Date.now()}`;
    const newExec: User = {
      id: newId,
      name: execData.name || 'New Sales Executive',
      email: execData.email || `exec-${newId}@sales.io`,
      role: 'sales_executive',
      phone: execData.phone || '+91 98000 12345',
      distributorId: execData.distributorId,
      assignedArea: execData.assignedArea || 'Field Route',
      salesPointId: execData.salesPointId,
      status: 'active',
      joinedDate: new Date().toISOString().split('T')[0],
      businessKey: execData.businessKey || activeBusinessKey,
      parentUserId: execData.parentUserId || execData.distributorId || currentUser.id,
      invitedByUserId: currentUser.id
    };

    setUsers(prev => [...prev, newExec]);

    if (newExec.salesPointId) {
      setSalesPoints(prev =>
        prev.map(sp =>
          sp.id === newExec.salesPointId
            ? { ...sp, assignedExecutiveIds: [...sp.assignedExecutiveIds, newId] }
            : sp
        )
      );
    }

    if (salaryData) {
      const newSalary: SalaryStructure = {
        id: `sal-struct-${newId}`,
        executiveId: newId,
        distributorId: newExec.distributorId || currentUser.id,
        baseSalaryMonthly: salaryData.baseSalaryMonthly || 22000,
        dailyAllowance: salaryData.dailyAllowance || 300,
        travelAllowanceMonthly: salaryData.travelAllowanceMonthly || 4000,
        salesTargetMonthly: salaryData.salesTargetMonthly || 100000,
        commissionPercentage: salaryData.commissionPercentage || 3.0,
        pfDeductionMonthly: salaryData.pfDeductionMonthly || 1600,
        taxDeductionMonthly: salaryData.taxDeductionMonthly || 500,
        effectiveFrom: new Date().toISOString().split('T')[0]
      };
      setSalaryStructures(prev => [...prev, newSalary]);
    }
    showToast(`Sales executive ${newExec.name} onboarded!`);
  };

  const updateSalesExecutive = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, ...updates } : u)));
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, ...updates }));
    }
    showToast('Sales executive profile updated!');
  };

  const deleteSalesExecutive = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    setStocksAllocatedToExecutives(prev => prev.filter(s => s.executiveId !== id));
    setSchemesAllocatedToExecutives(prev => prev.filter(s => s.executiveId !== id));
    showToast('Sales executive removed.');
  };

  // Sales Point Operations
  const addSalesPointArea = (area: Partial<SalesPointArea>) => {
    const newArea: SalesPointArea = {
      id: `sp-${Date.now()}`,
      name: area.name || 'New Market Route',
      code: area.code || `SP-${Date.now().toString().slice(-4)}`,
      city: area.city || '',
      zone: area.zone || '',
      distributorId: area.distributorId || currentUser.id,
      retailerCount: area.retailerCount || 20,
      assignedExecutiveIds: area.assignedExecutiveIds || []
    };
    setSalesPoints(prev => [...prev, newArea]);
    showToast(`Sales point ${newArea.name} created!`);
  };

  const updateSalesPointArea = (id: string, updates: Partial<SalesPointArea>) => {
    setSalesPoints(prev => prev.map(sp => (sp.id === id ? { ...sp, ...updates } : sp)));
    showToast('Sales point updated!');
  };

  // Stock & Scheme Dispatches from Admin to Distributor
  const dispatchStockToDistributor = (dispatch: Omit<StockDispatchToDistributor, 'id' | 'dispatchNo'>) => {
    const newDispatch: StockDispatchToDistributor = {
      ...dispatch,
      id: `disp-adm-${Date.now()}`,
      dispatchNo: `DISP-ADM-${Date.now().toString().slice(-6)}`
    };
    setStockDispatchesToDistributors(prev => [newDispatch, ...prev]);

    // Super Admin Ledger entry
    addAccountLedgerEntry({
      entityType: 'super_admin',
      entityId: 'super-admin',
      referenceId: newDispatch.dispatchNo,
      date: newDispatch.dispatchedDate,
      category: 'product_purchase',
      description: `Stock dispatched to ${newDispatch.distributorName}: ${newDispatch.quantity} units of ${newDispatch.productName}`,
      type: 'outgoing',
      amount: newDispatch.totalValue,
      balanceAfter: 2000000 - newDispatch.totalValue,
      status: 'completed'
    });
    showToast(`Dispatched ${newDispatch.quantity} units to ${newDispatch.distributorName}!`);
  };

  const updateStockDispatchStatus = (
    id: string,
    status: StockDispatchToDistributor['status'],
    receivedQty?: number,
    reason?: string
  ) => {
    setStockDispatchesToDistributors(prev =>
      prev.map(d => {
        if (d.id === id) {
          const updated = {
            ...d,
            status,
            receivedQuantity: receivedQty ?? d.quantity,
            mismatchReason: reason ?? d.mismatchReason
          };

          // Generate Mismatch Alert if received is less than sent
          if (status === 'partially_received' && receivedQty && receivedQty < d.quantity) {
            const diff = d.quantity - receivedQty;
            addMismatchAlert({
              alertType: 'stock_discrepancy',
              severity: 'high',
              title: `Stock Discrepancy at ${d.distributorName}`,
              description: `Dispatched ${d.quantity} units of ${d.productName}, but received ${receivedQty} units. Variance: -${diff} units. Reason: ${reason || 'Damage or transit loss'}.`,
              distributorId: d.distributorId,
              distributorName: d.distributorName,
              discrepancyValue: `-${diff} Units (₹${diff * d.unitCost} Cost)`,
              status: 'unresolved'
            });
          }
          return updated;
        }
        return d;
      })
    );
    showToast(`Dispatch status updated to "${status.replace('_', ' ')}"!`);
  };

  const dispatchSchemeToDistributor = (schemeDispatch: Omit<SchemeDispatchToDistributor, 'id' | 'dispatchNo'>) => {
    const newSchemeDispatch: SchemeDispatchToDistributor = {
      ...schemeDispatch,
      id: `sch-disp-${Date.now()}`,
      dispatchNo: `SCH-DISP-${Date.now().toString().slice(-6)}`
    };
    setSchemeDispatchesToDistributors(prev => [newSchemeDispatch, ...prev]);
    showToast(`Promotional scheme ${newSchemeDispatch.schemeName} allocated to distributor!`);
  };

  // Allocations from Distributor to Executive
  const allocateStockToExecutive = (stockAlloc: Omit<StockAllocatedToExecutive, 'id' | 'lastUpdated'>) => {
    const nowStr = new Date().toLocaleString();
    const existing = stocksAllocatedToExecutives.find(
      s => s.executiveId === stockAlloc.executiveId && s.productId === stockAlloc.productId
    );

    if (existing) {
      setStocksAllocatedToExecutives(prev =>
        prev.map(s =>
          s.id === existing.id
            ? {
                ...s,
                quantityIssued: s.quantityIssued + stockAlloc.quantityIssued,
                currentStockInHand: s.currentStockInHand + stockAlloc.quantityIssued,
                lastUpdated: nowStr
              }
            : s
        )
      );
    } else {
      const newStockAlloc: StockAllocatedToExecutive = {
        ...stockAlloc,
        id: `stk-exec-${Date.now()}`,
        lastUpdated: nowStr
      };
      setStocksAllocatedToExecutives(prev => [newStockAlloc, ...prev]);
    }
    showToast(`Stock handed over to ${stockAlloc.executiveName}!`);
  };

  const allocateSchemeToExecutive = (schemeAlloc: Omit<SchemeAllocatedToExecutive, 'id'>) => {
    const existing = schemesAllocatedToExecutives.find(
      s => s.executiveId === schemeAlloc.executiveId && s.schemeId === schemeAlloc.schemeId
    );

    if (existing) {
      setSchemesAllocatedToExecutives(prev =>
        prev.map(s =>
          s.id === existing.id
            ? {
                ...s,
                quantityUnits: s.quantityUnits + schemeAlloc.quantityUnits,
                remainingUnits: s.remainingUnits + schemeAlloc.quantityUnits
              }
            : s
        )
      );
    } else {
      const newSchemeAlloc: SchemeAllocatedToExecutive = {
        ...schemeAlloc,
        id: `sch-exec-${Date.now()}`
      };
      setSchemesAllocatedToExecutives(prev => [newSchemeAlloc, ...prev]);
    }
    showToast(`Scheme units allocated to executive!`);
  };

  // Attendance & Photos
  const markAttendance = (record: Omit<AttendanceRecord, 'id'>) => {
    const newRecord: AttendanceRecord = {
      ...record,
      id: `att-${Date.now()}`
    };
    setAttendanceRecords(prev => [newRecord, ...prev]);
    showToast(`Attendance check-in logged with GPS & selfie verification!`);
  };

  const uploadMarketPhoto = (photo: Omit<MarketVisitPhoto, 'id' | 'timestamp'>) => {
    const newPhoto: MarketVisitPhoto = {
      ...photo,
      id: `photo-${Date.now()}`,
      timestamp: new Date().toLocaleString()
    };
    setMarketPhotos(prev => [newPhoto, ...prev]);
    showToast('Market visit photo uploaded with timestamp & geo-tag!');
  };

  // DSR Submission
  const submitDsrReport = (dsr: Omit<DailySalesReport, 'id' | 'reportNumber'>) => {
    const reportNum = `DSR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;
    const newDsr: DailySalesReport = {
      ...dsr,
      id: `dsr-${Date.now()}`,
      reportNumber: reportNum
    };

    setDsrReports(prev => [newDsr, ...prev]);

    // Deduct stock in hand for sales executive
    dsr.items.forEach(item => {
      setStocksAllocatedToExecutives(prev =>
        prev.map(stk => {
          if (stk.executiveId === dsr.executiveId && stk.productId === item.productId) {
            const newSold = stk.quantitySold + item.quantity;
            const newHand = Math.max(0, stk.currentStockInHand - item.quantity);
            return {
              ...stk,
              quantitySold: newSold,
              currentStockInHand: newHand,
              lastUpdated: new Date().toLocaleString()
            };
          }
          return stk;
        })
      );

      // Deduct scheme usage if applicable
      if (item.schemeId) {
        setSchemesAllocatedToExecutives(prev =>
          prev.map(sch => {
            if (sch.executiveId === dsr.executiveId && sch.schemeId === item.schemeId) {
              const freeUnitsCount = Math.floor(item.quantity / 10) || 1;
              return {
                ...sch,
                distributedUnits: sch.distributedUnits + freeUnitsCount,
                remainingUnits: Math.max(0, sch.remainingUnits - freeUnitsCount)
              };
            }
            return sch;
          })
        );
      }
    });

    // Ledger Entry for cash collection
    if (newDsr.cashCollected > 0) {
      addAccountLedgerEntry({
        entityType: 'distributor',
        entityId: newDsr.distributorId,
        referenceId: newDsr.reportNumber,
        date: newDsr.date,
        category: 'executive_collection',
        description: `DSR Retail Collection from ${newDsr.shopName} by ${newDsr.executiveName}`,
        type: 'incoming',
        amount: newDsr.cashCollected,
        balanceAfter: 500000 + newDsr.cashCollected,
        status: 'completed'
      });
    }

    // Trigger mismatch alert if credit balance is unusual
    if (newDsr.balanceDue > 5000) {
      addMismatchAlert({
        alertType: 'cash_mismatch',
        severity: 'medium',
        title: `High Credit Balance at ${newDsr.shopName}`,
        description: `Executive ${newDsr.executiveName} logged order worth ₹${newDsr.grandTotal} with pending balance of ₹${newDsr.balanceDue}.`,
        distributorId: newDsr.distributorId,
        distributorName: newDsr.distributorName,
        executiveId: newDsr.executiveId,
        executiveName: newDsr.executiveName,
        salesPoint: newDsr.salesPointArea,
        discrepancyValue: `₹${newDsr.balanceDue} Uncollected Due`,
        status: 'unresolved'
      });
    }
    showToast(`DSR ${newDsr.reportNumber} submitted successfully! Stock adjusted.`);
  };

  // Salary & Payroll
  const setSalaryStructure = (salary: SalaryStructure) => {
    setSalaryStructures(prev => {
      const idx = prev.findIndex(s => s.executiveId === salary.executiveId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = salary;
        return copy;
      }
      return [...prev, salary];
    });
    showToast('Salary structure updated and saved!');
  };

  const updateSalaryDisbursementStatus = (
    id: string,
    status: SalaryDisbursement['creditStatus'],
    creditDate?: string,
    ref?: string
  ) => {
    setSalaryDisbursements(prev =>
      prev.map(s => {
        if (s.id === id) {
          const updated = {
            ...s,
            creditStatus: status,
            creditDate: creditDate || (status === 'credited' ? new Date().toISOString().split('T')[0] : s.creditDate),
            paymentReference: ref || s.paymentReference
          };

          if (status === 'credited') {
            addAccountLedgerEntry({
              entityType: 'distributor',
              entityId: s.distributorId,
              referenceId: s.slipNumber,
              date: new Date().toISOString().split('T')[0],
              category: 'salary_payout',
              description: `Salary disbursed to ${s.executiveName} for ${s.month} (${s.paymentReference || 'IMPS/NEFT'})`,
              type: 'outgoing',
              amount: s.netPayable,
              balanceAfter: 450000 - s.netPayable,
              status: 'completed'
            });
          }
          return updated;
        }
        return s;
      })
    );
    showToast(`Salary status updated to "${status.toUpperCase()}"!`);
  };

  const generateMonthlySalaryDisbursements = (month: string, year: number) => {
    const execs = users.filter(u => u.role === 'sales_executive');
    const newSlips: SalaryDisbursement[] = execs.map(exec => {
      const struct = salaryStructures.find(s => s.executiveId === exec.id) || {
        baseSalaryMonthly: 22000,
        dailyAllowance: 300,
        travelAllowanceMonthly: 4000,
        salesTargetMonthly: 100000,
        commissionPercentage: 3.0,
        pfDeductionMonthly: 1600,
        taxDeductionMonthly: 500
      };

      const execDsrs = dsrReports.filter(d => d.executiveId === exec.id && d.date.startsWith(month));
      const totalSales = execDsrs.reduce((acc, d) => acc + d.grandTotal, 0) || Math.floor(struct.salesTargetMonthly * 0.95);

      const execAtt = attendanceRecords.filter(a => a.executiveId === exec.id && a.date.startsWith(month));
      const presentDays = execAtt.length > 0 ? execAtt.length : 24;
      const workingDays = 26;

      const totalDA = presentDays * struct.dailyAllowance;
      const incentive = totalSales >= struct.salesTargetMonthly
        ? Math.round((totalSales * struct.commissionPercentage) / 100)
        : 0;

      const gross = struct.baseSalaryMonthly + totalDA + struct.travelAllowanceMonthly + incentive;
      const deductions = struct.pfDeductionMonthly + struct.taxDeductionMonthly;
      const net = gross - deductions;

      return {
        id: `sal-disb-${month}-${exec.id}`,
        slipNumber: `PAY-${month.replace('-', '')}-${exec.id.slice(-3)}`,
        executiveId: exec.id,
        executiveName: exec.name,
        distributorId: exec.distributorId || currentUser.id,
        month,
        year,
        baseSalary: struct.baseSalaryMonthly,
        workingDays,
        presentDays,
        totalDailyAllowance: totalDA,
        travelAllowance: struct.travelAllowanceMonthly,
        achievedSales: totalSales,
        targetSales: struct.salesTargetMonthly,
        incentiveAmount: incentive,
        grossSalary: gross,
        totalDeductions: deductions,
        netPayable: net,
        creditStatus: 'pending'
      };
    });

    setSalaryDisbursements(prev => {
      const filtered = prev.filter(s => s.month !== month);
      return [...filtered, ...newSlips];
    });
    showToast(`Generated ${newSlips.length} payroll salary slips for ${month}!`);
  };

  // Mismatch Alerts
  const resolveMismatchAlert = (alertId: string, notes?: string) => {
    setMismatchAlerts(prev =>
      prev.map(a =>
        a.id === alertId
          ? {
              ...a,
              status: 'resolved',
              resolutionNotes: notes || 'Resolved and verified by system administration.'
            }
          : a
      )
    );
    showToast('Discrepancy alert marked as RESOLVED.');
  };

  const addMismatchAlert = (alert: Omit<MismatchAlert, 'id' | 'timestamp'>) => {
    const newAlert: MismatchAlert = {
      ...alert,
      id: `alert-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      status: 'unresolved'
    };
    setMismatchAlerts(prev => [newAlert, ...prev]);
  };

  // Financial P&L Formula
  const updatePlFormulaConfig = (config: Partial<ProfitLossCustomFormula>) => {
    setPlConfig(prev => ({ ...prev, ...config }));
    showToast('Profit & Loss master formula variables updated and saved!');
  };

  const addAccountLedgerEntry = (entry: Omit<AccountLedgerEntry, 'id'>) => {
    const newEntry: AccountLedgerEntry = {
      ...entry,
      id: `ledg-${Date.now()}`
    };
    setAccountLedgers(prev => [newEntry, ...prev]);
  };

  // Product & Scheme Operations with Warehouse Stock Tracking
  const addProduct = (prodData: Partial<Product>) => {
    const newId = `prod-${Date.now()}`;
    const newProduct: Product = {
      id: newId,
      name: prodData.name || 'New FMCG Product',
      sku: prodData.sku || `SKU-${Date.now().toString().slice(-4)}`,
      category: prodData.category || 'General FMCG',
      unitPrice: prodData.unitPrice || prodData.mrp || 100,
      costPrice: prodData.costPrice || 60,
      mrp: prodData.mrp || 100,
      packSize: prodData.packSize || 'Standard Box',
      description: prodData.description || 'High quality FMCG consumer product',
      distributorPrice: prodData.distributorPrice || 80,
      retailerPrice: prodData.retailerPrice || 90,
      cartonCapacity: prodData.cartonCapacity || 50,
      warehouseStock: prodData.warehouseStock || 1000,
      stateAdminWarehouseStock: prodData.stateAdminWarehouseStock || 300,
      distributorWarehouseStock: prodData.distributorWarehouseStock || 150,
      fieldRepStock: prodData.fieldRepStock || 50,
      reorderLevel: prodData.reorderLevel || 200,
      isFastMoving: prodData.isFastMoving ?? true
    };
    setProducts(prev => [...prev, newProduct]);
    showToast(`Product "${newProduct.name}" added with Warehouse Stock of ${newProduct.warehouseStock} units!`);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
    showToast('Product details updated successfully.');
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Product removed from catalog.');
  };

  const updateProductWarehouseStock = (id: string, newWarehouseStock: number) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, warehouseStock: Math.max(0, newWarehouseStock) } : p))
    );
    showToast(`Warehouse stock updated to ${newWarehouseStock} units!`);
  };

  const addScheme = (schemeData: Partial<Scheme>) => {
    const newId = `sch-${Date.now()}`;
    const newScheme: Scheme = {
      id: newId,
      code: schemeData.code || `SCH-${Date.now().toString().slice(-4)}`,
      name: schemeData.name || 'New Retailer Scheme',
      productId: schemeData.productId || 'all',
      productName: schemeData.productName || 'All Qualifying SKUs',
      type: schemeData.type || 'free_product',
      minOrderQuantity: schemeData.minOrderQuantity || schemeData.targetQty || 20,
      benefitDescription: schemeData.benefitDescription || schemeData.rewardDescription || 'Free Promotional Merchandise',
      costPerUnit: schemeData.costPerUnit || 15,
      warehouseStock: schemeData.warehouseStock || 500,
      validFrom: schemeData.validFrom || schemeData.startDate || new Date().toISOString().split('T')[0],
      validTo: schemeData.validTo || schemeData.endDate || '2026-12-31',
      status: schemeData.status || 'active',
      targetQty: schemeData.targetQty || 20,
      rewardDescription: schemeData.rewardDescription || 'Free Promotional Merchandise',
      startDate: schemeData.startDate || new Date().toISOString().split('T')[0],
      endDate: schemeData.endDate || '2026-12-31',
      isActive: schemeData.isActive ?? true
    };
    setSchemes(prev => [...prev, newScheme]);
    showToast(`Scheme "${newScheme.name}" created with Warehouse Stock of ${newScheme.warehouseStock} units!`);
  };

  const updateScheme = (id: string, updates: Partial<Scheme>) => {
    setSchemes(prev => prev.map(s => (s.id === id ? { ...s, ...updates } : s)));
    showToast('Scheme details updated successfully.');
  };

  const deleteScheme = (id: string) => {
    setSchemes(prev => prev.filter(s => s.id !== id));
    showToast('Scheme deleted from master database.');
  };

  const updateSchemeWarehouseStock = (id: string, newWarehouseStock: number) => {
    setSchemes(prev =>
      prev.map(s => (s.id === id ? { ...s, warehouseStock: Math.max(0, newWarehouseStock) } : s))
    );
    showToast(`Scheme warehouse stock updated to ${newWarehouseStock} units!`);
  };

  const addQuoteInquiry = (inquiry: Omit<ClientQuoteInquiry, 'id' | 'createdAt' | 'status'>) => {
    const newInquiry: ClientQuoteInquiry = {
      ...inquiry,
      id: `quote-inq-${Date.now()}`,
      status: 'submitted',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setQuoteInquiries(prev => [newInquiry, ...prev]);
    showToast('Your project requirements & quote request have been submitted successfully!');
  };

  const updateQuoteInquiryStatus = (id: string, status: ClientQuoteInquiry['status']) => {
    setQuoteInquiries(prev =>
      prev.map(item => (item.id === id ? { ...item, status } : item))
    );
    showToast(`Quote inquiry status updated to "${status}".`);
  };

  // Cloud & Drive Backup JSON Export & Import
  const exportDatabaseAsJSON = (): string => {
    const fullBackup = {
      version: '4.0',
      appName: 'DistriSync ERP',
      exportedAt: new Date().toISOString(),
      exportTimestamp: Date.now(),
      data: {
        enterprises,
        invitations,
        users,
        salesPoints,
        products,
        schemes,
        attendanceRecords,
        marketPhotos,
        dsrReports,
        adminStockDispatches,
        adminSchemeDispatches,
        stockDispatchesToDistributors,
        schemeDispatchesToDistributors,
        stocksAllocatedToExecutives,
        schemesAllocatedToExecutives,
        salaryStructures,
        salaryDisbursements,
        accountLedgers,
        mismatchAlerts,
        plConfig,
        quoteInquiries
      }
    };
    return JSON.stringify(fullBackup, null, 2);
  };

  const importDatabaseFromJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      const dataset = parsed.data || parsed;

      if (dataset.enterprises && Array.isArray(dataset.enterprises)) setEnterprises(dataset.enterprises);
      if (dataset.invitations && Array.isArray(dataset.invitations)) setInvitations(dataset.invitations);
      if (dataset.users && Array.isArray(dataset.users)) setUsers(dataset.users);
      if (dataset.products) setProducts(dataset.products);
      if (dataset.schemes) setSchemes(dataset.schemes);
      if (dataset.salesPoints) setSalesPoints(dataset.salesPoints);
      if (dataset.attendanceRecords) setAttendanceRecords(dataset.attendanceRecords);
      if (dataset.marketPhotos) setMarketPhotos(dataset.marketPhotos);
      if (dataset.dsrReports) setDsrReports(dataset.dsrReports);
      if (dataset.adminStockDispatches) setAdminStockDispatches(dataset.adminStockDispatches);
      if (dataset.adminSchemeDispatches) setAdminSchemeDispatches(dataset.adminSchemeDispatches);
      if (dataset.stockDispatchesToDistributors) setStockDispatchesToDistributors(dataset.stockDispatchesToDistributors);
      if (dataset.schemeDispatchesToDistributors) setSchemeDispatchesToDistributors(dataset.schemeDispatchesToDistributors);
      if (dataset.stocksAllocatedToExecutives) setStocksAllocatedToExecutives(dataset.stocksAllocatedToExecutives);
      if (dataset.schemesAllocatedToExecutives) setSchemesAllocatedToExecutives(dataset.schemesAllocatedToExecutives);
      if (dataset.salaryStructures) setSalaryStructures(dataset.salaryStructures);
      if (dataset.salaryDisbursements) setSalaryDisbursements(dataset.salaryDisbursements);
      if (dataset.accountLedgers) setAccountLedgers(dataset.accountLedgers);
      if (dataset.mismatchAlerts) setMismatchAlerts(dataset.mismatchAlerts);
      if (dataset.plConfig) setPlConfig(dataset.plConfig);
      if (dataset.quoteInquiries) setQuoteInquiries(dataset.quoteInquiries);

      showToast('Database successfully restored from Drive backup file!');
      return true;
    } catch (e) {
      console.error('Failed to import database JSON:', e);
      showToast('Error: Invalid database JSON file format.');
      return false;
    }
  };

  const saveAllDataToDatabase = () => {
    saveState('enterprises', enterprises);
    saveState('invitations', invitations);
    saveState('users', users);
    saveState('currentUser', currentUser);
    saveState('salesPoints', salesPoints);
    saveState('products', products);
    saveState('schemes', schemes);
    saveState('attendance', attendanceRecords);
    saveState('photos', marketPhotos);
    saveState('dsrs', dsrReports);
    saveState('adminStockDispatches', adminStockDispatches);
    saveState('adminSchemeDispatches', adminSchemeDispatches);
    saveState('stockDispatches', stockDispatchesToDistributors);
    saveState('schemeDispatches', schemeDispatchesToDistributors);
    saveState('stocksAllocated', stocksAllocatedToExecutives);
    saveState('schemesAllocated', schemesAllocatedToExecutives);
    saveState('salaryStructures', salaryStructures);
    saveState('salaryDisbursements', salaryDisbursements);
    saveState('accountLedgers', accountLedgers);
    saveState('mismatchAlerts', mismatchAlerts);
    saveState('plConfig', plConfig);
    saveState('quoteInquiries', quoteInquiries);
    showToast('All fields & dataset records saved to persistent storage!');
  };

  const resetToDefaultData = () => {
    setEnterprises([defaultEnterprise]);
    setInvitations([]);
    setUsers(INITIAL_USERS.map(u => ({ ...u, businessKey: DEFAULT_ENTERPRISE_KEY })));
    setCurrentUser({ ...INITIAL_USERS[0], businessKey: DEFAULT_ENTERPRISE_KEY });
    setSalesPoints(INITIAL_SALES_POINTS);
    setAttendanceRecords(INITIAL_ATTENDANCE);
    setMarketPhotos(INITIAL_MARKET_PHOTOS);
    setDsrReports(INITIAL_DSRS);
    setAdminStockDispatches(INITIAL_ADMIN_STOCK_DISPATCHES);
    setAdminSchemeDispatches(INITIAL_ADMIN_SCHEME_DISPATCHES);
    setStockDispatchesToDistributors(INITIAL_STOCK_DISPATCH_TO_DISTRIBUTOR);
    setSchemeDispatchesToDistributors(INITIAL_SCHEME_DISPATCH_TO_DISTRIBUTOR);
    setStocksAllocatedToExecutives(INITIAL_STOCK_ALLOCATED_TO_EXECUTIVES);
    setSchemesAllocatedToExecutives(INITIAL_SCHEMES_ALLOCATED_TO_EXECUTIVES);
    setSalaryStructures(INITIAL_SALARY_STRUCTURES);
    setSalaryDisbursements(INITIAL_SALARY_DISBURSEMENTS);
    setAccountLedgers(INITIAL_ACCOUNT_LEDGERS);
    setMismatchAlerts(INITIAL_MISMATCH_ALERTS);
    setPlConfig(INITIAL_PL_FORMULA_CONFIG);
    setProducts(INITIAL_PRODUCTS);
    setSchemes(INITIAL_SCHEMES);
    setQuoteInquiries(INITIAL_QUOTE_INQUIRIES);
    localStorage.clear();
    showToast('Workspace reset to clean empty database.');
  };

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        currentUser,
        setCurrentUser,
        switchUserRole,
        openPanelDirectly,
        targetDashboardTab,
        setTargetDashboardTab,
        login,
        logout,
        viewMode,
        setViewMode,
        isMobileView,
        toggleMobileView,
        enterprises,
        invitations,
        activeEnterprise,
        activeBusinessKey,
        createEnterpriseWithKey,
        registerUserWithBusinessKey,
        createRoleInvitation,
        revokeRoleInvitation,
        assignLowerRoleDirectly,
        regenerateEnterpriseKey,
        unlockPanelWithPassword,
        toast,
        showToast,

        users,
        salesPoints,
        products,
        schemes,
        attendanceRecords,
        marketPhotos,
        dsrReports,
        adminStockDispatches,
        adminSchemeDispatches,
        stockDispatchesToDistributors,
        schemeDispatchesToDistributors,
        stocksAllocatedToExecutives,
        schemesAllocatedToExecutives,
        salaryStructures,
        salaryDisbursements,
        accountLedgers,
        mismatchAlerts,
        plConfig,
        quoteInquiries,

        addQuoteInquiry,
        updateQuoteInquiryStatus,

        addAdmin,
        updateAdmin,
        deleteAdmin,
        dispatchStockToAdmin,
        updateAdminStockDispatchStatus,
        dispatchSchemeToAdmin,
        updateAdminAttendance,
        updateAdminFinancials,

        addDistributor,
        updateDistributor,
        deleteDistributor,
        addSalesExecutive,
        updateSalesExecutive,
        deleteSalesExecutive,
        addSalesPointArea,
        updateSalesPointArea,
        dispatchStockToDistributor,
        updateStockDispatchStatus,
        dispatchSchemeToDistributor,
        allocateStockToExecutive,
        allocateSchemeToExecutive,
        markAttendance,
        uploadMarketPhoto,
        submitDsrReport,
        setSalaryStructure,
        updateSalaryDisbursementStatus,
        generateMonthlySalaryDisbursements,
        resolveMismatchAlert,
        addMismatchAlert,
        updatePlFormulaConfig,
        addAccountLedgerEntry,

        addProduct,
        updateProduct,
        deleteProduct,
        updateProductWarehouseStock,
        addScheme,
        updateScheme,
        deleteScheme,
        updateSchemeWarehouseStock,

        exportDatabaseAsJSON,
        importDatabaseFromJSON,
        saveAllDataToDatabase,
        resetToDefaultData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
