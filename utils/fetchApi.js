export const dynamic = 'force-dynamic';

export default async function fetchApi(endpoint, options = {}) {
  const isServer = typeof window === 'undefined';
  const url = isServer ? `${process.env.URL}/api${endpoint}` : `/api${endpoint}`;

  let token = null;

  if (isServer) {
    try {
      const { cookies } = await import('next/headers');
      const cookieStore = await cookies();
      token = cookieStore.get('dm_id')?.value || null;
    } catch (error) {
      console.warn('Không thể lấy cookies trên server:', error);
    }
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(isServer && token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const defaultOptions = {
    headers,
    ...options,
  };

  if (defaultOptions.body && typeof defaultOptions.body === 'object') {
    defaultOptions.body = JSON.stringify(defaultOptions.body);
  }

  try {
    const response = await fetch(url, defaultOptions);
    let data = await response.json();
    if (!response.ok) {
      return data;
    } else {
      return data.data;
    }
  } catch (error) {
    console.log(`Fetch API error: ${error.message}`);
    throw error;
  }
}