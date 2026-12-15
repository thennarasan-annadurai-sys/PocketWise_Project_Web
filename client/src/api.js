export const CURRENCY = 'INR', LOCALE = 'en-IN'; // change to 'USD' / 'en-US' if you like
export const fmt = (n) => new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 }).format(n || 0);
export const CATS = {
  expense: ['Food', 'Rent', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Education', 'Other'],
  income: ['Salary', 'Freelance', 'Investments', 'Gift', 'Other']
};
export const COLORS = ['#8B7CFF', '#FF7A90', '#5EEAD4', '#FFC66B', '#6CB6FF', '#F58AE0', '#A3E635', '#FB923C', '#94A3B8'];

let token = localStorage.getItem('pw_token');
export const hasToken = () => !!token;
export function setToken(t) {
  token = t;
  t ? localStorage.setItem('pw_token', t) : localStorage.removeItem('pw_token');
}

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) window.dispatchEvent(new Event('pw-logout'));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
