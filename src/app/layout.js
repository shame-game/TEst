import { AppRouterCacheProvider } from '@mui/material-nextjs/v13-appRouter';
import dynamic from 'next/dynamic';
import Box from '@mui/material/Box';
import { cookies } from 'next/headers';
import '@/style/index.css';

// Sử dụng dynamic import để cải thiện hiệu suất
const SideBar = dynamic(() => import('@/components/UI/(All)/AIR_SideBar'), { ssr: false });
const Login = dynamic(() => import('@/page/Login'), { ssr: false });

// Metadata của trang
export const metadata = {
  title: 'Digi Marketing - Tasks',
};

async function fetchUserData(token) {
  try {
    const response = await fetch(`${process.env.URL}/api/CheckUser`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ source: 1 }),
      cache: 'no-store',
    });

    if (response.ok) {
      const result = await response.json();
      if (result.air === 2) {
        return result.data;
      }
    }
    return null;
  } catch (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
}

export default async function RootLayout({ children }) {
  const token = cookies().get('airobotic')?.value;
  const userData = await fetchUserData(token);

  return (
    <html lang="en">
      <body style={{ margin: 0, height: '100vh', background: 'var(--background)' }}>
        <AppRouterCacheProvider>
          {userData ? (
            <div style={{ height: '100%', width: '100%' }}>
              <SideBar data={userData} token={token} />
              <div style={{ marginLeft: '75px', height: '100%' }}>
                <Box
                  sx={{
                    height: 'calc(100% - 32px)',
                    width: 'calc(100% - 32px)',
                    padding: '16px',
                    overflow: 'hidden',
                    overflowY: 'auto',
                    '&::-webkit-scrollbar': { width: 0 },
                  }}
                >
                  {children}
                </Box>
              </div>
            </div>
          ) : (
            <Login />
          )}
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
