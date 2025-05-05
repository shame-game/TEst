export const dynamic = 'force-dynamic';

import Navbar from "@/components/(big)/nav";
import { cookies } from 'next/headers';
import Login from "./(login)";
import "./globals.css";
import Chat from "@/components/(big)/chat";

export const metadata = {
  title: "DigiMark",
  description: "Digi tool Marketing"
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id')?.value;
  const response = await fetch(`${process.env.URL}/api/checkUser`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ source: 1 }),
    cache: 'no-store'
  });

  let data = null;

  if (response.ok) {
    const result = await response.json();
    if (result.air === 2) {
      data = result.data;
    }
  }
  return (
    <html lang="en">
      <body >
        {data ?
          <>
            <Navbar data={data} />
            <div className="root-main">
              <div style={{ width: '100%', height: '100%', padding: 16 }}>{children}</div>
            </div>
            <Chat />
          </>
          : (<Login />)}
      </body>
    </html>
  );
}
