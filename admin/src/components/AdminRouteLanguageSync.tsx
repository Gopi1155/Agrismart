import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const clearAdminGoogTransCookies = () => {
  const hostname = window.location.hostname;
  document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  if (hostname.includes('.')) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${hostname};`;
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${hostname};`;
  }
};

const restoreAdminGoogleOriginal = () => {
  try {
    const frames = document.querySelectorAll('iframe.goog-te-banner-frame, iframe.VIpgJd-ZVi9od-ORHb-OEVmcd');
    frames.forEach((frame) => {
      try {
        const doc = (frame as HTMLIFrameElement).contentDocument || (frame as HTMLIFrameElement).contentWindow?.document;
        if (!doc) return;
        const restoreBtn = doc.querySelector('#\\:1\\.restore, button[id$=".restore"], a[id$=".restore"]') as HTMLElement | null;
        if (restoreBtn) restoreBtn.click();
      } catch {
        // Ignore cross-origin frame access
      }
    });
  } catch {
    // Ignore
  }
};

export const applyDistrictAdminTranslation = (code: string, forceRescan: boolean = false) => {
  try {
    const hostname = window.location.hostname;
    if (code === 'en') {
      clearAdminGoogTransCookies();
      document.documentElement.lang = 'en';
      restoreAdminGoogleOriginal();
      const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
      if (select && Array.from(select.options).some(o => o.value === 'en') && select.value !== 'en') {
        select.value = 'en';
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return;
    }

    document.cookie = `googtrans=/en/${code}; path=/;`;
    if (hostname.includes('.')) {
      document.cookie = `googtrans=/en/${code}; path=/; domain=${hostname};`;
      document.cookie = `googtrans=/en/${code}; path=/; domain=.${hostname};`;
    }

    const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
    if (select && select.options && select.options.length > 0) {
      if (forceRescan && select.value === code) {
        const enVal = Array.from(select.options).some(o => o.value === 'en') ? 'en' : '';
        select.value = enVal;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        setTimeout(() => {
          select.value = code;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }, 80);
      } else if (select.value !== code) {
        select.value = code;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else {
      setTimeout(() => {
        const delayed = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
        if (delayed && delayed.options && delayed.options.length > 0 && delayed.value !== code) {
          delayed.value = code;
          delayed.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }, 400);
    }
  } catch (e) {
    console.warn('District Admin translation notice:', e);
  }
};

export const AdminRouteLanguageSync: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    let currentUser: any = {};
    try {
      currentUser = JSON.parse(localStorage.getItem('agrismart_user') || '{}');
    } catch (e) {}

    const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

    // 🇬🇧 SUPER ADMIN: Standard system language is strictly ENGLISH
    if (isSuperAdmin) {
      applyDistrictAdminTranslation('en', false);
      return;
    }

    // 🇮🇳 DISTRICT ADMIN: Translates based on District Admin's selected regional language
    const districtAdminLang = localStorage.getItem('agrismart_district_admin_lang') || currentUser?.preferredLanguage || 'en';

    if (districtAdminLang && districtAdminLang !== 'en') {
      // Immediate translation sweep
      const t1 = setTimeout(() => {
        applyDistrictAdminTranslation(districtAdminLang, true);
      }, 100);

      // Secondary sweep when request cards and user tables render
      const t2 = setTimeout(() => {
        applyDistrictAdminTranslation(districtAdminLang, false);
      }, 400);

      // Third sweep when dynamic requests or catalog polling finishes
      const t3 = setTimeout(() => {
        applyDistrictAdminTranslation(districtAdminLang, false);
      }, 950);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else {
      applyDistrictAdminTranslation('en', false);
    }
  }, [location.pathname, location.search]);

  return null;
};

export default AdminRouteLanguageSync;
