import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import AgriSmartBanner from '../components/AgriSmartBanner';
import BackButton from '../components/BackButton';
import { ShoppingBag, CheckCircle2, ShieldCheck } from 'lucide-react';

const ConsumerMarket: React.FC = () => {
  const { user } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem('agrismart_selected_role', 'CONSUMER');
    localStorage.setItem('agrismart_guest_role', 'CONSUMER');
  }, []);

  const [crop, setCrop] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireLogin('submit a direct farm produce purchase order', 'CONSUMER', true)) return;

    setFormError('');
    if (!crop || !quantity || Number(quantity) <= 0 || !address.trim()) {
      setFormError('Please select a Commodity, enter a valid Quantity, and enter your Delivery Address.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        requestType: 'CONSUMER_PURCHASE',
        items: [
          {
            title: crop,
            quantity: Number(quantity),
            unitPrice: 45
          }
        ],
        totalAmount: Number(quantity) * 45,
        location: {
          village: user?.village || 'Vijayawada',
          mandal: user?.mandal || 'Vijayawada Rural',
          district: user?.district || 'Krishna',
          state: user?.state || 'Andhra Pradesh',
          address: address || user?.address || 'Door No 4-12, Main Road'
        },
        userNotes: `Consumer Purchase Request: ${crop} (${quantity} ${unit})`
      };

      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.message || 'Error submitting purchase');

      navigate(`/requests/${data.data._id}`);
    } catch (e: any) {
      alert(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      <div className="bg-gradient-to-r from-blue-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg">
        <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
          {t('consumer_portal')}
        </span>
        <h1 className="text-2xl sm:text-3xl font-black mt-1">🛒 {t('consumer_market_title')}</h1>
        <p className="text-xs text-blue-100">{t('consumer_market_desc')}</p>
      </div>

      <AgriSmartBanner />

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-agri-100 shadow-sm space-y-4">
        <h3 className="font-extrabold text-gray-900 uppercase tracking-wider text-sm border-b pb-2">{t('create_order')}</h3>

        <form noValidate onSubmit={handleSubmit} className="space-y-4 text-xs">
          {formError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl font-bold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-gray-700 mb-1">{t('farm_commodity')} *</label>
              <select required value={crop} onChange={e => { setCrop(e.target.value); setFormError(''); }} className="w-full bg-agri-bg border border-agri-200 rounded-xl p-2.5">
                <option value="">-- Select Commodity --</option>
                <option value="Fresh Organic BPT Paddy Rice">Fresh Organic BPT Paddy Rice</option>
                <option value="Guntur Red Chilli (Powder/Whole)">Guntur Red Chilli (Whole/Powder)</option>
                <option value="Fresh Farm Black Gram">Fresh Farm Black Gram (Urad)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-gray-700 mb-1">{t('quantity')} *</label>
                <input type="number" min="1" required placeholder="e.g. 50" value={quantity} onChange={e => { setQuantity(e.target.value); setFormError(''); }} className="w-full bg-agri-bg border border-agri-200 rounded-xl p-2.5" />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Unit</label>
                <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full bg-agri-bg border border-agri-200 rounded-xl p-2.5">
                  <option value="kg">kg</option>
                  <option value="Quintal">Quintal</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">{t('delivery_address')} *</label>
            <input type="text" required value={address} onChange={e => setAddress(e.target.value)} placeholder="Full street address and landmark" className="w-full bg-agri-bg border border-agri-200 rounded-xl p-2.5" />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-3.5 rounded-xl shadow transition">
            {loading ? t('loading') : t('order_now')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ConsumerMarket;
