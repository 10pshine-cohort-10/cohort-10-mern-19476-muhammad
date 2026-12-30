import NoteSkeleton from './NoteSkeleton.jsx';

function DashboardSkeleton() {
    return (
        <div role='status' aria-busy='true' aria-label='Loading dashboard'>
            <div>
                <div className='h-8 w-64 bg-slate-200 rounded-md mb-4 animate-pulse' />
            </div>
            <div>
                <div className='flex items-center gap-2 animate-pulse'>
                    <div className='h-3.5 w-3.5 bg-slate-200 rounded' />
                    <div className='h-3.5 w-16 bg-slate-200 rounded' />
                </div>
                <div className='grid grid-cols-3 gap-3 mt-3'>
                    {Array.from({ length: 3 }).map((_, index) => (
                        <NoteSkeleton key={`pinned-skeleton-${index}`} />
                    ))}
                </div>
            </div>
            <div className='mt-5'>
                <div className='flex items-center gap-2 animate-pulse'>
                    <div className='h-3.5 w-3.5 bg-slate-200 rounded' />
                    <div className='h-3.5 w-20 bg-slate-200 rounded' />
                </div>
                <div className='grid grid-cols-3 gap-3 mt-3 mb-5'>
                    {Array.from({ length: 6 }).map((_, index) => (
                        <NoteSkeleton key={`all-skeleton-${index}`} />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default DashboardSkeleton;
