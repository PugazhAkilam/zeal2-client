

import api from './api';

export const fetchme = async () => {
  try {
    const response = await api.get(`/auth/profile`);
    return response.data.user;
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
};