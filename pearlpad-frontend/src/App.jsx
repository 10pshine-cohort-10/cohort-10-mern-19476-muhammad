import { Outlet } from "react-router-dom";
import { Header, Sidebar, Container } from "./components";
import { NotesModalProvider } from "./context/NotesModalContext.jsx";
import { useState } from "react";

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  return (
    <NotesModalProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
          <main className="flex-1 overflow-auto bg-canvas">
            <Container>
              <Outlet context={{ searchQuery }}/>
            </Container>
          </main>
        </div>
      </div>
    </NotesModalProvider>
  );
}

export default App;
