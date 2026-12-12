import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage, applyGoogleTranslation } from '../context/LanguageContext';

export const RouteLanguageSync: React.FC = () => {
  const location = useLocation();
  const { language } = useLanguage();
  const prevPathRef = useRef(location.pathname + location.search);

  useEffect(() => {
    const currentPath = location.pathname + location.search;
    const routeChanged = prevPathRef.current !== currentPath;
    prevPathRef.current = currentPath;

    // Only rescan newly mounted route views when the URL changes while non-English is active
    if (!routeChanged || !language || language === 'en') return;

    const timer = setTimeout(() => {
      applyGoogleTranslation(language, true);
    }, 200);

    return () => clearTimeout(timer);
  }, [location.pathname, location.search, language]);

  return null;
};

export default RouteLanguageSync;
