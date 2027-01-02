const axios = require('axios');
const { getCachedValue, setCachedValue } = require('../utils/dbCache');

// L1 memory + L2 MongoDB cache for Live Weather (10-min TTL) to prevent API rate limits
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;

// Dynamic Agronomic Advisory generated from actual live meteorological telemetry
const generateAgroAdvisory = (temp, condition, humidity, windSpeedKmh, rain) => {
  const parts = [];

  // Wind speed advisory for spraying / drones
  if (windSpeedKmh > 20) {
    parts.push(`High wind speed (${windSpeedKmh} km/h). Avoid drone spraying or foliar pesticide application to prevent drift.`);
  } else if (windSpeedKmh >= 5 && windSpeedKmh <= 16) {
    parts.push(`Wind speed is optimal (${windSpeedKmh} km/h) for field spraying and natural pollination.`);
  }

  // Rain & Humidity advisory
  if (rain || condition.toLowerCase().includes('rain') || condition.toLowerCase().includes('drizzle') || condition.toLowerCase().includes('thunderstorm')) {
    parts.push(`Precipitation recorded (${condition}). Postpone chemical spraying and open-yard grain drying. Ensure field drainage channels are unobstructed.`);
  } else if (humidity > 75) {
    parts.push(`High humidity (${humidity}%). Monitor standing crops for early fungal, blast, or aphid infestations.`);
  } else if (humidity < 35) {
    parts.push(`Low humidity (${humidity}%). Increased evapotranspiration observed; check soil moisture and plan micro-irrigation.`);
  }

  // Temperature advisory
  if (temp > 36) {
    parts.push(`Elevated ambient temperature (${temp}°C). Provide light irrigation in early morning or late evening hours to mitigate heat stress.`);
  } else if (temp < 15) {
    parts.push(`Cool weather (${temp}°C). Ideal for rabi development; protect sensitive vegetable nurseries from sudden frost.`);
  } else {
    parts.push(`Ambient temperature (${temp}°C) is favorable for normal crop vegetative growth and field operations.`);
  }

  return parts.join(' ');
};

// @desc    Get 100% Real Live Weather for District from OpenWeatherMap
// @route   GET /api/weather
// @access  Public
exports.getWeather = async (req, res) => {
  try {
    const { district, state, lat, lon } = req.query;
    const hasCoords = lat !== undefined && lon !== undefined && lat !== '' && lon !== '';
    const targetDistrict = (district || 'Guntur').trim();
    const cacheKey = hasCoords
      ? `weather::coords_${Number(lat).toFixed(2)}_${Number(lon).toFixed(2)}`
      : `weather::${targetDistrict.toLowerCase()}_${(state || '').toLowerCase()}`;

    // Return cached live weather if fresh (<10 min) from L1 memory or L2 MongoDB
    const cached = await getCachedValue(cacheKey);
    if (cached && cached.value) {
      return res.json({
        success: true,
        district: cached.value.stationName || targetDistrict,
        source: cached.layer === 'L2_MONGODB' ? 'OPENWEATHERMAP_DB_CACHE' : 'OPENWEATHERMAP_LIVE_CACHE',
        isLiveExternal: true,
        weather: cached.value
      });
    }

    const apiKey = process.env.WEATHER_API_KEY || '733a25096af2e8cf57c5182641041936';

    let weatherResponse = null;

    if (hasCoords) {
      try {
        weatherResponse = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&appid=${apiKey}&units=metric`,
          { timeout: 8000 }
        );
      } catch (coordErr) {
        weatherResponse = null;
      }
    }

    // 1. First attempt: Query OpenWeatherMap by district name + country code (IN)
    if (!weatherResponse) {
      try {
        weatherResponse = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(targetDistrict)},IN&appid=${apiKey}&units=metric`,
          { timeout: 8000 }
        );
      } catch (err1) {
        // 2. Second attempt: Fallback to district name only without country code
        try {
          weatherResponse = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(targetDistrict)}&appid=${apiKey}&units=metric`,
            { timeout: 8000 }
          );
        } catch (err2) {
          // 3. Third attempt: If state provided, query state capital / center
          if (state && state.trim()) {
            try {
              weatherResponse = await axios.get(
                `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(state.trim())},IN&appid=${apiKey}&units=metric`,
                { timeout: 8000 }
              );
            } catch (err3) {
              weatherResponse = null;
            }
          }
        }
      }
    }

    if (!weatherResponse || !weatherResponse.data) {
      return res.status(404).json({
        success: false,
        message: `No live meteorological data returned from OpenWeatherMap for "${targetDistrict}". Check spelling or internet connection.`
      });
    }

    const owData = weatherResponse.data;
    const temp = Math.round(owData.main?.temp ?? 0);
    const humidityVal = owData.main?.humidity ?? 50;
    const windSpeedKmh = Math.round(((owData.wind?.speed ?? 0) * 3.6) * 10) / 10;
    const weatherCondition = owData.weather?.[0]?.description
      ? owData.weather[0].description.charAt(0).toUpperCase() + owData.weather[0].description.slice(1)
      : (owData.weather?.[0]?.main || 'Clear Sky');

    const rainProbability = owData.clouds?.all != null ? `${owData.clouds.all}% Cloud Cover` : (owData.rain ? 'High (Rain active)' : '0% - Clear');

    const advisory = generateAgroAdvisory(temp, weatherCondition, humidityVal, windSpeedKmh, !!owData.rain);

    const weatherData = {
      temp,
      condition: weatherCondition,
      humidity: `${humidityVal}%`,
      windSpeed: `${windSpeedKmh} km/h`,
      rainProbability,
      advisory,
      isLiveExternal: true,
      stationName: owData.name || targetDistrict,
      lastUpdated: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    await setCachedValue(cacheKey, weatherData, WEATHER_CACHE_TTL_MS, 'weather');

    return res.json({
      success: true,
      district: targetDistrict,
      source: 'OPENWEATHERMAP_LIVE',
      isLiveExternal: true,
      weather: weatherData
    });
  } catch (error) {
    console.error('Weather Controller Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
