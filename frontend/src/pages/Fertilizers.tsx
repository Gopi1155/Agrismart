import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import AgriSmartBanner from '../components/AgriSmartBanner';
import SpeechMicButton from '../components/SpeechMicButton';
import { Search, ShoppingCart, Check, TestTube, Filter, ShieldCheck, ScanLine } from 'lucide-react';

import BackButton from '../components/BackButton';
import GuestLockedNotice from '../components/GuestLockedNotice';

const Fertilizers: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('FERTILIZER');
  const [search, setSearch] = useState('');
  const { addToCart, cart } = useCart();
  const [addedIds, setAddedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      setProducts([]);
      setLoading(false);
      return;
    }
    fetchProducts();

    // Real-time auto-poll every 3s so newly uploaded shop products appear live!
    const interval = setInterval(() => {
      fetchProductsSilently();
    }, 3000);

    return () => clearInterval(interval);
  }, [category, isAuthenticated]);

  const fetchProducts = async () => {
    setLoading(true);
    await fetchProductsSilently();
    setLoading(false);
  };

  const fetchProductsSilently = async () => {
    if (!isAuthenticated) {
      setProducts([]);
      return;
    }
    try {
      const url = `/api/products?category=${category}&search=${encodeURIComponent(search)}`;
      const res = await fetch(url, { headers: getAuthHeaders(false) });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setProducts(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddToCart = (product: Product) => {
    if (!requireLogin('add inputs to cart & place orders', 'FARMER')) return;
    addToCart(product, 1);
    setAddedIds(prev => [...prev, product._id]);
    setTimeout(() => {
      setAddedIds(prev => prev.filter(id => id !== product._id));
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      <BackButton />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('fertilizers')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">🧪 {t('fertilizers_title')}</h1>
          <p className="text-xs text-green-100">Browse verified agricultural products. Select items to submit an AgriSmart input request.</p>
        </div>
        <Link
          to="/product-scanner"
          className="bg-amber-400 hover:bg-amber-300 text-gray-950 font-black px-4 py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md transition shrink-0"
        >
          <ScanLine className="w-4 h-4" aria-hidden="true" />
          <span>📷 {t('product_scanner')}</span>
        </Link>
      </div>

      <AgriSmartBanner />

      {/* Filter Tabs & Search */}
      <div className="bg-white p-4 rounded-2xl border border-agri-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['FERTILIZER', 'SEED', 'PESTICIDE', 'CROP_PROTECTION', 'IRRIGATION'].map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                category === cat
                  ? 'bg-agri-700 text-white shadow'
                  : 'bg-agri-bg text-gray-700 hover:bg-agri-100'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search products"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchProducts()}
            placeholder="Search products..."
            className="w-full bg-white border border-gray-300 rounded-xl pl-9 pr-11 py-2 text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
          />
          <SpeechMicButton
            value={search}
            onResult={setSearch}
            mode="replace"
            ariaLabel="Speak to search fertilizer products"
          />
        </div>
      </div>

      {/* Product Cards Grid */}
      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Fertilizers & Agro-Inputs Catalog Locked in Guest Mode"
          role="FARMER"
        />
      ) : loading ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center text-agri-700 font-bold text-sm animate-pulse">
          Loading AgriSmart Input Catalog...
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center text-gray-500 text-sm">
          No products found matching category '{category}'.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(prod => {
            const isAdded = addedIds.includes(prod._id);
            const inCart = cart.find(c => c.product._id === prod._id);

            return (
              <div key={prod._id} className="bg-white rounded-3xl border border-agri-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
                
                <div>
                  <div className="h-48 bg-agri-bg relative overflow-hidden">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-agri-700 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase shadow">
                      {prod.category}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <span className="text-xs font-bold text-amber-600 block uppercase">{prod.brand}</span>
                    <h3 className="text-base font-black text-gray-900 leading-snug">{prod.name}</h3>
                    <p className="text-xs text-gray-600 line-clamp-2">{prod.description}</p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {prod.suitableCrops.map(c => (
                        <span key={c} className="text-[10px] bg-green-50 text-agri-800 font-bold px-2 py-0.5 rounded-md border border-green-200">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 space-y-3">
                  <div className="flex justify-between items-baseline pt-2 border-t border-gray-100">
                    <div>
                      <span className="text-lg font-black text-agri-700">₹{prod.price}</span>
                      <span className="text-[11px] text-gray-500 block">per {prod.packSize}</span>
                    </div>
                    {inCart && (
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                        In Request Cart ({inCart.quantity})
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleAddToCart(prod)}
                    className={`w-full font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-2 transition ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-agri-700 hover:bg-agri-800 text-white shadow'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Input Request</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        <span>Add to AgriSmart Request</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default Fertilizers;
