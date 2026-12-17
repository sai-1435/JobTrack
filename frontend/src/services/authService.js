import api from './api.js';

export const registerUser = async ({ name, email, password, confirmPassword }) => {
  const response = await api.post('/auth/register', {
    name,
    email,
    password,
    confirmPassword,
  });
  return response.data;
};

export const loginUser = async ({ email, password }) => {
  const response = await api.post('/auth/login', {
    email,
    password,
  });
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};
