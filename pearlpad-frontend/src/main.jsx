import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, createRoutesFromElements, RouterProvider, Route } from 'react-router-dom';
import { ArchivePage, Dashboard, Ideas, Login, Personal, Pinned, Signup, Study, TrashPage, UserProfile, Work } from "./pages/index.js";
import AuthLayout from './AuthLayout.jsx';

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path='/app' element={<App/>}>
        <Route path='dashboard' element={<Dashboard/>}/>
        <Route path='pinned' element={<Pinned/>}/>
        <Route path='archive' element={<ArchivePage />}/>
        <Route path='trash' element={<TrashPage/>}/>
        <Route path='work' element={<Work/>}/>
        <Route path='personal' element={<Personal/>}/>
        <Route path='study' element={<Study/>}/>
        <Route path='ideas' element={<Ideas/>}/>
        <Route path='user-profile' element={<UserProfile/>}/>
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
