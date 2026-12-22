import {
  User,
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
  ClientQuoteInquiry
} from '../types';
import { DEFAULT_ENTERPRISE_KEY } from '../utils/businessKey';

/**
 * Clean production baseline — zero pre-populated test Super Distributors,
 * Regional Distributors, Sales Executives, products, schemes, or transactions.
 * Only the root Tier 1 C&F Master account is present so the workspace initializes cleanly.
 */
export const INITIAL_USERS: User[] = [
  {
    id: 'cnf-root',
    name: 'C&F Master Command',
    email: 'admin@enterprise.com',
    role: 'super_admin',
    phone: '',
    whatsappNo: '',
    state: 'National HQ',
    assignedArea: 'National Command',
    status: 'active',
    joinedDate: new Date().toISOString().split('T')[0],
    businessKey: DEFAULT_ENTERPRISE_KEY
  }
];

export const INITIAL_SALES_POINTS: SalesPointArea[] = [];

export const INITIAL_PRODUCTS: Product[] = [];

export const INITIAL_SCHEMES: Scheme[] = [];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [];

export const INITIAL_MARKET_PHOTOS: MarketVisitPhoto[] = [];

export const INITIAL_DSRS: DailySalesReport[] = [];

export const INITIAL_STOCK_DISPATCH_TO_DISTRIBUTOR: StockDispatchToDistributor[] = [];

export const INITIAL_SCHEME_DISPATCH_TO_DISTRIBUTOR: SchemeDispatchToDistributor[] = [];

export const INITIAL_STOCK_ALLOCATED_TO_EXECUTIVES: StockAllocatedToExecutive[] = [];

export const INITIAL_SCHEMES_ALLOCATED_TO_EXECUTIVES: SchemeAllocatedToExecutive[] = [];

export const INITIAL_SALARY_STRUCTURES: SalaryStructure[] = [];

export const INITIAL_SALARY_DISBURSEMENTS: SalaryDisbursement[] = [];

export const INITIAL_ACCOUNT_LEDGERS: AccountLedgerEntry[] = [];

export const INITIAL_MISMATCH_ALERTS: MismatchAlert[] = [];

export const INITIAL_PL_FORMULA_CONFIG: ProfitLossCustomFormula = {
  id: 'pl-config-master',
  amountToBuyProducts: 0,
  amountToBuySchemes: 0,
  operationalExpenses: 0,
  salesExecutivePayroll: 0,
  miscellaneousCosts: 0,
  incomingRevenueFromDistributors: 0,
  directCashCollections: 0,
  otherIncomingIncome: 0,
  taxRatePercent: 18
};

export const INITIAL_ADMIN_STOCK_DISPATCHES: AdminStockDispatch[] = [];

export const INITIAL_ADMIN_SCHEME_DISPATCHES: AdminSchemeDispatch[] = [];

export const INITIAL_QUOTE_INQUIRIES: ClientQuoteInquiry[] = [];
