import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { DailySalesReportItem } from '../../types';
import {
  isEffectiveOnline,
  saveOfflineDsr,
  getQueuedDsrs,
  QueuedDsr,
  removeQueuedDsr
} from '../../utils/offlineSync';
import {
  FileText,
  Plus,
  Trash2,
  Camera,
  DollarSign,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Store,
  Printer,
  Calendar,
  X,
  Gift,
  Wifi,
  WifiOff,
  HardDrive,
  RefreshCw
} from 'lucide-react';

interface SalesExecutiveDSRProps {
  executiveId: string;
}

export const SalesExecutiveDSR: React.FC<SalesExecutiveDSRProps> = ({ executiveId }) => {
  const {
    currentUser,
    users,
    products,
    schemes,
    stocksAllocatedToExecutives,
    schemesAllocatedToExecutives,
    dsrReports,
    submitDsrReport,
    showToast
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [salesPointArea, setSalesPointArea] = useState(currentUser?.assignedArea || 'Central Market Hub');
  const [receiptPhotoUrl, setReceiptPhotoUrl] = useState(
    'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&auto=format&fit=crop&q=80'
  );
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'credit' | 'cheque'>('cash');
  const [cashCollected, setCashCollected] = useState(0);
  const [notes, setNotes] = useState('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [queuedDsrs, setQueuedDsrs] = useState<QueuedDsr[]>([]);

  const isOnline = isEffectiveOnline();

  const loadQueuedDsrs = async () => {
    const list = await getQueuedDsrs();
    setQueuedDsrs(list.filter(d => d.executiveId === executiveId));
  };

  useEffect(() => {
    loadQueuedDsrs();
    const handleQueueChange = () => loadQueuedDsrs();
    window.addEventListener('distrisync_offline_queue_changed', handleQueueChange);
    window.addEventListener('distrisync_network_status_changed', handleQueueChange);
    return () => {
      window.removeEventListener('distrisync_offline_queue_changed', handleQueueChange);
      window.removeEventListener('distrisync_network_status_changed', handleQueueChange);
    };
  }, [executiveId]);

  // Line items state
  const [items, setItems] = useState<
    Array<{
      productId: string;
      productName: string;
      quantity: number;
      unitPrice: number;
      schemeId?: string;
      schemeName?: string;
      discountAmount: number;
      totalAmount: number;
    }>
  >(() =>
    products.length > 0
      ? [
          {
            productId: products[0].id,
            productName: products[0].name,
            quantity: 1,
            unitPrice: products[0].unitPrice,
            totalAmount: products[0].unitPrice,
            schemeId: '',
            schemeName: '',
            discountAmount: 0
          }
        ]
      : []
  );

  const myDSRs = dsrReports.filter(d => d.executiveId === executiveId);
  const myDistributor = users.find(u => u.id === currentUser?.distributorId) || users.find(u => u.role === 'distributor');

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const totalDiscount = items.reduce((sum, item) => sum + (item.discountAmount || 0), 0);
  const grandTotal = Math.max(0, subtotal - totalDiscount);
  const balanceDue = Math.max(0, grandTotal - Number(cashCollected));

  const handleAddItem = () => {
    const prod = products[0];
    if (!prod) {
      showToast('No products in catalog yet. Add products in the Warehouse Stock manager first.');
      return;
    }
    setItems([
      ...items,
      {
        productId: prod.id,
        productName: prod.name,
        quantity: 1,
        unitPrice: prod.unitPrice,
        totalAmount: prod.unitPrice,
        schemeId: '',
        schemeName: '',
        discountAmount: 0
      }
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleProductChange = (index: number, prodId: string) => {
    const prod = products.find(p => p.id === prodId) || products[0];
    if (!prod) return;
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      productId: prod.id,
      productName: prod.name,
      unitPrice: prod.unitPrice,
      totalAmount: newItems[index].quantity * prod.unitPrice
    };
    setItems(newItems);
  };

  const handleQtyChange = (index: number, qty: number) => {
    const safeQty = Math.max(1, qty);
    const newItems = [...items];
    const item = newItems[index];

    let discount = 0;

    if (item.schemeId) {
      const sch = schemes.find(s => s.id === item.schemeId);
      if (sch) {
        if (sch.type === 'discount_percentage') {
          discount = (safeQty * item.unitPrice * sch.value) / 100;
        } else if (sch.type === 'cashback') {
          discount = sch.value * Math.floor(safeQty / 5);
        }
      }
    }

    newItems[index] = {
      ...item,
      quantity: safeQty,
      totalAmount: safeQty * item.unitPrice - discount,
      discountAmount: Math.round(discount)
    };
    setItems(newItems);
  };

  const handleSchemeChange = (index: number, schemeId: string) => {
    const newItems = [...items];
    const item = newItems[index];
    const sch = schemes.find(s => s.id === schemeId);

    let discount = 0;

    if (sch) {
      if (sch.type === 'discount_percentage') {
        discount = (item.quantity * item.unitPrice * sch.value) / 100;
      } else if (sch.type === 'cashback') {
        discount = sch.value * Math.floor(item.quantity / 5);
      }
    }

    newItems[index] = {
      ...item,
      schemeId: schemeId || undefined,
      schemeName: sch ? sch.name : undefined,
      discountAmount: Math.round(discount),
      totalAmount: item.quantity * item.unitPrice - discount
    };
    setItems(newItems);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setReceiptPhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitDSR = async (e: React.FormEvent) => {
    e.preventDefault();

    const dsrItems: DailySalesReportItem[] = items.map(item => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      schemeId: item.schemeId,
      schemeName: item.schemeName,
      discountAmount: item.discountAmount,
      totalAmount: item.totalAmount
    }));

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const dsrPayload = {
      executiveId,
      executiveName: currentUser?.name || 'Sales Executive',
      distributorId: myDistributor?.id || currentUser?.distributorId || '',
      distributorName: myDistributor?.name || 'Unassigned Distributor',
      salesPointArea,
      shopName,
      ownerName: ownerName || shopName,
      contactNumber,
      date: new Date().toISOString().split('T')[0],
      time: timeStr,
      items: dsrItems,
      subtotal,
      totalDiscount,
      grandTotal,
      paymentMode,
      cashCollected: Number(cashCollected),
      balanceDue,
      orderStatus: 'delivered' as const,
      receiptPhotoUrl,
      notes: notes || 'Delivered order to retail counter and verified stock.'
    };

    if (isEffectiveOnline()) {
      submitDsrReport(dsrPayload);
      setSuccessNotice('Daily Sales Report submitted to live ERP database!');
    } else {
      // Save in LocalForage offline queue
      await saveOfflineDsr(dsrPayload);
      // Deduct stock in hand locally so the executive has up-to-date numbers for the next store
      submitDsrReport(dsrPayload);
      await loadQueuedDsrs();
      setSuccessNotice(`Order for ${shopName} saved to LocalForage offline queue (₹${grandTotal.toLocaleString('en-IN')})! Stored locally and will auto-sync.`);
      showToast(`Offline DSR cached in LocalForage: ${shopName}`);
    }

    setIsModalOpen(false);
    setTimeout(() => setSuccessNotice(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#111111]">
              Daily Sales Report (DSR) & Retail Billing Portal
            </h2>
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                isOnline ? 'bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]' : 'bg-[#FAF6F0] text-[#52525B] border border-[#E5DDD0]'
              }`}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{isOnline ? 'ONLINE CLOUD' : 'OFFLINE LOCALFORAGE'}</span>
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Book orders with merchants, auto-apply running schemes, record market photo, and update live inventory (offline supported).
          </p>
        </div>

        <button
          onClick={() => {
            setShopName('');
            setOwnerName('');
            setContactNumber('');
            setCashCollected(0);
            setIsModalOpen(true);
          }}
          className="px-4 py-2 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Daily Sales Entry (DSR)</span>
        </button>
      </div>

      {successNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* DSR Table of logged orders */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Daily Sales Reports ({myDSRs.length} Billed{queuedDsrs.length > 0 ? `, ${queuedDsrs.length} LocalForage Queued` : ''})
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {queuedDsrs.length > 0 && (
              <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
                <HardDrive className="w-3 h-3" />
                <span>{queuedDsrs.length} Queued Offline</span>
              </span>
            )}
            <span className="text-xs font-mono font-bold text-emerald-700">
              Total Billed: ₹{myDSRs.reduce((s, d) => s + d.grandTotal, 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="py-3 px-3">Bill #</th>
                <th className="py-3 px-3">Retailer & Outlet</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Items Sold</th>
                <th className="py-3 px-3">Grand Total</th>
                <th className="py-3 px-3">Collected</th>
                <th className="py-3 px-3">Due Balance</th>
                <th className="py-3 px-3">Store Photo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {/* Show LocalForage Queued Offline Orders first */}
              {queuedDsrs.map(qd => (
                <tr key={qd.tempId} className="bg-amber-50/40 hover:bg-amber-50 transition border-l-4 border-l-amber-500">
                  <td className="py-3.5 px-3">
                    <span className="font-mono font-bold text-amber-700 block">{qd.tempReportNumber}</span>
                    <span className="text-[9px] font-black uppercase px-1 py-0.2 rounded bg-amber-200 text-amber-900 inline-block mt-0.5">
                      Queued in LocalForage
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-slate-900">
                    {qd.shopName}
                    <div className="text-[10px] text-slate-400 font-mono">{qd.contactNumber} &bull; {qd.salesPointArea}</div>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-500">{qd.date}</td>
                  <td className="py-3.5 px-3">
                    <div className="space-y-0.5">
                      {qd.items.map((it, idx) => (
                        <div key={idx} className="text-[11px]">
                          <span className="font-semibold">{it.productName}</span>: {it.quantity} units
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-slate-900">
                    ₹{qd.grandTotal.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-emerald-700 font-bold">
                    ₹{qd.cashCollected.toLocaleString('en-IN')}
                    <span className="text-[10px] uppercase block text-slate-400">{qd.paymentMode}</span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-rose-600 font-bold">
                    {qd.balanceDue > 0 ? `₹${qd.balanceDue.toLocaleString('en-IN')}` : '₹0'}
                  </td>
                  <td className="py-3.5 px-3">
                    {qd.receiptPhotoUrl ? (
                      <img
                        src={qd.receiptPhotoUrl}
                        alt="Store"
                        className="w-9 h-9 rounded-lg object-cover border border-amber-300"
                      />
                    ) : (
                      <span className="text-slate-400 italic">No image</span>
                    )}
                  </td>
                </tr>
              ))}
              {myDSRs.map(dsr => (
                <tr key={dsr.id} className="hover:bg-slate-50 transition">
                  <td className="py-3.5 px-3 font-mono font-bold text-blue-600">{dsr.reportNumber}</td>
                  <td className="py-3.5 px-3 font-semibold text-slate-900">
                    {dsr.shopName}
                    <div className="text-[10px] text-slate-400 font-mono">{dsr.contactNumber} &bull; {dsr.salesPointArea}</div>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-500">{dsr.date}</td>
                  <td className="py-3.5 px-3">
                    <div className="space-y-0.5">
                      {dsr.items.map((it, idx) => (
                        <div key={idx} className="text-[11px]">
                          <span className="font-semibold">{it.productName}</span>: {it.quantity} units
                          {it.schemeName && (
                            <span className="text-[10px] text-purple-700 ml-1 font-semibold">
                              ({it.schemeName})
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-slate-900">
                    ₹{dsr.grandTotal.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-emerald-700 font-bold">
                    ₹{dsr.cashCollected.toLocaleString('en-IN')}
                    <span className="text-[10px] uppercase block text-slate-400">{dsr.paymentMode}</span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-rose-600 font-bold">
                    {dsr.balanceDue > 0 ? `₹${dsr.balanceDue.toLocaleString('en-IN')}` : '₹0'}
                  </td>
                  <td className="py-3.5 px-3">
                    {dsr.receiptPhotoUrl ? (
                      <img
                        src={dsr.receiptPhotoUrl}
                        alt="Store"
                        className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                      />
                    ) : (
                      <span className="text-slate-400 italic">No image</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New DSR Modal Form */}
      {isModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="px-6 py-4 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF6F0] sticky top-0 z-10">
              <div>
                <h3 className="text-sm font-bold text-[#111111]">Submit Daily Sales Report (DSR)</h3>
                <p className="text-[11px] text-[#71717A]">Retail order booking and instant scheme calculation</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[#F3ECE1] text-[#71717A] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitDSR} className="p-6 space-y-4 text-xs">
              {/* Retailer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Retail Shop Name
                  </label>
                  <input
                    type="text"
                    value={shopName}
                    onChange={e => setShopName(e.target.value)}
                    placeholder="e.g. Mahavir Store"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={e => setOwnerName(e.target.value)}
                    placeholder="e.g. Rakesh Kumar"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Merchant Phone Number
                  </label>
                  <input
                    type="text"
                    value={contactNumber}
                    onChange={e => setContactNumber(e.target.value)}
                    placeholder="+91 98111 22334"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              {/* Line Items Builder */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Products Sold & Schemes Applied</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Product
                  </button>
                </div>

                <div className="space-y-2">
                  {items.map((item, index) => (
                    <div
                      key={index}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2"
                    >
                      <div className="grid grid-cols-12 gap-2 items-center">
                        <div className="col-span-5">
                          <label className="block text-[10px] text-slate-500 font-medium mb-0.5">Product</label>
                          <select
                            value={item.productId}
                            onChange={e => handleProductChange(index, e.target.value)}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white"
                          >
                            {products.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} (₹{p.unitPrice})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-span-2">
                          <label className="block text-[10px] text-slate-500 font-medium mb-0.5">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={e => handleQtyChange(index, Number(e.target.value))}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-300 font-mono font-bold"
                          />
                        </div>

                        <div className="col-span-4">
                          <label className="block text-[10px] text-slate-500 font-medium mb-0.5">Running Scheme</label>
                          <select
                            value={item.schemeId || ''}
                            onChange={e => handleSchemeChange(index, e.target.value)}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white"
                          >
                            <option value="">No Scheme</option>
                            {schemes.map(s => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-span-1 flex justify-end pt-3">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            disabled={items.length === 1}
                            className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Scheme benefits tag */}
                      {item.discountAmount > 0 && (
                        <div className="text-[11px] text-purple-700 bg-purple-50 p-1.5 rounded-lg border border-purple-100 flex items-center justify-between">
                          <span>🎉 Scheme Discount Applied:</span>
                          <span className="font-bold">Save ₹{item.discountAmount}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Store Photo Upload from Market */}
              <div className="pt-2 border-t border-slate-100">
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Market Shop / Shelf Display Photo
                </label>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <img
                    src={receiptPhotoUrl}
                    alt="Market Store"
                    className="w-16 h-16 rounded-lg object-cover border border-slate-300"
                  />
                  <div className="space-y-1">
                    <label className="px-3 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer text-xs w-max transition">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Take Store Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </label>
                    <span className="text-[10px] text-[#71717A] block">Photo confirms merchant delivery</span>
                  </div>
                </div>
              </div>

              {/* Payment & Cash Collection */}
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2 text-xs">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>Sub-Total Amount:</span>
                  <span className="font-mono font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-purple-700 font-medium">
                    <span>Scheme Promotional Discounts:</span>
                    <span className="font-mono font-bold">-₹{totalDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-emerald-200">
                  <span>Final Bill Amount:</span>
                  <span className="font-mono text-emerald-700">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Payment Mode</label>
                    <select
                      value={paymentMode}
                      onChange={e => setPaymentMode(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="cash">Cash on Delivery</option>
                      <option value="upi">UPI / QR Code</option>
                      <option value="credit">Market Credit (Due)</option>
                      <option value="cheque">Post-Dated Cheque</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Cash Collected (₹)
                    </label>
                    <input
                      type="number"
                      value={cashCollected}
                      onChange={e => setCashCollected(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono font-bold"
                      placeholder={`Total: ₹${grandTotal}`}
                      required
                    />
                  </div>
                </div>

                {balanceDue > 0 && (
                  <div className="text-[11px] font-bold text-rose-700">
                    ⚠️ Credit Balance Due: ₹{balanceDue.toLocaleString('en-IN')}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE8DC]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[#52525B] hover:bg-[#FAF6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold shadow-md shadow-purple-600/20"
                >
                  Submit DSR Bill
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
