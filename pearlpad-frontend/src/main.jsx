import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, createRoutesFromElements, RouterProvider, Route } from 'react-router-dom';
import { Dashboard } from "./pages/index.js";

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path='/' element={<App/>}>
        <Route path='/dashboard' element={<Dashboard/>}/>
        <Route path='/pinned' element={<Dashboard/>}/>
        <Route path='/archive' element={<Dashboard/>}/>
        <Route path='/trash' element={<Dashboard/>}/>
        <Route path='/work' element={<Dashboard/>}/>
        <Route path='/Personal' element={<Dashboard/>}/>
        <Route path='/study' element={<Dashboard/>}/>
        <Route path='/ideas' element={<Dashboard/>}/>
      </Route>
    </>
  )
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}/>
  </StrictMode>,
)
