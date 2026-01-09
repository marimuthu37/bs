/**
 * Format number to 2 decimal places, preserving whole numbers
 * @param {string|number} value - The number to format
 * @returns {string} - Formatted number string
 */
export const formatNumberInput = (value) => {
  if (value === '' || value === null || value === undefined) return '';
  
  // Convert to string and remove any non-numeric characters except decimal point
  let str = String(value).replace(/[^\d.-]/g, '');
  
  // If empty, return empty string
  if (str === '' || str === '-') return '';
  
  // Parse as float
  const num = parseFloat(str);
  
  // If not a valid number, return empty
  if (isNaN(num)) return '';
  
  // Return as string without forcing decimals (let user type naturally)
  return str;
};

/**
 * Round number to 2 decimal places for storage
 * @param {string|number} value - The number to round
 * @returns {number} - Rounded number
 */
export const roundToTwoDecimals = (value) => {
  if (value === '' || value === null || value === undefined) return 0;
  const num = parseFloat(value);
  if (isNaN(num)) return 0;
  return Math.round(num * 100) / 100;
};

/**
 * Format number for display (always show 2 decimal places)
 * @param {string|number} value - The number to format
 * @returns {string} - Formatted number string
 */
export const formatNumberDisplay = (value) => {
  const num = roundToTwoDecimals(value);
  return num.toFixed(2);
};

