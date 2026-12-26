export const API_BASE_URL = 'https://www.qnews.in/api';

export const apiUrl = path => {
  if (!path) {
    return API_BASE_URL;
  }

  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};
