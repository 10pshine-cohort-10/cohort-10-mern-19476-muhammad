import { Container, Search } from './index.js';

function Header({ searchQuery, setSearchQuery}) {
  return (
    <div className='bg-surface border border-b-subtle pb-4'>
        <Container>
            <div className='grid grid-cols-3 gap-2'>
              <Search searchQuery={searchQuery} setSearchQuery={setSearchQuery}/>
            </div>
        </Container>
    </div>
  )
}

export default Header