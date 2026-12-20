import { Outlet } from "react-router-dom"
import { Header, Sidebar, Container } from "./components"
function App() {

  return (
    <>
      <div className="flex h-screen overflow-hidden">
        <Sidebar/>
        <div className="flex flex-col flex-1 min-w-0">
          <Header/>
          <main className="flex-1 overflow-auto bg-canvas">
            <Container>
              <Outlet/>
            </Container>
          </main>
        </div>
      </div>
    </>
  )
}

export default App
