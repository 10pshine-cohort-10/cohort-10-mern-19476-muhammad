import React from 'react';
import { Search as SearchIcon, X} from 'lucide-react';

function Search({ searchQuery = '', setSearchQuery }) {
    return (
        <div className='cols-span-2 relative'>
            <SearchIcon
                size={15}
                className='text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none'/>
                <input
                    type='text'
                    placeholder='Search notes by title...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className='pl-9 pr-8 py-2 rounded-lg bg-canvas text-primary placeholder:text-muted outline-none focus:bg-surface duration-200 border border-subtle focus:border-accent w-full font-sans text-xs'
                />
                {searchQuery && (
                    <button
                        type='button'
                        onClick={() => setSearchQuery('')}
                        aria-label='Clear search'
                        className='text-muted hover:text-primary absolute right-2.5 top-1/2 -translate-y-1/2'
                    >
                        <X size={14}/>
                    </button>
                )}
        </div>
    ); 
}

export default Search