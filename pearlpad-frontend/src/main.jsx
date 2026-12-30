import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, createRoutesFromElements, RouterProvider, Route } from 'react-router-dom';
import { Dashboard, Login, Signup } from "./pages/index.js";
import AuthLayout from './AuthLayout.jsx';

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path='/app' element={<App/>}>
        <Route path='dashboard' element={<Dashboard/>}/>
        <Route path='pinned' element={<Dashboard/>}/>
        <Route path='archive' element={<Dashboard/>}/>
        <Route path='trash' element={<Dashboard/>}/>
        <Route path='work' element={<Dashboard/>}/>
        <Route path='personal' element={<Dashboard/>}/>
        <Route path='study' element={<Dashboard/>}/>
        <Route path='ideas' element={<Dashboard/>}/>
      </Route>
      <Route path='/' element={<AuthLayout/>}>
        <Route index element={<Login/>}/>
        <Route path='/signup' element={<Signup/>}/>
      </Route>
    </>
  )
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}/>
  </StrictMode>,
)
