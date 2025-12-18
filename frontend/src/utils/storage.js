// Safe localStorage wrapper to handle iframe/preview restrictions

export const safeLocalStorage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn(`Cannot access localStorage.getItem('${key}'):`, error.message);
      return null;
    }
  },
  
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn(`Cannot access localStorage.setItem('${key}'):`, error.message);
      return false;
    }
  },
  
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.warn(`Cannot access localStorage.removeItem('${key}'):`, error.message);
      return false;
    }
  }
};

// Helper to get auth token
export const getAuthToken = () => {
  return safeLocalStorage.getItem('token');
};

// Helper to get auth headers
export const getAuthHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};
