const mongoose = require('mongoose');
const Request = require('../models/Request');
const { memoryStore } = require('../config/db');
const mandiController = require('./mandiController');
const weatherController = require('./weatherController');

const invokeController = (fn, req) =>
  new Promise((resolve) => {
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        resolve({ status: this.statusCode, data: payload });
      }
    };
    Promise.resolve()
      .then(() => fn(req, res))
      .catch(() => resolve({ status: 500, data: null }));
  });

const normalizeUnitToQuintals = (quantity, unit) => {
  const qty = Math.max(0.1, Number(quantity) || 1);
  const u = String(unit || 'Quintal').toLowerCase();
  if (u.includes('ton')) return { quintals: qty * 10, unitToQtlFactor: 10 };
  if (u.includes('bag')) return { quintals: qty * 0.5, unitToQtlFactor: 0.5 };
  if (u.includes('kg')) return { quintals: qty / 100, unitToQtlFactor: 0.01 };
  return { quintals: qty, unitToQtlFactor: 1 };
};

const isPerishableCrop = (cropName = '', category = '') => {
  const hay = `${cropName} ${category}`.toLowerCase();
  return /(vegetable|fruit|tomato|onion|potato|brinjal|chilli|banana|papaya|mango|okra|spinach|leaf|fish|prawn|shrimp)/.test(
    hay
  );
};

const cleanCropTerm = (crop = '') =>
  String(crop || '')
    .split('/')[0]
    .replace(/\(.*?\)/g, '')
    .trim();

const findMatchingBuyerRequests = async (cropTerm) => {
  const term = cleanCropTerm(cropTerm).toLowerCase();
  let dbReqs = [];
  if (mongoose.connection.readyState === 1) {
    try {
      dbReqs = await Request.find({
        requestType: { $in: ['CONSUMER_PURCHASE', 'CROP_SELLING', 'CROP_SALE'] },
        status: { $nin: ['CANCELLED', 'REJECTED', 'COMPLETED'] }
      })
        .sort({ createdAt: -1 })
        .limit(40)
        .lean();
    } catch {
      dbReqs = [];
    }
  }

  const memReqs = (memoryStore.requests || []).filter(
    (r) =>
      ['CONSUMER_PURCHASE', 'CROP_SELLING', 'CROP_SALE'].includes(String(r.requestType || '').toUpperCase()) &&
      !['CANCELLED', 'REJECTED', 'COMPLETED'].includes(String(r.status || '').toUpperCase())
  );

  const seen = new Set();
  const combined = [];
  for (const r of [...memReqs, ...dbReqs]) {
    const k = r.requestId || String(r._id);
    if (!seen.has(k)) {
      seen.add(k);
      combined.push(r);
    }
  }

  const buyerOrders = [];
  let competingListingsCount = 0;

  for (const r of combined) {
    const rType = String(r.requestType || '').toUpperCase();
    const itemTitles = Array.isArray(r.items) ? r.items.map((i) => i.title || '').join(' ') : '';
    const cropTitle = r.cropDetails?.cropName || '';
    const hay = `${itemTitles} ${cropTitle} ${r.userNotes || ''}`.toLowerCase();
    const matches = !term || hay.includes(term);

    if (!matches) continue;

    if (rType === 'CONSUMER_PURCHASE') {
      buyerOrders.push(r);
    } else {
      competingListingsCount += 1;
    }
  }

  return { buyerOrders: buyerOrders.slice(0, 4), competingListingsCount };
};

// @desc    AgriPrice AI – Smart Selling Intelligence (Mandi comparison, trend, buyer offers & revenue estimator)
// @route   POST /api/ai/selling-intelligence
// @access  Private
exports.getSellingIntelligence = async (req, res) => {
  try {
    const {
      crop = 'Tomato',
      quantity = 10,
      unit = 'Quintal',
      grade = 'Grade A (Premium)',
      district,
      state,
      expectedPrice,
      storageReady = true
    } = req.body || {};

    const cleanCrop = String(crop || 'Tomato').trim();
    const searchTerm = cleanCropTerm(cleanCrop) || cleanCrop;
    const targetDistrict = String(district || req.user?.district || 'Guntur').trim();
    const targetState = String(state || req.user?.state || 'Andhra Pradesh').trim();
    const { quintals, unitToQtlFactor } = normalizeUnitToQuintals(quantity, unit);
    const gradeStr = String(grade || 'Grade A (Premium)');

    const [homeMandiRes, stateMandiRes, weatherRes, buyerMatch] = await Promise.all([
      invokeController(mandiController.getMandiPrices, {
        query: { state: targetState, district: targetDistrict, crop: searchTerm }
      }),
      invokeController(mandiController.getMandiPrices, {
        query: { state: targetState, district: 'ALL', crop: searchTerm }
      }),
      invokeController(weatherController.getWeather, {
        query: { district: targetDistrict, state: targetState }
      }),
      findMatchingBuyerRequests(searchTerm)
    ]);

    let homeRows = homeMandiRes?.data?.data || [];
    let stateRows = stateMandiRes?.data?.data || [];

    // Fallback to broad state crop feed if specific crop filter returned empty
    if (homeRows.length === 0 && stateRows.length === 0) {
      const broadRes = await invokeController(mandiController.getMandiPrices, {
        query: { state: 'ALL', district: 'ALL', crop: searchTerm }
      });
      stateRows = broadRes?.data?.data || [];
    }

    const allMandiRows = [...homeRows, ...stateRows];
    const primaryCat = allMandiRows[0]?.category || '';
    const perishable = isPerishableCrop(cleanCrop, primaryCat);
    const liveWeather = weatherRes?.data?.weather || null;
    const condStr = String(liveWeather?.condition || 'Clear');
    const humidityVal = parseInt(String(liveWeather?.humidity || '62'), 10) || 62;
    const tempVal = Number(liveWeather?.temp ?? 29);
    const rainActive = /rain|drizzle|thunder|storm|shower/i.test(condStr);

    const adjustForGrade = (row) => {
      const minP = Number(row.minPrice || 0);
      const modalP = Number(row.modalPrice || 0);
      const maxP = Number(row.maxPrice || modalP);
      if (/grade a|premium/i.test(gradeStr)) {
        return Math.round(modalP + (maxP - modalP) * 0.35);
      }
      if (/commercial/i.test(gradeStr)) {
        return Math.round(minP + (modalP - minP) * 0.45);
      }
      return Math.round(modalP);
    };

    // Deduplicate APMC yards and build market offers
    const yardMap = new Map();
    for (const row of allMandiRows) {
      const key = `${row.market || row.district}::${row.district}`.toLowerCase();
      if (!yardMap.has(key)) {
        yardMap.set(key, row);
      }
    }

    const offers = [];
    let homeYardNetRevenue = 0;
    let homeYardRatePerQtl = 0;

    Array.from(yardMap.values())
      .slice(0, 6)
      .forEach((row) => {
        const isHome = String(row.district || '').toLowerCase() === targetDistrict.toLowerCase();
        const estRatePerQtl = adjustForGrade(row);
        const modalRatePerQtl = Number(row.modalPrice || estRatePerQtl);
        const transportPerQtl = isHome ? 35 : 115;
        const grossRevenue = Math.round(estRatePerQtl * quintals);
        const logisticsCost = Math.round(transportPerQtl * quintals);
        const netRevenue = Math.max(0, grossRevenue - logisticsCost);

        if (isHome && netRevenue > homeYardNetRevenue) {
          homeYardNetRevenue = netRevenue;
          homeYardRatePerQtl = estRatePerQtl;
        }

        offers.push({
          offerId: `apmc_${row.market}_${row.district}`,
          channelType: isHome ? 'LOCAL_APMC' : 'REGIONAL_APMC',
          buyerOrMarketName: `${row.market || `${row.district} APMC`} (${row.district})`,
          location: `${row.district}${row.state ? `, ${row.state}` : ''}`,
          commodity: row.commodity || cleanCrop,
          variety: row.variety || 'Standard',
          ratePerQuintal: estRatePerQtl,
          modalPrice: modalRatePerQtl,
          minPrice: Number(row.minPrice || 0),
          maxPrice: Number(row.maxPrice || estRatePerQtl),
          ratePerKg: Math.round(estRatePerQtl / 100),
          grossRevenue,
          logisticsCost,
          netRevenue,
          trend: row.trend || 'STABLE',
          isHomeDistrict: isHome,
          notes: isHome
            ? 'Same-district APMC yard with minimal transport cost & same-day auction settlement.'
            : `Inter-district APMC hub (${row.district}); deducts ~₹${transportPerQtl}/qtl estimated freight.`
        });
      });

    // Include real Consumer / Institutional Purchase Orders from AgriSmart platform
    buyerMatch.buyerOrders.forEach((order) => {
      const matchedItem = (order.items || []).find((i) =>
        !searchTerm || String(i.title || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
      const rawUnitPrice = Number(matchedItem?.unitPrice || 0);
      const fallbackRef = homeYardRatePerQtl || (offers[0]?.ratePerQuintal || 2200);
      const offerRatePerQtl = rawUnitPrice > 0 && rawUnitPrice < 500 ? rawUnitPrice * 100 : rawUnitPrice > 0 ? rawUnitPrice : Math.round(fallbackRef * 1.05);
      const grossRevenue = Math.round(offerRatePerQtl * quintals);

      offers.push({
        offerId: `buyer_${order.requestId || order._id}`,
        channelType: 'DIRECT_BUYER_ORDER',
        buyerOrMarketName: `AgriSmart Verified Buyer (${order.requestId || 'Order'})`,
        location: `${order.location?.district || targetDistrict}`,
        commodity: matchedItem?.title || cleanCrop,
        variety: 'Direct Consumer Demand',
        ratePerQuintal: offerRatePerQtl,
        modalPrice: offerRatePerQtl,
        minPrice: offerRatePerQtl,
        maxPrice: offerRatePerQtl,
        ratePerKg: Math.round(offerRatePerQtl / 100),
        grossRevenue,
        logisticsCost: 0,
        netRevenue: grossRevenue,
        trend: 'RISING',
        isHomeDistrict: true,
        notes: `Active platform buyer demand (${matchedItem?.quantity || ''} ${matchedItem?.packSize || 'units'}). Coordinated farmgate pickup via AgriSmart.`
      });
    });

    // Include Farmer Target Price comparison if provided
    const expectedNum = Number(expectedPrice);
    if (Number.isFinite(expectedNum) && expectedNum > 0) {
      const expectedPerQtl = unitToQtlFactor > 0 ? Math.round(expectedNum / unitToQtlFactor) : Math.round(expectedNum);
      const gross = Math.round(expectedPerQtl * quintals);
      offers.push({
        offerId: 'farmer_target_listing',
        channelType: 'AGRISMART_LISTING',
        buyerOrMarketName: 'Your Target AgriSmart Harvest Listing',
        location: `${targetDistrict}, ${targetState}`,
        commodity: cleanCrop,
        variety: gradeStr,
        ratePerQuintal: expectedPerQtl,
        modalPrice: expectedPerQtl,
        minPrice: expectedPerQtl,
        maxPrice: expectedPerQtl,
        ratePerKg: Math.round(expectedPerQtl / 100),
        grossRevenue: gross,
        logisticsCost: 0,
        netRevenue: gross,
        trend: 'STABLE',
        isHomeDistrict: true,
        notes: 'Your requested listing price matched by AgriSmart admin to verified buyers.'
      });
    }

    offers.sort((a, b) => b.netRevenue - a.netRevenue);

    const bestOffer = offers[0] || null;
    const referenceModal = homeYardRatePerQtl || bestOffer?.modalPrice || 0;
    const bestApmcOffer = offers.find((o) => o.channelType === 'LOCAL_APMC' || o.channelType === 'REGIONAL_APMC') || bestOffer;

    // Market Trend Analysis across matching yards
    const risingCount = allMandiRows.filter((r) => /rising|up/i.test(String(r.trend || ''))).length;
    const fallingCount = allMandiRows.filter((r) => /soft|fall|down/i.test(String(r.trend || ''))).length;
    const avgSpreadPct = allMandiRows.length
      ? Math.round(
          (allMandiRows.reduce((s, r) => {
            const m = Number(r.modalPrice || 1);
            return s + (Math.max(0, Number(r.maxPrice || m) - Number(r.minPrice || m)) / m);
          }, 0) /
            allMandiRows.length) *
            100
        )
      : 12;

    const overallTrend =
      risingCount > fallingCount
        ? 'RISING'
        : fallingCount > risingCount
        ? 'SOFTENING'
        : avgSpreadPct >= 18
        ? 'RISING'
        : 'STABLE';

    const canSafelyStore = Boolean(storageReady) && !perishable && !rainActive && humidityVal < 78;

    // Decision Support Verdict: When & Where to Sell
    let timingVerdict = 'SELL_NOW';
    let timingHeadline = 'Sell Now to Lock Current Market Rate';
    let whenReason = '';

    if (perishable || rainActive || humidityVal >= 78) {
      timingVerdict = 'SELL_NOW';
      timingHeadline = 'Sell Immediately (Within 24–48 Hours)';
      whenReason = perishable
        ? `${cleanCrop} is moisture/perishability sensitive; holding risks quality downgrade and weight loss.`
        : `Active ${targetDistrict} weather (${condStr}, ${humidityVal}% humidity) elevates post-harvest spoilage risk.`;
    } else if (overallTrend === 'RISING' && canSafelyStore) {
      timingVerdict = 'HOLD_3_TO_7_DAYS';
      timingHeadline = 'Hold 3–7 Days for Higher Auction Upside';
      whenReason = `Market arrivals show upward price momentum (${risingCount} rising signal(s), ${avgSpreadPct}% spread) and dry ${tempVal}°C weather supports safe short-term storage.`;
    } else if (overallTrend === 'SOFTENING') {
      timingVerdict = 'SELL_NOW';
      timingHeadline = 'Sell Promptly Before Further Softening';
      whenReason = 'Current mandi arrivals indicate softening prices; dispatching Grade-A sorted stock now protects revenue.';
    } else if (canSafelyStore) {
      timingVerdict = 'SPLIT_SALE_50_50';
      timingHeadline = 'Split Sale: Sell 50% Now, Hold 50% for 5–7 Days';
      whenReason = 'Prices are steady with healthy spread; selling half covers immediate cash needs while keeping upside optionality.';
    } else {
      timingVerdict = 'SELL_NOW';
      timingHeadline = 'Sell Now at Highest Verified Offer';
      whenReason = 'Immediate dispatch captures current modal benchmark without storage shrinkage.';
    }

    const potentialGainOverHomeYard =
      bestOffer && homeYardNetRevenue > 0 ? Math.max(0, bestOffer.netRevenue - homeYardNetRevenue) : 0;

    const whereReason = bestOffer
      ? bestOffer.channelType === 'DIRECT_BUYER_ORDER'
        ? `AgriSmart direct buyer demand offers the highest net return (₹${bestOffer.netRevenue.toLocaleString('en-IN')}) with zero transport deduction.`
        : bestOffer.isHomeDistrict
        ? `Your home yard (${bestOffer.buyerOrMarketName}) delivers the strongest net return after transport costs.`
        : `${bestOffer.buyerOrMarketName} pays ₹${bestOffer.ratePerQuintal}/qtl — beating home district net revenue by ₹${potentialGainOverHomeYard.toLocaleString('en-IN')} even after inter-district freight.`
      : `No live APMC arrivals matched "${searchTerm}" in ${targetState} today; submit a listing for AgriSmart buyer price discovery.`;

    const projectedLowQtl = referenceModal ? Math.round(referenceModal * (overallTrend === 'SOFTENING' ? 0.94 : 0.98)) : 0;
    const projectedHighQtl = referenceModal ? Math.round(referenceModal * (overallTrend === 'RISING' ? 1.09 : 1.04)) : 0;

    return res.json({
      success: true,
      crop: cleanCrop,
      quantityInput: Number(quantity) || 1,
      unit,
      normalizedQuintals: Number(quintals.toFixed(2)),
      grade: gradeStr,
      location: { district: targetDistrict, state: targetState },
      weatherSummary: liveWeather
        ? `${liveWeather.temp}°C, ${liveWeather.condition}, Humidity ${liveWeather.humidity}`
        : 'Weather telemetry unavailable',
      perishable,
      marketTrend: {
        direction: overallTrend,
        matchedYardsCount: offers.filter((o) => o.channelType.includes('APMC')).length,
        avgSpreadPct,
        activeBuyerOrdersCount: buyerMatch.buyerOrders.length,
        competingFarmerListingsCount: buyerMatch.competingListingsCount,
        projected7DayRateRange: referenceModal ? { minPerQuintal: projectedLowQtl, maxPerQuintal: projectedHighQtl } : null,
        projected7DayRevenueRange: referenceModal
          ? { minRevenue: Math.round(projectedLowQtl * quintals), maxRevenue: Math.round(projectedHighQtl * quintals) }
          : null
      },
      decisionSupport: {
        timingVerdict,
        timingHeadline,
        whenToSellReason: whenReason,
        whereToSellReason: whereReason,
        recommendedRatePerQuintal: bestApmcOffer?.ratePerQuintal || bestOffer?.ratePerQuintal || 0,
        recommendedChannel: bestOffer?.buyerOrMarketName || `${targetDistrict} APMC`,
        estimatedBestNetRevenue: bestOffer?.netRevenue || 0,
        homeYardNetRevenue,
        potentialGainOverHomeYard
      },
      offers
    });
  } catch (error) {
    console.error('Selling intelligence error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
