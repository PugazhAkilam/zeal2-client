import api from '../service/api'; // Adjust the import path as needed

export const apiService = {
  fetchBookings: async (tab, status = 'all') => {
    try {
      const url = `/v2/bookings/${tab}${status !== 'all' ? `?status=${status}` : ''}`;
      const response = await api.get(url); // No need for withCredentials or full baseURL
      return response.data;
    } catch (error) {
      console.error(`Error fetching ${tab} bookings:`, error);
      throw error;
    }
  },

  updateBookingStatus: async (tab, id, status, remarks, pnrCode) => {
    try {
      const url = `/v2/bookings/${tab}/${id}/status`;
      const response = await api.put(url, { status, remarks, pnrCode });
      return response.data;
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw error;
    }
  },
};
