const axios = require('axios');

/**
 * Deterministic hash function for location + date string
 */
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Deterministic Mock Weather Generator
 */
function getMockWeather(locationName, lat, lon) {
  const todayStr = new Date().toISOString().split('T')[0];
  const key = `${locationName || 'Farm'}_${lat || 0}_${lon || 0}_${todayStr}`;
  const seed = simpleHash(key);

  const temp = 22 + (seed % 17); // 22°C to 38°C
  const humidity = 40 + ((seed >> 2) % 46); // 40% to 85%
  const windSpeed = parseFloat((1.5 + ((seed >> 4) % 40) * 0.1).toFixed(1)); // 1.5 to 5.5 m/s
  const rainProb = (seed % 10 > 6) ? 70 + ((seed >> 3) % 25) : ((seed >> 3) % 45); // 0-44% or 70-94%
  const rainfallMm = rainProb >= 60 ? parseFloat((5 + ((seed >> 5) % 30)).toFixed(1)) : 0;

  let description = 'Sunny';
  let icon = '01d';
  if (rainProb >= 75) {
    description = 'Heavy Rain / Thunderstorm';
    icon = '11d';
  } else if (rainProb >= 50) {
    description = 'Scattered Showers';
    icon = '10d';
  } else if (humidity > 70) {
    description = 'Partly Cloudy';
    icon = '03d';
  }

  return {
    is_live: false,
    temp,
    humidity,
    wind_speed: windSpeed,
    rain_probability: rainProb,
    rainfall_mm: rainfallMm,
    description,
    icon,
    location_name: locationName || 'Farm Location'
  };
}

/**
 * Get weather data for farm location (OpenWeatherMap or deterministic fallback)
 */
async function getWeather(locationName, lat, lon) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return getMockWeather(locationName, lat, lon);
  }

  try {
    let url = '';
    if (lat && lon) {
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    } else {
      url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(locationName)}&units=metric&appid=${apiKey}`;
    }

    const response = await axios.get(url, { timeout: 4000 });
    const data = response.data;

    const rainMm = data.rain ? (data.rain['1h'] || data.rain['3h'] || 0) : 0;
    const rainProb = data.clouds ? Math.min(Math.max(data.clouds.all, rainMm > 0 ? 80 : 20), 95) : 30;

    return {
      is_live: true,
      temp: Math.round(data.main.temp),
      humidity: data.main.humidity,
      wind_speed: data.wind.speed,
      rain_probability: rainProb,
      rainfall_mm: rainMm,
      description: data.weather[0] ? data.weather[0].description : 'Clear sky',
      icon: data.weather[0] ? data.weather[0].icon : '01d',
      location_name: data.name || locationName
    };
  } catch (error) {
    // Fall back seamlessly to mock weather on API failure or network offline
    return getMockWeather(locationName, lat, lon);
  }
}

module.exports = {
  getWeather,
  getMockWeather
};
