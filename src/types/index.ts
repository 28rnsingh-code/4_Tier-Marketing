export type UserRole = 'super_admin' | 'admin' | 'distributor' | 'sales_executive';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  whatsappNo?: string;
  aadhaarNo?: string;
  panNo?: string;
  avatar?: string;
  state?: string; // State / Region for State Admin / C&F
  appointmentDate?: string;
  adminId?: string; // For Distributors linked to an Admin
  distributorId?: string; // For Sales Executives linked to a Distributor
  assignedArea?: string; // Sales point / region / territory
  salesPointId?: string;
  status: 'active' | 'inactive';
  joinedDate: string;
  salaryMonthly?: number; // Set monthly salary
  salaryGiven?: number; // Actual given / credited salary
  salaryStatus?: 'paid' | 'pending' | 'partially_paid';
  amountInvested?: number; // Amount invested by Super Admin / Company in this Admin
  amountCredited?: number; // Amount given / credited by this Admin back to Company
  attendanceStatus?: 'present' | 'absent' | 'on_leave';
  attendanceDaysPresent?: number;
  attendanceTotalDays?: number;
  businessKey?: string; // Enterprise Business Connectivity Key linking all 4 tiers
  parentUserId?: string; // Direct higher-tier user ID in the top-down chain
  invitedByUserId?: string; // User ID who invited or provisioned this account
}

export interface EnterpriseWorkspace {
  id: string;
  enterpriseName: string;
  businessKey: string;
  ownerUserId: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  headquartersState: string;
  createdAt: string;
  status: 'active' | 'suspended';
  tierLimits: {
    maxAdmins: number;
    maxDistributors: number;
    maxExecutives: number;
  };
}

export interface RoleInvitation {
  id: string;
  inviteCode: string;
  businessKey: string;
  enterpriseName: string;
  targetRole: UserRole;
  invitedByUserId: string;
  invitedByName: string;
  invitedByRole: UserRole;
  parentUserId: string;
  inviteeName: string;
  inviteeEmail: string;
  inviteePhone: string;
  state?: string;
  assignedArea?: string;
  status: 'pending' | 'accepted' | 'revoked';
  createdAt: string;
  acceptedAt?: string;
  acceptedUserId?: string;
}

export interface AdminStockDispatch {
  id: string;
  dispatchNo: string;
  adminId: string;
  adminName: string;
  state: string;
  productName: string;
  largeBaggageCount: number; // Number of Large Baggage (Master sacks / bulk crates)
  baggageType: 'Carton' | 'Bora' | 'Crate' | 'Large Carton';
  baggageCount: number; // Number of baggage (Carton, Bora)
  productsPerBaggage: number; // Number of products in that Baggage
  unitsPerBaggage?: number; // Alternative / alias
  totalUnits: number; // Computed: baggageCount * productsPerBaggage
  pricePerCarton: number; // Price of Per Carton
  pricePerProduct: number; // Price Per product
  totalCostValue: number; // Total stock value
  transportLR?: string;
  warehouseStockRemaining?: number; // Warehouse stock remaining at HQ
  dispatchedDate: string;
  status: 'dispatched' | 'received' | 'in_transit';
  notes?: string;
}

export interface AdminSchemeDispatch {
  id: string;
  dispatchNo: string;
  adminId: string;
  adminName: string;
  state: string;
  schemeName: string;
  productName: string;
  largeBaggageCount: number; // Number of Large Baggage
  baggageType: 'Carton' | 'Bora' | 'Crate' | 'Large Carton';
  baggageCount: number; // Number of baggage (Carton, Bora)
  productsPerBaggage: number; // Number of products in that Baggage
  unitsPerBaggage?: number;
  totalUnits: number; // Computed
  pricePerCarton: number; // Price of Per Carton
  pricePerProduct: number; // Price Per product
  totalCostValue: number;
  allocatedBudget: number;
  allocatedDate?: string;
  dispatchedDate: string;
  status: 'active' | 'dispatched' | 'closed' | 'allocated';
  notes?: string;
}

export interface SalesPointArea {
  id: string;
  name: string;
  code: string;
  city: string;
  zone: string;
  distributorId: string;
  retailerCount: number;
  assignedExecutiveIds: string[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  unitPrice: number; // Selling price
  costPrice: number; // Super admin cost to buy
  mrp: number;
  packSize: string;
  description: string;
  warehouseStock: number; // Super Admin Factory / Central Warehouse Stock (Units)
  distributorPrice?: number;
  retailerPrice?: number;
  isFastMoving?: boolean;
  stateAdminWarehouseStock?: number; // Stock across State Admins / C&F Hubs
  distributorWarehouseStock?: number; // Stock across Distributor Warehouses
  fieldRepStock?: number; // Stock currently in hand with sales reps
  reorderLevel?: number; // Safety stock reorder alert point
  cartonCapacity?: number; // Units per carton
}

export interface Scheme {
  id: string;
  code: string;
  name: string;
  productId: string;
  productName: string;
  type:
    | 'free_units'
    | 'percentage_discount'
    | 'cashback'
    | 'gift'
    | 'free_product'
    | 'cash_discount'
    | 'percentage_off'
    | 'slabs';
  minOrderQuantity: number;
  benefitDescription: string;
  costPerUnit: number; // Cost to company for scheme
  warehouseStock: number; // Physical scheme inventory (Pens, Soaps, Displays, Free Units) in warehouse
  validFrom: string;
  validTo: string;
  status: 'active' | 'expired';
  targetQty?: number;
  rewardDescription?: string;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
}

export interface AttendanceRecord {
  id: string;
  executiveId: string;
  executiveName: string;
  distributorId: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  status: 'present' | 'half_day' | 'absent' | 'leave';
  salesPoint: string;
  gpsLocation: {
    lat: number;
    lng: number;
    address: string;
  };
  selfieUrl?: string;
  batteryLevel?: number;
  notes?: string;
}

export interface MarketVisitPhoto {
  id: string;
  executiveId: string;
  executiveName: string;
  distributorId: string;
  shopName: string;
  marketArea: string;
  timestamp: string;
  photoUrl: string;
  category: 'shelf_display' | 'store_signage' | 'competitor_activity' | 'stock_check' | 'shopkeeper_meeting';
  notes: string;
  feedback?: string;
}

export interface DailySalesReportItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  schemeId?: string;
  schemeName?: string;
  discountAmount: number;
  totalAmount: number;
}

export interface DailySalesReport {
  id: string;
  reportNumber: string;
  executiveId: string;
  executiveName: string;
  distributorId: string;
  distributorName: string;
  salesPointArea: string;
  shopName: string;
  ownerName: string;
  contactNumber: string;
  date: string;
  time: string;
  items: DailySalesReportItem[];
  subtotal: number;
  totalDiscount: number;
  grandTotal: number;
  paymentMode: 'cash' | 'upi' | 'credit' | 'cheque';
  cashCollected: number;
  balanceDue: number;
  orderStatus: 'delivered' | 'pending' | 'cancelled';
  receiptPhotoUrl?: string;
  notes?: string;
}

export interface StockDispatchToDistributor {
  id: string;
  dispatchNo: string;
  adminId: string;
  distributorId: string;
  distributorName: string;
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
  dispatchedDate: string;
  status: 'dispatched' | 'received' | 'partially_received' | 'in_transit';
  receivedQuantity?: number;
  mismatchReason?: string;
}

export interface SchemeDispatchToDistributor {
  id: string;
  dispatchNo: string;
  adminId: string;
  distributorId: string;
  distributorName: string;
  schemeId: string;
  schemeName: string;
  allocatedUnits: number;
  allocatedBudget: number;
  date: string;
  status: 'active' | 'closed';
}

export interface StockAllocatedToExecutive {
  id: string;
  distributorId: string;
  executiveId: string;
  executiveName: string;
  productId: string;
  productName: string;
  quantityIssued: number;
  quantitySold: number;
  quantityReturned: number;
  currentStockInHand: number;
  dateIssued: string;
  lastUpdated: string;
  status: 'active' | 'settled';
}

export interface SchemeAllocatedToExecutive {
  id: string;
  distributorId: string;
  executiveId: string;
  schemeId: string;
  schemeName: string;
  quantityUnits: number;
  distributedUnits: number;
  remainingUnits: number;
  date: string;
}

export interface SalaryStructure {
  id: string;
  executiveId: string;
  distributorId: string;
  baseSalaryMonthly: number;
  dailyAllowance: number; // DA
  travelAllowanceMonthly: number; // TA
  salesTargetMonthly: number;
  commissionPercentage: number; // % on achieving or exceeding target
  pfDeductionMonthly: number;
  taxDeductionMonthly: number;
  effectiveFrom: string;
}

export interface SalaryDisbursement {
  id: string;
  slipNumber: string;
  executiveId: string;
  executiveName: string;
  distributorId: string;
  month: string; // YYYY-MM
  year: number;
  baseSalary: number;
  workingDays: number;
  presentDays: number;
  totalDailyAllowance: number;
  travelAllowance: number;
  achievedSales: number;
  targetSales: number;
  incentiveAmount: number;
  grossSalary: number;
  totalDeductions: number;
  netPayable: number;
  creditStatus: 'pending' | 'approved' | 'credited' | 'delayed';
  creditDate?: string;
  paymentReference?: string;
}

export interface AccountLedgerEntry {
  id: string;
  entityType: 'super_admin' | 'admin' | 'distributor';
  entityId: string;
  referenceId: string;
  date: string;
  category: 'product_purchase' | 'scheme_purchase' | 'distributor_receipt' | 'executive_collection' | 'salary_payout' | 'logistics' | 'operational_expense' | 'other_income';
  description: string;
  type: 'incoming' | 'outgoing';
  amount: number;
  balanceAfter: number;
  status: 'completed' | 'pending';
}

export interface MismatchAlert {
  id: string;
  alertType: 'stock_discrepancy' | 'cash_mismatch' | 'attendance_irregularity' | 'scheme_overuse';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  distributorId: string;
  distributorName: string;
  executiveId?: string;
  executiveName?: string;
  salesPoint?: string;
  discrepancyValue: string;
  timestamp: string;
  status: 'unresolved' | 'acknowledged' | 'resolved';
  resolutionNotes?: string;
}

export interface ProfitLossCustomFormula {
  id: string;
  amountToBuyProducts: number; // Integer input
  amountToBuySchemes: number; // Integer input
  operationalExpenses: number; // Logistics, warehouse, etc
  salesExecutivePayroll: number;
  miscellaneousCosts: number;
  incomingRevenueFromDistributors: number;
  directCashCollections: number;
  otherIncomingIncome: number;
  taxRatePercent: number;
}

export interface ClientQuoteInquiry {
  id: string;
  clientName: string;
  companyName: string;
  phone: string;
  email: string;
  cityState: string;
  selectedModules: string[];
  targetPlatforms: string[];
  clientBudgetRange: string;
  customBudgetAmount?: number;
  expectedDeliveryDays: number;
  isUrgentFastTrack: boolean;
  estimatedDeliveryDate: string;
  notes: string;
  status: 'submitted' | 'reviewed' | 'in_discussion' | 'closed';
  createdAt: string;
}
