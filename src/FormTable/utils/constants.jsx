import { FiberNew, Cached, Block } from '@mui/icons-material';

export const bookingTypeOptions = [
  { value: 'NewQuery', label: 'New Booking', icon: <FiberNew />, chipColor: 'success' },
  { value: 'Reissue', label: 'Reissue', icon: <Cached />, chipColor: 'info' },
  { value: 'Cancel', label: 'Cancel', icon: <Block />, chipColor: 'error' },
   { value: 'OldQuery', label: 'OldQuery', icon: <Block />, chipColor: 'primary' }
];

export const statusOptions = [
  { value: 'Pending', label: 'Pending', color: '#ff9800' },
  { value: 'IN PROGRESS', label: 'In Progress', color: '#2196f3' },
  { value: 'ON HOLD', label: 'On Hold', color: '#f44336' },
  { value: 'Quote Given', label: 'Quote Given', color: '#9c27b0' },
  
  { value: 'COMPLETED', label: 'Completed', color: '#4caf50' },
 
];

export function getStatusColor(status) {
  switch (status) {
    case 'COMPLETED':
    case 'confirmed':
    case 'approved':
      return 'success';
    case 'Pending':
      return 'warning';
    case 'IN PROCESS':
    case 'IN PROGRESS':  
      return 'info';
    case 'ON HOLD':
      return 'error';
    case 'Quote Given':
      return 'secondary';
    default:
      return 'default';
  }
}

export function getBookingTypeDetails(bookingType) {
  return bookingTypeOptions.find(option => option.value === bookingType) || bookingTypeOptions[0];
}
