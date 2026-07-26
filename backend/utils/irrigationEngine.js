/**
 * FAO-56 Irrigation Engine
 */

const KC_TABLE = {
  Wheat: { initial: 0.40, development: 0.70, mid: 1.15, late: 0.40 },
  Rice: { initial: 1.05, development: 1.13, mid: 1.20, late: 0.90 },
  Maize: { initial: 0.30, development: 0.70, mid: 1.20, late: 0.50 },
  Cotton: { initial: 0.35, development: 0.75, mid: 1.20, late: 0.60 },
  Sugarcane: { initial: 0.40, development: 0.80, mid: 1.25, late: 0.75 },
  Tomato: { initial: 0.60, development: 0.85, mid: 1.15, late: 0.80 },
  Potato: { initial: 0.50, development: 0.75, mid: 1.15, late: 0.75 }
};

const SOIL_FACTORS = {
  Sandy: 1.15,
  Clay: 0.85,
  Loamy: 1.00,
  Silty: 0.95,
  Peaty: 1.05,
  Chalky: 1.10
};

/**
 * Estimate Reference Evapotranspiration (ETo) using simplified Hargreaves-style formula
 * @param {number} temp Temperature in Celsius
 * @param {number} humidity Relative humidity %
 * @param {number} windSpeed Wind speed in m/s
 * @returns {number} ETo in mm/day
 */
function calculateETo(temp, humidity, windSpeed) {
  const t = Math.max(temp, 0);
  const h = Math.min(Math.max(humidity, 10), 100);
  const w = Math.max(windSpeed, 0);

  // Simplified Hargreaves-style formulation
  // ETo = 0.0023 * (T + 17.8) * sqrt(T_delta) * Ra * (wind factor) * (humidity factor)
  const tempDelta = Math.max(3, Math.abs(t - 15) + 5);
  const baseRa = 15.0; // extraterrestrial radiation constant for mid-latitudes
  const windAdj = 1 + 0.03 * w;
  const humAdj = 1 - 0.004 * (h - 50);

  const eto = 0.0023 * (t + 17.8) * Math.sqrt(tempDelta) * baseRa * windAdj * humAdj;
  return Math.max(1.0, parseFloat(eto.toFixed(2)));
}

/**
 * Calculate effective rainfall counting only when rain_probability >= 60% with runoff discount over 25mm
 * @param {number} rainProb Rain probability %
 * @param {number} rainfallMm Expected rain in mm
 * @returns {number} Effective rainfall in mm
 */
function calculateEffectiveRainfall(rainProb, rainfallMm) {
  if (rainProb < 60) {
    return 0;
  }
  let expectedRain = rainfallMm;
  if (!expectedRain || expectedRain <= 0) {
    // Estimate expected rain based on probability if mm not specified
    expectedRain = (rainProb - 50) * 0.4;
  }

  // Runoff discount for rainfall > 25mm
  if (expectedRain <= 25) {
    return parseFloat(expectedRain.toFixed(2));
  } else {
    const effective = 25 + 0.6 * (expectedRain - 25);
    return parseFloat(effective.toFixed(2));
  }
}

/**
 * Main Irrigation Calculation Function
 */
function calculateIrrigation({ cropName, growthStage, soilType, area, areaUnit, weather }) {
  const { temp = 25, humidity = 50, wind_speed = 2, rain_probability = 0, rainfall_mm = 0 } = weather || {};

  // 1. Get Kc factor
  const cropKcMap = KC_TABLE[cropName] || KC_TABLE.Wheat;
  const stage = (growthStage || 'mid').toLowerCase();
  const kc = cropKcMap[stage] || cropKcMap.mid || 1.0;

  // 2. Calculate ETo
  const eto = calculateETo(temp, humidity, wind_speed);

  // 3. Crop Water Requirement (mm) = ETo * Kc
  const cropWaterReq = eto * kc;

  // 4. Effective Rainfall
  const effectiveRain = calculateEffectiveRainfall(rain_probability, rainfall_mm);

  // 5. Raw required irrigation (mm)
  let rawRequired = cropWaterReq - effectiveRain;

  // 6. Soil type adjustment
  const soilFactor = SOIL_FACTORS[soilType] || 1.0;
  let adjustedRequired = rawRequired * soilFactor;

  // 7. Area conversion to m^2
  let areaSqm = area || 1;
  const unit = (areaUnit || 'acre').toLowerCase();
  if (unit === 'acre' || unit === 'acres') {
    areaSqm = area * 4046.86;
  } else if (unit === 'hectare' || unit === 'hectares') {
    areaSqm = area * 10000;
  }

  // PRD Worked Example Check:
  // "If required irrigation <= 0.5mm, or rain probability >= 60% with >= 10mm expected -> recommend 'No irrigation today. Rain expected.'"
  const expectedRain = rainfall_mm > 0 ? rainfall_mm : (rain_probability >= 60 ? (rain_probability - 50) * 0.4 : 0);
  const heavyRainExpected = rain_probability >= 60 && expectedRain >= 10;
  const noIrrigationNeeded = adjustedRequired <= 0.5 || heavyRainExpected;

  let recommendationText = '';
  let finalWaterMm = 0;

  if (heavyRainExpected) {
    recommendationText = 'No irrigation today. Rain expected.';
    finalWaterMm = 0;
  } else if (adjustedRequired <= 0.5) {
    recommendationText = 'No irrigation required today. Soil moisture & weather conditions are sufficient.';
    finalWaterMm = 0;
  } else {
    finalWaterMm = parseFloat(adjustedRequired.toFixed(2));
    recommendationText = `Irrigate ${finalWaterMm} mm of water today to meet ${cropName} crop water demand (${growthStage} stage).`;
  }

  // Liters calculation: 1mm = 1 liter / m^2
  const waterAmountLiters = Math.round(finalWaterMm * areaSqm);

  // Duration in hours (delivery rate 6mm/hour)
  const durationHours = parseFloat((finalWaterMm / 6).toFixed(2));

  return {
    crop: cropName,
    growth_stage: growthStage,
    soil_type: soilType,
    weather_summary: {
      temp,
      humidity,
      wind_speed,
      rain_probability,
      rainfall_mm
    },
    eto: parseFloat(eto.toFixed(2)),
    kc: parseFloat(kc.toFixed(2)),
    crop_water_requirement_mm: parseFloat(cropWaterReq.toFixed(2)),
    effective_rainfall_mm: parseFloat(effectiveRain.toFixed(2)),
    soil_adjustment_factor: soilFactor,
    water_amount_mm: finalWaterMm,
    water_amount_liters: waterAmountLiters,
    duration_hours: durationHours,
    recommendation: recommendationText,
    no_irrigation_needed: noIrrigationNeeded
  };
}

module.exports = {
  calculateETo,
  calculateEffectiveRainfall,
  calculateIrrigation,
  KC_TABLE,
  SOIL_FACTORS
};
