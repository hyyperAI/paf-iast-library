/**
 * Converts 24-hour time format to 12-hour AM/PM format
 * @param timeSlot - Time slot in format "HH:MM-HH:MM" (24-hour)
 * @returns Time slot in 12-hour AM/PM format
 */
export const convertTo12Hour = (timeSlot: string): string => {
  const [start, end] = timeSlot.split('-');

  const convertTime = (time: string): string => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12; // Convert 0 to 12
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  return `${convertTime(start)}-${convertTime(end)}`;
};

/**
 * Converts a single time (HH:MM) from 24-hour to 12-hour format
 * @param time - Time in format "HH:MM" (24-hour)
 * @returns Time in 12-hour format with AM/PM
 */
export const convertSingleTime = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12; // Convert 0 to 12
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
};
