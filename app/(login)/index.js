import Login_form from "./form";
import Image from "next/image";
import { Svg_Facebook, Svg_Website } from "@/components/(svg)/index";
import Link from "next/link";

export default function Layout_Login() {
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      <div style={{ width: 400, alignItems: 'center', maxHeight: '100%', justifyContent: 'space-between', overflow: 'hidden', overflowY: 'auto', background: 'white', zIndex: 0 }} className="flex_col Wrap_Scroll">
        <div style={{ width: '100%', alignItems: 'center' }} className="flex_col">
          <div style={{ margin: '30px 0' }}>
            <p style={{ fontWeight: 600, color: 'var(--text)', fontSize: 32, textAlign: 'center' }}>
              <span style={{ color: 'var(--main)' }}>DIGI</span> MARK</p>
          </div>
          <Login_form />
        </div>
        <div style={{ width: '100%', padding: '0 32px 32px 32px' }}>
          <p className='text_5_400'>Theo dõi tại</p>
          <div style={{ height: 1, background: 'var(--background_1)', width: '100%', margin: '5px 0' }}></div>
          <div className="flex_col" style={{ gap: 5, padding: '12px 0 0 0' }}>
            <Link href='https://www.facebook.com/lhub304' target="_blank">
              <div className="button" style={{ display: 'flex', alignItems: 'center', justifyContent: 'start', gap: 8 }}>
                <span></span><span></span><span></span><span></span>
                <Svg_Facebook h={20} w={20} c={'white'} />  <p className="text_5" style={{ color: 'white' }}>Trang Facebook chính thức </p>
              </div>
            </Link >
            <Link href='https://talab.s4h.edu.vn/' target="_blank">
              <div className="button" style={{ display: 'flex', alignItems: 'center', justifyContent: 'start', gap: 8 }}>
                <span></span><span></span><span></span><span style={{ background: '#696969' }}></span>
                <Svg_Website h={20} w={20} c={'white'} />  <p className="text_5" style={{ color: 'white' }}>Website chính thức</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, position: 'relative' }}>
        <Image src='https://lh3.googleusercontent.com/d/1yWxlFgsYCQFWNxbaGSt9t1SgpnWtVfad' priority fill style={{ objectFit: "cover" }} alt="Full screen image" />
      </div>
    </div >
  )
}

