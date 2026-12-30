import axios from 'axios';

// Set VITE_API_BASE_URL to use the separate backend (local development).
// On the live site it isn't set, so requests go to the site's own address.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

// Customer accounts need the separate backend, so they stay hidden until it's hosted.
export const ACCOUNTS_ENABLED = import.meta.env.VITE_ACCOUNTS_ENABLED === 'true';

export const login = async (loginId, password) => {
  const response = await axios.post(`${API_BASE_URL}/api/login`, {
    loginId,
    password,
  });

  // Store token
  const token = response.data.token;
  if (token) {
    localStorage.setItem("token", token);
  }

  return response;
};



export const register = async (data) => {
  const response = await axios.post(`${API_BASE_URL}/api/register`, data);
  return response;
};



// FORGOT PASSWORD
export const forgotPassword = (email) => {
  return axios.post(`${API_BASE_URL}/api/forgot-password`, { email });
};

// EMAIL VERIFICATION (token comes from the emailed link)
export const verifyEmail = (token) => {
  return axios.post(`${API_BASE_URL}/api/verify-email`, { token });
};

export const resendVerification = (loginId) => {
  return axios.post(`${API_BASE_URL}/api/resend-verification`, { loginId });
};

// RESET PASSWORD (token comes from the emailed link)
export const resetPassword = (token, newPassword) => {
  return axios.post(`${API_BASE_URL}/api/reset-password`, { token, newPassword });
};

// CONTACT FORM — SEND EMAIL (no token needed)
// CONTACT FORM — SEND EMAIL
export const sendEmail = (name, email, message, website) => {
  return axios.post(`${API_BASE_URL}/api/send-email`, {
    name,
    email,
    message,
    website
  });
};
