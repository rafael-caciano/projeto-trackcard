// Autenticação simplificada por loja (sem criptografia no frontend para MVP)
// Em produção, usar OAuth ou JWT backend

export const storeLogin = (email, password) => {
  const stored = localStorage.getItem('storeAuth');
  if (!stored) return null;
  
  const auth = JSON.parse(stored);
  if (auth.email === email && auth.password === password) {
    return auth;
  }
  return null;
};

export const setStoreAuth = (storeData) => {
  localStorage.setItem('storeAuth', JSON.stringify(storeData));
};

export const clearStoreAuth = () => {
  localStorage.removeItem('storeAuth');
};

export const getStoreAuth = () => {
  const stored = localStorage.getItem('storeAuth');
  return stored ? JSON.parse(stored) : null;
};

export const isStoreAuthenticated = () => {
  return getStoreAuth() !== null;
};