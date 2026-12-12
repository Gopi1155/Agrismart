import React, { useState, useEffect } from 'react';
import { DistrictSupportData } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getAuthHeaders } from '../utils/authFetch';
import { PhoneCall, Clock, MapPin, X, ShieldCheck, Send, Building2, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  district?: string;
  role?: string;
  onClose: () => void;
}

const ALL_SUPPORT_ROLES = [
  { role: 'FARMER', label: 'Farmer', icon: '🌾' },
  { role: 'AGRI_SHOP', label: 'Agri Shop', icon: '🏪' },
  { role: 'DELIVERY_PARTNER', label: 'Logistics', icon: '🚚' },
  { role: 'EQUIPMENT_PROVIDER', label: 'Machinery', icon: '🚜' },
  { role: 'SERVICE_PROVIDER', label: 'Services', icon: '🛠️' },
  { role: 'CONSUMER', label: 'Consumer', icon: '🛒' },
  { role: 'AQUACULTURE', label: 'Aqua', icon: '🐟' }
];

const DistrictSupportWidget: React.FC<Props> = ({ district: initialDistrict, role: propRole, onClose }) => {
  const { user, isAuthenticated } = useAuth();

  // Strictly require authenticated user and lock to their registered district
  const selectedDistrict = user?.district || initialDistrict || 'Guntur';
  const selectedState = user?.state || 'Andhra Pradesh';

  const initialRole = user?.role || propRole || 'FARMER';
  const [activeRole, setActiveRole] = useState<string>(initialRole);

  const [supportData, setSupportData] = useState<DistrictSupportData | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role) {
      setActiveRole(user.role);
    } else if (propRole) {
      setActiveRole(propRole);
    }
  }, [user?.role, propRole]);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchSupportInfo(selectedDistrict);
    }
  }, [selectedDistrict, isAuthenticated, user]);

  const fetchSupportInfo = async (dist: string) => {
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

  if (!isAuthenticated || !user) return null;

  const getRoleSupportMeta = (r: string) => {
    switch (r) {
      case 'AGRI_SHOP':
        return {
          title: 'Agri Inputs & Shop Licensing',
          icon: '🏪',
          badge: 'Fertilizer & Seed Regulatory Desk',
          serviceTitle: 'Input Licensing & Allocation Service Line',
          teamLeadLabel: 'District Agriculture Officer (DAO Inputs)',
          teamLeadName: supportData ? `${supportData.serviceTeamLead} (DAO Inputs Wing)` : 'District Agriculture Officer',
          department: 'District Agriculture Office, Inputs & Regulatory Cell',
          scope: 'Fertilizer retail allocations, seed dealer license renewal, GST input permits, subsidized stock logistics.',
          callButtonText: 'Call Shop Licensing Desk'
        };
      case 'DELIVERY_PARTNER':
        return {
          title: 'Logistics & Rural Freight Fleet',
          icon: '🚚',
          badge: 'Rural Freight & Transit Desk',
          serviceTitle: 'Agricultural Freight Transit Hotline',
          teamLeadLabel: 'Regional Transport & Logistics Lead',
          teamLeadName: supportData ? `${supportData.serviceTeamLead} (Freight Transit Desk)` : 'Regional Transport Coordinator',
          department: 'Integrated Market Yard Logistics & Regional Transit Cell',
          scope: 'Inter-mandal green transit corridors, agricultural waybills, weighbridge permits, delivery dispute resolution.',
          callButtonText: 'Call Logistics Dispatch Lead'
        };
      case 'EQUIPMENT_PROVIDER':
        return {
          title: 'Machinery & Equipment Provider',
          icon: '🚜',
          badge: 'CHC & Mechanization Nodal Desk',
          serviceTitle: 'Farm Mechanization & CHC Hotline',
          teamLeadLabel: 'District Agricultural Engineer (Mechanization)',
          teamLeadName: supportData ? `${supportData.serviceTeamLead} (CHC Nodal Desk)` : 'District Mechanization Officer',
          department: 'Custom Hiring Centers (CHC) & Farm Mechanization Hub',
          scope: 'CHC machinery accreditation, standardized rental rates, equipment transit permits, subsidized implement dispatch.',
          callButtonText: 'Call CHC Mechanization Officer'
        };
      case 'SERVICE_PROVIDER':
        return {
          title: 'Technical Service Provider',
          icon: '🛠️',
          badge: 'Agri Drone & Soil Lab Desk',
          serviceTitle: 'Technical Agronomy & Drone Hotline',
          teamLeadLabel: 'Senior Agronomist & Drone Operations Lead',
          teamLeadName: supportData ? `${supportData.serviceTeamLead} (Agronomy Desk)` : 'Technical Services Coordinator',
          department: 'District Agricultural Technology Agency (ATMA) & Soil Lab',
          scope: 'DGCA drone flight clearance, soil testing lab referrals, technical service agreements, equipment calibration.',
          callButtonText: 'Call Technical Services Lead'
        };
      case 'CONSUMER':
        return {
          title: 'Direct Buyer & Consumer',
          icon: '🛒',
          badge: 'Rythu Bazaar Consumer Desk',
          serviceTitle: 'Direct Farm-to-Consumer Market Hotline',
          teamLeadLabel: 'Rythu Bazaar & Direct Marketing Officer',
          teamLeadName: supportData ? `${supportData.serviceTeamLead} (Consumer Desk)` : 'Direct Marketing Officer',
          department: 'Civil Supplies & District Direct Consumer Market Desk',
          scope: 'Direct farm order delivery, farm-gate price verification, produce quality complaints, bulk procurement assistance.',
          callButtonText: 'Call Consumer Helpdesk'
        };
      case 'AQUACULTURE':
      case 'AQUACULTURE_PROVIDER':
        return {
          title: 'Aquaculture & Fisheries',
          icon: '🐟',
          badge: 'District Fisheries & CAA Desk',
          serviceTitle: 'District Fisheries & Aqua Emergency Hotline',
          teamLeadLabel: 'District Fisheries Development Officer (DFO)',
          teamLeadName: supportData ? `${supportData.serviceTeamLead} (Fisheries Desk)` : 'District Fisheries Officer',
          department: 'District Fisheries Complex & Coastal Aquaculture Authority Cell',
          scope: 'Pond water disease testing, CAA certificate renewal, subsidized aqua power tariffs, seed lot verification.',
          callButtonText: 'Call Fisheries Support Desk'
        };
      case 'FARMER':
      default:
        return {
          title: 'Farmer Support & Kisan Mandi',
          icon: '🌾',
          badge: 'Kisan Sahayata & Mandi Desk',
          serviceTitle: 'Official Kisan Sahayata Hotline',
          teamLeadLabel: 'District Agriculture Extension Lead',
          teamLeadName: supportData ? supportData.serviceTeamLead : 'District Agriculture Extension Officer',
          department: 'Integrated District Collectorate & APMC Agriculture Complex',
          scope: 'MSP mandi procurement, crop advisory, pest & disease escalation, subsidized seeds, PM-Kisan help.',
          callButtonText: 'Call Farmer Kisan Hotline'
        };
    }
  };

  const meta = getRoleSupportMeta(activeRole);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-agri-100 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-agri-700 text-white p-5 flex justify-between items-start relative shrink-0">
          <div>
            <span className="inline-flex items-center space-x-1 text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>AgriSmart Official Hub</span>
            </span>
            <h3 className="text-xl font-extrabold flex items-center gap-2">
              <span>{meta.icon}</span>
              <span>{meta.title}</span>
            </h3>
            <p className="text-xs text-green-100 mt-0.5">
              {meta.badge} — {selectedDistrict} ({selectedState || supportData?.state || 'Andhra Pradesh'})
            </p>
          </div>
          <button onClick={onClose} className="text-white hover:bg-agri-600 p-1.5 rounded-xl transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-3.5 overflow-y-auto">

          {/* Locked District Service Desk Card - Exclusively for Registered / Selected District (No Dropdown Selector) */}
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-500/30 rounded-2xl p-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                  📍
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider block">
                    {user?.district ? 'Registered District Service Desk' : 'Designated District Service Desk'}
                  </span>
                  <h4 className="text-base font-black text-gray-900 leading-tight">
                    {selectedDistrict} ({selectedState || supportData?.state || 'Andhra Pradesh'})
                  </h4>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center space-x-1 shadow-sm shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{user?.district ? 'Registered' : 'Assigned'}</span>
              </span>
            </div>
            <p className="text-[11px] text-emerald-800 font-medium mt-2">
              🔒 Locked to your verified administrative district. Official assistance and nodal service providers are restricted exclusively to {selectedDistrict} ({selectedState || supportData?.state || 'Andhra Pradesh'}).
            </p>
          </div>

          {loading ? (
            <div className="py-6 text-center text-agri-700 font-semibold animate-pulse text-sm">
              Loading {meta.title} Details...
            </div>
          ) : supportData ? (
            <div className="space-y-3 bg-agri-50/70 p-4 rounded-2xl border border-agri-100">
              
              {/* Service Number Card */}
              <div className="bg-white p-3.5 rounded-xl border border-agri-200 text-center space-y-1.5 shadow-sm">
                <p className="text-[11px] text-gray-500 uppercase font-black tracking-wider">
                  {meta.serviceTitle}
                </p>
                <a
                  href={`tel:${supportData.serviceNumber.replace(/[^0-9+]/g, '')}`}
                  className="text-2xl font-black text-agri-700 flex items-center justify-center space-x-2 hover:text-agri-600 transition"
                >
                  <PhoneCall className="w-5 h-5 text-amber-500 animate-bounce" />
                  <span>{supportData.serviceNumber}</span>
                </a>
                <p className="text-[10px] text-gray-500 font-medium">Click to dial official {meta.title} team</p>
              </div>

              {/* Department & Officer */}
              <div className="flex items-start space-x-2.5 text-xs">
                <Building2 className="w-4 h-4 text-agri-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-gray-900 block">{meta.teamLeadLabel}</span>
                  <span className="text-gray-700 font-semibold">{meta.teamLeadName}</span>
                </div>
              </div>

              {/* Scope of Support */}
              <div className="flex items-start space-x-2.5 text-xs">
                <Briefcase className="w-4 h-4 text-agri-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-gray-900 block">Department & Assistance Scope</span>
                  <span className="text-gray-600 text-[11px] leading-relaxed block">{meta.scope}</span>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start space-x-2.5 text-xs">
                <Clock className="w-4 h-4 text-agri-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-gray-900 block">Operating Hours</span>
                  <span className="text-gray-600 font-medium">{supportData.operatingHours}</span>
                </div>
              </div>

              {/* Office Address */}
              <div className="flex items-start space-x-2.5 text-xs">
                <MapPin className="w-4 h-4 text-agri-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-gray-900 block">District Authority Hub</span>
                  <span className="text-gray-600 font-medium">{supportData.officeAddress}</span>
                </div>
              </div>

            </div>
          ) : null}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <a
              href={`tel:${supportData?.serviceNumber.replace(/[^0-9+]/g, '') || ''}`}
              className="w-full bg-agri-700 hover:bg-agri-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow transition"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{meta.callButtonText}</span>
            </a>
            <button
              onClick={() => {
                onClose();
                navigate(`/contact-us?role=${activeRole}&district=${encodeURIComponent(selectedDistrict)}`);
              }}
              className="w-full bg-amber-500 hover:bg-amber-600 text-gray-950 font-extrabold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 shadow transition"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </div>

          <p className="text-[10px] text-gray-500 text-center font-medium">
            🔒 AgriSmart protects user privacy. Official district coordination lines are managed under state agricultural directives.
          </p>

        </div>
      </div>
    </div>
  );
};

export default DistrictSupportWidget;
