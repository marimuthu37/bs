import { format, parseISO } from 'date-fns';

/**
 * Format date from YYYY-MM-DD to DD-MM-YYYY
 */
export const formatDate = (dateString) => {
  if (!dateString) return '-';
  try {
    // Handle both date strings and Date objects
    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
    return format(date, 'dd-MM-yyyy');
  } catch (error) {
    return dateString; // Return original if parsing fails
  }
};

/**
 * Format time from HH:MM:SS or HH:MM to HH:MM
 */
export const formatTime = (timeString) => {
  if (!timeString) return '-';
  try {
    // Extract HH:MM from time string (handles HH:MM:SS format)
    const time = timeString.substring(0, 5);
    return time;
  } catch (error) {
    return timeString; // Return original if parsing fails
  }
};

/**
 * Format date and time together
 */
export const formatDateTime = (dateString, timeString) => {
  const date = formatDate(dateString);
  const time = formatTime(timeString);
  return `${date} ${time}`;
};

