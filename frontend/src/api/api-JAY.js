  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const request = async (path, options = {}) => {
    const token = sessionStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || 'Something went wrong. Please try again.');
    }
    return data;
  };

  export const api = {
    // Auth
    signup: (payload) => request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

    // Symptoms
    getSymptoms: () => request('/symptoms'),
    checkSymptoms: (symptoms) =>
      request('/symptoms/check', { method: 'POST', body: JSON.stringify({ symptoms }) }),

    // Doctors
    getDoctors: (specialty) =>
      request(`/doctors${specialty ? `?specialty=${encodeURIComponent(specialty)}` : ''}`),
    getDoctorById: (id) => request(`/doctors/${id}`),
    createDoctor: (payload) => request('/doctors', { method: 'POST', body: JSON.stringify(payload) }),

    // Appointments
    bookAppointment: (payload) =>
      request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
    getMyAppointments: () => request('/appointments/mine'),
    cancelAppointment: (id) => request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
    rescheduleAppointment: (id, payload) =>
      request(`/appointments/${id}/reschedule`, { method: 'PATCH', body: JSON.stringify(payload) }),
    getAllAppointments: () => request('/appointments'),
    updateAppointmentStatus: (id, status) =>
      request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

    // Emergency video calls
    createEmergencyCall: (payload) =>
      request('/emergency-calls', { method: 'POST', body: JSON.stringify(payload) }),
    getActiveEmergencyCalls: () => request('/emergency-calls'),
    updateEmergencyCallStatus: (id, status) =>
      request(`/emergency-calls/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

    // Ambulance dispatch requests
    createAmbulanceRequest: (payload) =>
      request('/ambulance-requests', { method: 'POST', body: JSON.stringify(payload) }),
    getActiveAmbulanceRequests: () => request('/ambulance-requests'),
    updateAmbulanceRequestStatus: (id, status) =>
      request(`/ambulance-requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

    // AI health assistant
    askAssistant: (message) =>
      request('/assistant', { method: 'POST', body: JSON.stringify({ message }) }),

    // Emergency contacts
    getEmergencyContacts: () => request('/emergency-contacts'),
    addEmergencyContact: (payload) =>
      request('/emergency-contacts', { method: 'POST', body: JSON.stringify(payload) }),
    updateEmergencyContact: (id, payload) =>
      request(`/emergency-contacts/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteEmergencyContact: (id) =>
      request(`/emergency-contacts/${id}`, { method: 'DELETE' }),
  };
