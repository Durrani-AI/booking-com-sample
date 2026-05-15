import { format, differenceInDays, parseISO, isValid } from 'date-fns';

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, 'dd MMM yyyy') : '';
}

export function formatDateShort(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, 'dd MMM') : '';
}

export function calculateNights(checkIn: string | Date, checkOut: string | Date): number {
  const start = typeof checkIn === 'string' ? parseISO(checkIn) : checkIn;
  const end = typeof checkOut === 'string' ? parseISO(checkOut) : checkOut;
  return differenceInDays(end, start);
}

export function getAmenityIcon(amenity: string): string {
  const icons: Record<string, string> = {
    'WiFi': '📶',
    'Kitchen': '🍳',
    'Parking': '🅿️',
    'Air Conditioning': '❄️',
    'TV': '📺',
    'Washer': '🧺',
    'Elevator': '🛗',
    'Gym': '💪',
    'Pool': '🏊',
    'Fireplace': '🔥',
    'Garden': '🌿',
    'BBQ': '🍖',
    'Pet Friendly': '🐾',
    'Beach Access': '🏖️',
    'Hot Tub': '♨️',
    'Lake Access': '🚣',
    'Workspace': '💻',
    'Room Service': '🛎️',
    'Spa': '💆',
    'Breakfast': '🥐',
  };
  return icons[amenity] || '✨';
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    APARTMENT: 'Apartment',
    HOUSE: 'House',
    VILLA: 'Villa',
    CABIN: 'Cabin',
    STUDIO: 'Studio',
    HOTEL: 'Hotel',
    RESORT: 'Resort',
    HOSTEL: 'Hostel',
  };
  return labels[category] || category;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'text-yellow-400 bg-yellow-400/10',
    CONFIRMED: 'text-emerald-400 bg-emerald-400/10',
    CANCELLED: 'text-red-400 bg-red-400/10',
    COMPLETED: 'text-blue-400 bg-blue-400/10',
  };
  return colors[status] || 'text-slate-400 bg-slate-400/10';
}

export function generateStars(rating: number): string[] {
  const stars: string[] = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;
  
  for (let i = 0; i < fullStars; i++) stars.push('full');
  if (hasHalf) stars.push('half');
  while (stars.length < 5) stars.push('empty');
  
  return stars;
}
