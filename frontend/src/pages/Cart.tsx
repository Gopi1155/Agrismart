import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import AgriSmartBanner from '../components/AgriSmartBanner';
import BackButton from '../components/BackButton';
import SpeechMicButton from '../components/SpeechMicButton';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';

const Cart: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmitRequest = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (cart.length === 0) return;

    setLoading(true);
    setError('');

    try {
      const itemsPayload = cart.map(item => ({
        productId: item.product._id,
        title: item.product.name,
        category: item.product.category,
        brand: item.product.brand,
        quantity: item.quantity,
        packSize: item.product.packSize,
        unitPrice: item.product.price
      }));

      const payload = {
        requestType: 'FERTILIZER',
        items: itemsPayload,
        totalAmount,
        userNotes: notes,
        location: {
          village: user?.village || '',
          mandal: user?.mandal || '',
          district: user?.district || 'Guntur',
          state: user?.state || 'Andhra Pradesh',
          address: user?.address || ''
        }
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

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit request');
      }

      clearCart();
      navigate(`/requests/${data.data._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <BackButton />

      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('cart')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">🌾 {t('shopping_cart')}</h1>
        </div>
        <ShoppingBag className="w-10 h-10 text-amber-400 shrink-0" />
      </div>

      <AgriSmartBanner />

      {cart.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center space-y-4">
          <div className="text-5xl">🛒</div>
          <h2 className="text-xl font-extrabold text-gray-900">Your Request Cart is Empty</h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Browse our fertilizers, seeds, and agro-inputs catalog to add items to your AgriSmart request.
          </p>
          <Link
            to="/fertilizers"
            className="inline-flex items-center space-x-2 bg-agri-700 hover:bg-agri-800 text-white font-bold px-6 py-3 rounded-xl text-xs shadow transition"
          >
            <span>Browse Fertilizers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            
            <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-3">
                Requested Inputs ({cart.length} Products)
              </h3>

              {cart.map(item => (
                <div key={item.product._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-100 pb-4 gap-3">
                  
                  <div className="flex items-center space-x-3">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="w-16 h-16 object-cover rounded-xl border border-agri-100 shrink-0"
                    />
                    <div>
                      <span className="text-[10px] font-bold text-amber-600 uppercase">{item.product.brand}</span>
                      <h4 className="text-sm font-bold text-gray-900">{item.product.name}</h4>
                      <p className="text-xs text-agri-700 font-extrabold">₹{item.product.price} / {item.product.packSize}</p>
                    </div>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center justify-between w-full sm:w-auto space-x-4">
                    <div className="flex items-center space-x-2 bg-agri-bg p-1 rounded-xl border border-agri-200">
                      <button
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        className="p-1 hover:bg-white rounded-lg text-gray-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-gray-900 px-2">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        className="p-1 hover:bg-white rounded-lg text-gray-700"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-black text-gray-900">
                      ₹{item.product.price * item.quantity}
                    </span>

                    <button
                      onClick={() => removeFromCart(item.product._id)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>

          {/* Request Summary & Coordination Form */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 space-y-4">
              
              <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-3">
                AgriSmart Request Summary
              </h3>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Input Subtotal:</span>
                  <span className="font-bold text-gray-900">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>AgriSmart Coordination Fee:</span>
                  <span className="font-bold text-emerald-600">FREE</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Logistics:</span>
                  <span className="font-bold text-agri-700">District Partner Assigned</span>
                </div>
                <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-100">
                  <span>Estimated Total Amount:</span>
                  <span className="text-agri-700">₹{totalAmount}</span>
                </div>
              </div>

              {/* Delivery Location Notice */}
              <div className="bg-agri-50 p-3 rounded-xl border border-agri-200 text-xs space-y-1">
                <span className="font-bold text-agri-900 block">Delivery Destination</span>
                <p className="text-gray-700 text-[11px]">
                  {user ? `${user.village}, ${user.mandal}, ${user.district} (${user.state})` : 'Log in to select location'}
                </p>
              </div>

              {/* Requirement Notes */}
              <div>
                <label htmlFor="cart-order-notes" className="block text-xs font-bold text-gray-700 mb-1">Additional Notes for AgriSmart Team</label>
                <div className="relative">
                  <textarea
                    id="cart-order-notes"
                    rows={2}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. Urgent required by Friday morning for crop transplantation"
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl p-2.5 pr-11 text-xs focus:outline-none focus:ring-2 focus:ring-agri-500"
                  />
                  <SpeechMicButton
                    value={notes}
                    onResult={setNotes}
                    mode="append"
                    position="top"
                    ariaLabel="Speak additional order notes"
                  />
                </div>
              </div>

              <button
                onClick={handleSubmitRequest}
                disabled={loading}
                className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-3 rounded-xl text-xs shadow-lg transition flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <span>Submitting Request to AgriSmart...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit Request to AgriSmart</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-gray-500 text-center">
                🔒 AgriSmart Service Team verifies availability & pricing with local verified Agri Shops before payment.
              </p>

            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default Cart;
