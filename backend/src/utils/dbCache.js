const mongoose = require('mongoose');
const ApiCache = require('../models/ApiCache');

// Bounded L1 in-memory cache paired with L2 MongoDB TTL cache
const MAX_L1_ENTRIES = 500;
const DB_OP_TIMEOUT_MS = 1200;
const l1Cache = new Map();

const isMongoConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

const withFastTimeout = (promise, ms = DB_OP_TIMEOUT_MS) => {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error('Cache DB timeout')), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timerId));
};

const setL1 = (key, value, expiresAtMs) => {
  if (l1Cache.size >= MAX_L1_ENTRIES && !l1Cache.has(key)) {
    const oldestKey = l1Cache.keys().next().value;
    if (oldestKey !== undefined) l1Cache.delete(oldestKey);
  }
  l1Cache.set(key, { value, expiresAt: expiresAtMs });
};

/**
 * Reads a cached value from L1 memory first, then L2 MongoDB (backfilling L1 on hit).
 * @param {string} key
 * @returns {Promise<{ value: any, layer: 'L1_MEMORY' | 'L2_MONGODB' } | null>}
 */
const getCachedValue = async (key) => {
  if (!key) return null;
  const now = Date.now();

  const l1Hit = l1Cache.get(key);
  if (l1Hit) {
    if (l1Hit.expiresAt > now) {
      return { value: l1Hit.value, layer: 'L1_MEMORY' };
    }
    l1Cache.delete(key);
  }

  if (!isMongoConnected()) return null;

  try {
    const doc = await withFastTimeout(
      ApiCache.findOne({ key, expiresAt: { $gt: new Date(now) } })
        .select('payload expiresAt')
        .lean()
    );
    if (!doc) return null;

    const expMs = new Date(doc.expiresAt).getTime();
    if (expMs > now) {
      setL1(key, doc.payload, expMs);
      return { value: doc.payload, layer: 'L2_MONGODB' };
    }
  } catch (err) {
    console.warn(`⚠️ Cache read fallback (${key}):`, err.message);
  }

  return null;
};

/**
 * Writes a value to L1 memory immediately and persists it to L2 MongoDB with TTL expiry.
 * @param {string} key
 * @param {any} value
 * @param {number} ttlMs
 * @param {string} [namespace]
 */
const setCachedValue = async (key, value, ttlMs, namespace = 'general') => {
  if (!key || !ttlMs || ttlMs <= 0) return;

  const expiresAtMs = Date.now() + ttlMs;
  setL1(key, value, expiresAtMs);

  if (!isMongoConnected()) return;

  try {
    await withFastTimeout(
      ApiCache.findOneAndUpdate(
        { key },
        {
          $set: {
            key,
            namespace,
            payload: value,
            expiresAt: new Date(expiresAtMs)
          }
        },
        { upsert: true, new: true }
      )
    );
  } catch (err) {
    console.warn(`⚠️ Cache write warning (${key}):`, err.message);
  }
};

/**
 * Invalidates a specific cache key in both L1 memory and MongoDB.
 */
const deleteCachedValue = async (key) => {
  if (!key) return;
  l1Cache.delete(key);
  if (!isMongoConnected()) return;
  try {
    await withFastTimeout(ApiCache.deleteOne({ key }));
  } catch (err) {
    console.warn(`⚠️ Cache delete warning (${key}):`, err.message);
  }
};

module.exports = {
  getCachedValue,
  setCachedValue,
  deleteCachedValue,
  _l1Cache: l1Cache
};
