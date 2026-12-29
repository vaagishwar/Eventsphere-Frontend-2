import axiosClient from './axiosClient';

export const bookingsApi = {
  create: (data) => axiosClient.post('/bookings', data),
  getMyBookings: () => axiosClient.get('/bookings/my'),
};

export const organizerApi = {
  getEventAnalytics: (eventId, params) =>
    axiosClient.get(`/organizer/events/${eventId}/analytics`, { params }),
};

export const paymentApi = {
  createOrder: (data) => axiosClient.post('/payment/create-order', data),
  confirmSuccess: (data) => axiosClient.post('/payment/success', data),
};

export const profileApi = {
  updateProfile: (data) => axiosClient.patch('/profile', data),
};

export const adminApi = {
  getAnalytics: () => axiosClient.get('/admin/analytics'),
};
