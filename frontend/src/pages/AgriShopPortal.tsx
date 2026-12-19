import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { RequestData } from '../types';
import AgriSmartBanner from '../components/AgriSmartBanner';
import BackButton from '../components/BackButton';
import SpeechMicButton from '../components/SpeechMicButton';
import GuestLockedNotice from '../components/GuestLockedNotice';
import { Store, CheckCircle2, Clock, PackageCheck, Plus, Headphones, Upload } from 'lucide-react';

const AgriShopPortal: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const [assignedRequests, setAssignedRequests] = useState<RequestData[]>([]);
  const [myProducts, setMyProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('FERTILIZER');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [packSize, setPackSize] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [stockCount, setStockCount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    localStorage.setItem('agrismart_selected_role', 'AGRI_SHOP');
    localStorage.setItem('agrismart_guest_role', 'AGRI_SHOP');
    fetchData();
  }, [isAuthenticated]);

  const fetchData = async () => {
    const token = localStorage.getItem('agrismart_token');
    if (!isAuthenticated || !token) {
      setAssignedRequests([]);
      setMyProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const resReq = await fetch('/api/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataReq = await resReq.json();
      if (dataReq.success) {
        setAssignedRequests(dataReq.data);
      }

      // Fetch shop products
      const resProd = await fetch('/api/products', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataProd = await resProd.json();
      if (dataProd.success) {
        setMyProducts(dataProd.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (reqId: string, newStatus: string, note: string) => {
    if (!requireLogin('update assigned shop order status', 'AGRI_SHOP', true)) return;
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch(`/api/requests/${reqId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus, note })
      });

      const data = await res.json();
      if (data.success) fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');

    if (
      !name.trim() ||
      !brand.trim() ||
      !packSize.trim() ||
      !price ||
      Number(price) <= 0 ||
      !stockCount ||
      Number(stockCount) <= 0 ||
      !description.trim()
    ) {
      setMsg('Please fill in Product Name, Brand, Pack Size, valid Price, Stock Count, and Description before uploading.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          category,
          brand,
          price: Number(price),
          packSize,
          description,
          imageUrl: imageUrl || 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&auto=format&fit=crop',
          stockCount: Number(stockCount) || 100,
          shopPhone: user?.phone,
          shopName: user?.name
        })
      });

      const data = await res.json();
      if (data.success) {
        setMsg('✓ Fertilizer / Seed stock & image uploaded to AgriSmart Catalog!');
        setName('');
        setDescription('');
        setImageUrl('');
        setTimeout(() => {
          setShowAddModal(false);
          setMsg('');
          fetchData();
        }, 1200);
      } else {
        setMsg(data.message || 'Failed to upload product stock');
      }
    } catch (err: any) {
      setMsg(err.message || 'Error connecting to backend server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      {/* Header */}
      <div className="bg-gradient-to-r from-amber-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('agri_shop_portal')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">🏪 {t('agri_shop_portal')}</h1>
          <p className="text-xs text-amber-100">Upload input stock & images, fulfill fertilizer/seed orders assigned by AgriSmart Service Team.</p>
        </div>
        <button
          onClick={() => {
            if (!requireLogin('add agricultural products to your shop catalog', 'AGRI_SHOP', true)) return;
            setShowAddModal(true);
          }}
          className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg transition"
        >
          <Plus className="w-4 h-4" />
          <span>{t('add_product')}</span>
        </button>
      </div>

      <AgriSmartBanner />

      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Agri-Shop Live Inventory & Orders Locked in Guest Mode"
          role="AGRI_SHOP"
        />
      ) : (
        <>
      {/* Uploaded Shop Stock Section */}
      <div className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-gray-900 uppercase text-xs">My Registered Fertilizers & Seeds Stock</h3>
            <p className="text-[11px] text-gray-500">Available for local farmers and Central Admin Control Panel</p>
          </div>
          <span className="bg-amber-100 text-amber-800 font-extrabold text-xs px-2.5 py-1 rounded-full">
            {myProducts.length} Products Stocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {myProducts.map(p => (
            <div key={p._id} className="border border-gray-200 p-4 rounded-2xl flex items-start space-x-3 bg-agri-bg hover:shadow-md transition">
              <div className="w-16 h-16 bg-amber-100 border border-amber-300 rounded-xl overflow-hidden shrink-0 shadow-sm">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">🌱</div>
                )}
              </div>
              <div className="space-y-1 flex-1 text-xs">
                <div className="flex justify-between items-start gap-1">
                  <h4 className="font-extrabold text-gray-900 leading-snug">{p.name}</h4>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase shrink-0 ${p.isAvailable !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    In Stock
                  </span>
                </div>
                <p className="text-gray-500 font-semibold">Brand: {p.brand} ({p.packSize || 'Standard'})</p>
                <div className="flex justify-between items-center pt-1 border-t border-gray-200/80">
                  <p className="font-black text-amber-900 text-sm">₹{p.price}</p>
                  <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-md">
                    📦 Stock: {p.stockCount || 100} Units
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Requests Section */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-gray-900 uppercase text-xs">Assigned AgriSmart Input Requests</h3>

        {loading ? (
          <div className="bg-white p-12 rounded-3xl text-center text-xs animate-pulse">Loading assigned shop requests...</div>
        ) : assignedRequests.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl text-center text-xs text-gray-500">No input requests currently assigned to your shop.</div>
        ) : (
          assignedRequests.map(req => (
            <div key={req._id} className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-3">
              <div className="flex justify-between items-start border-b pb-2">
                <div>
                  <span className="text-xs font-bold text-agri-700">{req.requestId}</span>
                  <h4 className="text-sm font-black text-gray-900">{req.items?.[0]?.title || 'Agri Inputs'} (Qty: {req.items?.[0]?.quantity})</h4>
                </div>
                <span className="text-xs font-bold uppercase bg-amber-50 text-amber-800 px-2.5 py-1 rounded-lg border border-amber-200">
                  {req.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="text-xs space-y-1.5 text-gray-700 bg-amber-50/60 p-3 rounded-2xl border border-amber-200/60">
                <p>👤 <strong>Requested For:</strong> {req.farmerName || 'District Farmer'} (Destination: {req.location?.village}, {req.location?.mandal}, {req.location?.district})</p>
                <p className="text-[11px] text-amber-950 font-semibold flex items-center space-x-1">
                  <Headphones className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                  <span><strong>Middleman Protection:</strong> Direct customer contact & billing handled via AgriSmart Central Admin Hub.</span>
                </p>
                <p>💰 Order Value: ₹{req.totalAmount}</p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <button
                  onClick={() => handleUpdateStatus(req._id, 'AVAILABILITY_CONFIRMED', 'Agri Shop confirmed item stock availability')}
                  className="bg-agri-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-agri-800"
                >
                  ✓ Confirm Availability
                </button>
                <button
                  onClick={() => handleUpdateStatus(req._id, 'PRICE_CONFIRMED', 'Agri Shop confirmed final price for payment')}
                  className="bg-amber-500 text-gray-950 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-amber-600"
                >
                  ₹ Confirm Price
                </button>
                <button
                  onClick={() => handleUpdateStatus(req._id, 'DELIVERY_ASSIGNED', 'Products prepared & handed to AgriSmart Delivery Partner')}
                  className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-blue-700"
                >
                  📦 Ready for Delivery Partner
                </button>
              </div>

            </div>
          ))
        )}
      </div>
        </>
      )}

      {/* Modal: Upload New Stock */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl relative border border-agri-100 max-h-[88vh] flex flex-col my-auto overflow-hidden">
            
            {/* Modal Header (Fixed at top) */}
            <div className="flex justify-between items-center p-5 sm:p-6 border-b border-gray-100 shrink-0 bg-white">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center text-lg">🌱</div>
                <h3 className="font-black text-gray-900 text-base">Upload Fertilizer & Seed Stock</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer">✕</button>
            </div>

            {msg && (
              <div className="px-5 sm:px-6 pt-3 shrink-0">
                <div className={`p-3 rounded-xl text-xs font-bold ${msg.includes('✓') ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800'}`}>
                  {msg}
                </div>
              </div>
            )}

            {/* Scrollable Form Body (min-h-0 enables flexbox scrolling) */}
            <form noValidate id="add-stock-form" onSubmit={handleAddProduct} className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs scrollbar-thin">
              <div>
                <label htmlFor="shop-prod-name" className="block font-bold text-gray-700 mb-1">Product Name *</label>
                <div className="relative">
                  <input
                    id="shop-prod-name"
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Neem Coated Urea (46% N) or DAP"
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl pl-3 pr-11 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-agri-500"
                  />
                  <SpeechMicButton
                    value={name}
                    onResult={setName}
                    mode="replace"
                    ariaLabel="Speak product name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                  >
                    <option value="FERTILIZER">Fertilizer</option>
                    <option value="SEED">Certified Seed</option>
                    <option value="PESTICIDE">Pesticide / Fungicide</option>
                    <option value="IRRIGATION">Irrigation Equipment</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="e.g. 266"
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Brand / Manufacturer</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={e => setBrand(e.target.value)}
                    placeholder="e.g. Coromandel Gromor / Iffco"
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Pack Size</label>
                  <input
                    type="text"
                    value={packSize}
                    onChange={e => setPackSize(e.target.value)}
                    placeholder="e.g. 45 kg Bag or 1 Liter Bottle"
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Available Stock Count (Units / Bags) *</label>
                <input
                  type="number"
                  required
                  value={stockCount}
                  onChange={e => setStockCount(e.target.value)}
                  placeholder="e.g. 150"
                  className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">📷 Upload Product Photo File *</label>
                
                <div className="space-y-2">
                  {/* File Upload Picker Area */}
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-agri-300 hover:border-amber-500 rounded-2xl cursor-pointer bg-agri-bg hover:bg-amber-50/40 transition">
                      <div className="flex flex-col items-center justify-center pt-2 pb-2">
                        <Upload className="w-6 h-6 text-amber-600 mb-1" />
                        <p className="text-xs font-bold text-gray-700">Click to Choose Image File from Device</p>
                        <p className="text-[10px] text-gray-500">PNG, JPG, JPEG, WEBP files supported</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const img = new Image();
                              img.onload = () => {
                                const canvas = document.createElement('canvas');
                                const MAX_WIDTH = 800;
                                const MAX_HEIGHT = 800;
                                let width = img.width;
                                let height = img.height;

                                if (width > height) {
                                  if (width > MAX_WIDTH) {
                                    height *= MAX_WIDTH / width;
                                    width = MAX_WIDTH;
                                  }
                                } else {
                                  if (height > MAX_HEIGHT) {
                                    width *= MAX_HEIGHT / height;
                                    height = MAX_HEIGHT;
                                  }
                                }

                                canvas.width = width;
                                canvas.height = height;
                                const ctx = canvas.getContext('2d');
                                ctx?.drawImage(img, 0, 0, width, height);
                                const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                                setImageUrl(dataUrl);
                              };
                              img.src = event.target?.result as string;
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Selected Image Preview */}
                  {imageUrl && (
                    <div className="relative w-full h-28 bg-gray-100 rounded-2xl overflow-hidden border border-amber-300 shadow-sm flex items-center justify-center">
                      <img src={imageUrl} alt="Selected Product Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full text-xs font-bold shadow hover:bg-red-700"
                        title="Remove image"
                      >
                        ✕
                      </button>
                      <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm">
                        ✓ Photo File Attached
                      </span>
                    </div>
                  )}

                  {/* Optional Preset Sample Images */}
                  <div className="pt-1">
                    <span className="text-[10px] text-gray-500 font-bold block mb-1">Or Choose Sample Stock Image:</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setImageUrl('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&auto=format&fit=crop')}
                        className="text-[10px] bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 rounded-lg font-bold text-amber-900"
                      >
                        🧪 Urea Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageUrl('https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=600&auto=format&fit=crop')}
                        className="text-[10px] bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 rounded-lg font-bold text-amber-900"
                      >
                        🌱 DAP Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageUrl('https://images.unsplash.com/photo-1530507629858-e4977d30e9e0?w=600&auto=format&fit=crop')}
                        className="text-[10px] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded-lg font-bold text-emerald-900"
                      >
                        🌾 Paddy Seeds
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageUrl('https://images.unsplash.com/photo-1592417817098-8f3d6eb12765?w=600&auto=format&fit=crop')}
                        className="text-[10px] bg-purple-50 hover:bg-purple-100 border border-purple-200 px-2 py-1 rounded-lg font-bold text-purple-900"
                      >
                        🦠 Pesticide
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="shop-prod-desc" className="block font-bold text-gray-700 mb-1">Product Description</label>
                <div className="relative">
                  <textarea
                    id="shop-prod-desc"
                    rows={2}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Describe recommended crop application and dosage details"
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 pr-11 text-xs font-semibold"
                  />
                  <SpeechMicButton
                    value={description}
                    onResult={setDescription}
                    mode="append"
                    position="top"
                    ariaLabel="Speak product description and dosage"
                  />
                </div>
              </div>
            </form>

            {/* Permanent Fixed Footer: Action Buttons Always 100% Visible & Accessible */}
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/90 shrink-0 flex items-center gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-1/2 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-stock-form"
                disabled={submitting}
                className="w-1/2 py-3 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md hover:shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Uploading...' : '✓ Upload Stock'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AgriShopPortal;
