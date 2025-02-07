'use client'
import fetchApi from "@/utils/fetchApi";

export function Logout() {
  const logout = async () => {
    await fetchApi('/logout', { method: 'POST' })
    window.location.reload();
  }
  return (
    <p className="text_4" style={{ textAlign: 'center', color: 'var(--main)', cursor: 'pointer', marginTop: 6 }} onClick={logout}>Đăng nhập lại</p>
  )
}

export function Close() {
  const redirect = () => {
    window.location.href = "https://google.com"; 
  };
  return (
    <div onClick={redirect}  style={{ padding: '8px 12px', borderRadius: 3, background: '#f27474', color: 'white', cursor: 'pointer' }}>
      Thoát
    </div>
  );
}