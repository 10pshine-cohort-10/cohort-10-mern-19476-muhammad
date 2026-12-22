function NoteSkeleton({ className = '' }) {
    return (
        <div
            className={`bg-surface rounded-lg p-6 border border-subtle h-full flex flex-col justify-between animate-pulse ${className}`}
        >
            <div>
                <div className='flex items-start justify-between gap-2 mb-2'>
                    <div className='h-5 w-3/4 bg-slate-200 rounded' />
                    <div className='shrink-0 flex items-center gap-2'>
                        <div className='h-3.5 w-3.5 bg-slate-200 rounded' />
                        <div className='h-3.5 w-3.5 bg-slate-200 rounded' />
                        <div className='h-3.5 w-3.5 bg-slate-200 rounded' />
                    </div>
                </div>
                <div className='mb-4 min-h-[3rem] flex flex-col justify-center gap-2'>
                    <div className='h-3 w-full bg-slate-200 rounded' />
                    <div className='h-3 w-5/6 bg-slate-200 rounded' />
                    <div className='h-3 w-3/5 bg-slate-200 rounded' />
                </div>
            </div>
            <div className='mt-auto'>
                <div className='h-6 w-16 bg-slate-200 rounded-full mb-2' />
                <div className='h-3 w-28 bg-slate-200 rounded' />
            </div>
        </div>
    );
}

export default NoteSkeleton;
