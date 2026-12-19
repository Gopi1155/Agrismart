import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getAuthHeaders } from '../utils/authFetch';
import { DistrictSupportData } from '../types';
import AgriSmartBanner from '../components/AgriSmartBanner';
import BackButton from '../components/BackButton';
import SpeechMicButton from '../components/SpeechMicButton';
import { PhoneCall, MapPin, Clock, UserCheck, Send, CheckCircle2, AlertCircle, ShieldCheck, Mail } from 'lucide-react';
import { ALL_INDIA_STATES } from '../utils/indiaTerritories';

const ContactUs: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [selectedDistrict, setSelectedDistrict] = useState<string>(user?.district || localStorage.getItem('agrismart_user_district') || 'Guntur');
  const [supportData, setSupportData] = useState<DistrictSupportData | null>(null);
  const [districtsList, setDistrictsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Message Form State
  const [senderName, setSenderName] = useState(user?.name || '');
  const [senderPhone, setSenderPhone] = useState(user?.phone || '');
  const [subject, setSubject] = useState('General District Service Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user?.district) {
      setSelectedDistrict(user.district);
    }
    if (user?.name) setSenderName(user.name);
    if (user?.phone) setSenderPhone(user.phone);
  }, [user]);

  useEffect(() => {
    fetchAllDistricts();
  }, []);

  useEffect(() => {
    if (selectedDistrict) {
      fetchDistrictSupport(selectedDistrict);
    }
  }, [selectedDistrict]);

  const fetchAllDistricts = async () => {
    try {
      const res = await fetch('/api/district-services/all', {
        headers: getAuthHeaders(false)
      });
      const data = await res.json();
      if (data.success) {
        setDistrictsList(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const groupedDistricts = useMemo(() => {
    const groups: { [state: string]: any[] } = {};
    if (districtsList && districtsList.length > 0) {
      districtsList.forEach(item => {
        const s = item.state || 'India';
        if (!groups[s]) groups[s] = [];
        groups[s].push(item);
      });
    }
    return groups;
  }, [districtsList]);

  const fetchDistrictSupport = async (dist: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/district-services/support?district=${encodeURIComponent(dist)}`, {
        headers: getAuthHeaders(false)
      });
      const data = await res.json();
      if (data.success) {
        setSupportData(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!senderName.trim() || !senderPhone.trim() || !message.trim()) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/district-services/send-message', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: senderName,
          phone: senderPhone,
          userRole: user?.role || 'GUEST',
          district: user?.district || selectedDistrict,
          subject,
          message
        })
      });

      const data = await res.json();

      if (data.success) {
        setSuccessMsg(data.message);
        setMessage('');
      } else {
        throw new Error(data.message || 'Failed to send message');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send message to district team');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <BackButton />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-agri-700 via-agri-600 to-agri-800 text-white rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-amber-400 text-gray-950 font-black px-3 py-1 rounded-full text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>AgriSmart Official Support</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black">
            District-Wise AgriSmart Service Support
          </h1>
          <p className="text-xs sm:text-sm text-green-100 font-medium leading-relaxed">
            Contact your local district team directly or send a message to your AgriSmart Service Manager.
          </p>
        </div>
      </div>

      <AgriSmartBanner />

      {/* District Selector & Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* District Hotline & Details Card */}
        <div className="space-y-6">
          
          <div className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-5">
            
            {/* When Logged In with Registered District: Visible ONLY for their mentioned district */}
            {user?.district ? (
              <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-500/30 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                      📍
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider block">
                        Your Registered District Office
                      </span>
                      <h4 className="text-base font-black text-gray-900 leading-tight">
                        {user.district} {user.state ? `(${user.state})` : ''}
                      </h4>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center space-x-1 shadow-sm shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Registered</span>
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800 font-medium mt-2">
                  🔒 Locked to your registered administrative district. Your inquiry will be directly routed to your local nodal team.
                </p>
              </div>
            ) : (
              /* For Unregistered/Guest Users: Comprehensive All-India District Selector Across All 28 States & UTs */
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-black text-gray-800 uppercase">
                    Select District Support (All India)
                  </label>
                  <span className="text-[10px] text-agri-700 font-extrabold">28 States & UTs</span>
                </div>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full bg-agri-bg border border-agri-200 rounded-2xl px-4 py-3 text-sm font-bold text-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-500"
                >
                  {Object.keys(groupedDistricts).length > 0 ? (
                    Object.entries(groupedDistricts).map(([stateName, items]) => (
                      <optgroup key={stateName} label={stateName}>
                        {items.map(d => (
                          <option key={d.district} value={d.district}>
                            📍 {d.district} ({stateName}) — Hotline: {d.serviceNumber}
                          </option>
                        ))}
                      </optgroup>
                    ))
                  ) : (
                    ALL_INDIA_STATES.map(s => (
                      <optgroup key={s.state} label={s.state}>
                        {s.districts.map(d => (
                          <option key={d} value={d}>
                            📍 {d} ({s.state})
                          </option>
                        ))}
                      </optgroup>
                    ))
                  )}
                </select>
              </div>
            )}

            {loading ? (
              <div className="py-8 text-center text-agri-700 font-bold text-xs animate-pulse">
                Fetching District Support Hotline...
              </div>
            ) : supportData ? (
              <div className="space-y-4">
                
                {/* Dial Card */}
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-gray-950 p-6 rounded-2xl text-center space-y-2 shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-gray-900">
                    {supportData.district} Official Service Hotline
                  </p>
                  <a
                    href={`tel:${supportData.serviceNumber.replace(/[^0-9+]/g, '')}`}
                    className="text-3xl font-black text-gray-950 flex items-center justify-center space-x-3 hover:scale-105 transition transform"
                  >
                    <PhoneCall className="w-8 h-8 animate-bounce text-white" />
                    <span>{supportData.serviceNumber}</span>
                  </a>
                  <p className="text-xs font-extrabold text-gray-900">
                    Click to call AgriSmart District Manager directly
                  </p>
                </div>

                {/* Manager & Hub Details */}
                <div className="bg-agri-50 p-5 rounded-2xl border border-agri-200 space-y-3.5 text-xs text-gray-800">
                  
                  <div className="flex items-start space-x-3">
                    <UserCheck className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-gray-900 block">District Service Manager</span>
                      <span className="text-gray-700 font-medium text-sm">{supportData.serviceTeamLead}</span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Clock className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-gray-900 block">Operating Hours</span>
                      <span className="text-gray-700 font-medium">{supportData.operatingHours}</span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-gray-900 block">District Coordination Hub</span>
                      <span className="text-gray-700 font-medium">{supportData.officeAddress}</span>
                    </div>
                  </div>

                </div>

              </div>
            ) : null}

          </div>

        </div>

        {/* Send Message Form */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-agri-100 shadow-sm space-y-5">
          <div className="space-y-1 border-b border-gray-100 pb-3">
            <span className="text-[10px] font-extrabold uppercase bg-agri-100 text-agri-800 px-2.5 py-0.5 rounded-full">
              District Service Desk
            </span>
            <h2 className="text-xl font-black text-gray-900 mt-1">
              Send Message to {selectedDistrict} District Team
            </h2>
            <p className="text-xs text-gray-500">
              Submit your inquiry or service request to the AgriSmart Manager in {selectedDistrict}.
            </p>
          </div>

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs space-y-1 font-bold flex items-start space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs flex items-center space-x-2 font-bold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form noValidate onSubmit={handleSendMessage} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-extrabold text-gray-700 mb-1">Your Full Name *</label>
                <div className="relative">
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={e => setSenderName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full bg-agri-bg border border-agri-200 rounded-xl pl-3 pr-11 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-agri-500"
                  />
                  <SpeechMicButton
                    value={senderName}
                    onResult={setSenderName}
                    mode="replace"
                    ariaLabel="Speak your full name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={senderPhone}
                  onChange={e => setSenderPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-agri-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1">Inquiry Topic / Subject</label>
              <select
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-semibold text-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-500"
              >
                <option value="General District Service Inquiry">General District Service Inquiry</option>
                <option value="Fertilizer / Supply Order Support">Fertilizer / Supply Order Support</option>
                <option value="Equipment Rental Booking Assistance">Equipment Rental Booking Assistance</option>
                <option value="Harvested Crop Sale Assistance">Harvested Crop Sale Assistance</option>
                <option value="Account Registration & Verification Help">Account Registration & Verification Help</option>
                <option value="Transportation / Delivery Issue">Transportation / Delivery Issue</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-extrabold text-gray-700 mb-1">Your Message / Requirement *</label>
              <div className="relative">
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Describe your requirement, required fertilizers, crop listing, or service needed..."
                  className="w-full bg-agri-bg border border-agri-200 rounded-2xl p-3 pr-12 text-xs focus:outline-none focus:ring-2 focus:ring-agri-500"
                />
                <SpeechMicButton
                  value={message}
                  onResult={setMessage}
                  mode="append"
                  position="top"
                  size="md"
                  ariaLabel="Speak your message or requirement"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-agri-700 hover:bg-agri-800 text-white font-black py-3.5 rounded-2xl text-xs shadow-lg transition flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <span>Sending Message to District Team...</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Message to {selectedDistrict} Manager</span>
                </>
              )}
            </button>

          </form>

        </div>

      </div>

    </div>
  );
};

export default ContactUs;
