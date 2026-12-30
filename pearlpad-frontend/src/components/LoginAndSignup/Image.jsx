import loginBg from '../../assets/images/login-signup-bg.png';
import Logo from '../Logo';

function Image() {
    return (
        <div style={{backgroundImage: `url(${loginBg})` }}
            className='h-full min-h-[300px] bg-cover bg-right bg-no-repeatflex items-center p-10 text-white'>
                <div className='flex items-center gap-3 ml-14 my-10'>
                    <Logo strokeColor='text-accent' className='!w-14 !h-14 bg-white/10 backdrop-blur-sm rounded-xl p-3 border-2 border-slate-500'/>
                    <h1 className='font-bold text-3xl'>PearlPad</h1>
                </div>
                <h1 className='font-extrabold text-6xl flex justify-center'>Capture clarity.<br />Keep every thought <br />organized.</h1>
            <div className='flex justify-center mt-10'>
                <div className='bg-white/10 w-fit py-5 pl-5 pr-80 rounded-lg border border-white/20 backdrop-blur-sm'>
                    <p className='bg-blue-300 w-fit px-3 rounded-full text-sm font-semibold text-blue-700'>Work</p>
                    <h1 className='mt-3 text-xl font-bold'>Q4 Product Vision</h1>
                    <p className='text-sm mt-3 text-muted'>- Refine core editore experience</p>
                    <p className='text-sm text-muted'>- Launch collaborative spaces</p>
                    <p className='text-sm text-muted'>- Design offlien sync engine</p>
                    <p className='text-xs text-muted mt-3'>Updated 2 mins ago</p>
                </div>
            </div>
        </div>
    )
}

export default Image