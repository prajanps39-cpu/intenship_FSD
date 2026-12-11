
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";
import Login from './pages/login'
import Projects from './pages/projects'
import Tasks from './pages/tasks'
import Calendar from './pages/calender'
import Client from './pages/client'
import Dashboard from './pages/dashboard'
import Settings from './pages/settings'
import Team from './pages/team'

import Register from './pages/register'
import Adminlayout from './pages/admin/adminlayout'
import Adminsettings from './pages/admin/adminsettings'
import Admindashboard from './pages/admin/admindashboard'
import Adminuserdetails from './pages/admin/adminuserdetail'
import AdminTasks from './pages/admin/admintasks'
import AdminTeams from './pages/admin/adminteams'
function App() {
  
  
  return (
    
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Login/>}/>
      <Route path='/projects' element={<Projects/>}/>
      <Route path='/tasks' element={<Tasks/>}/>
      <Route path='/calender' element={<Calendar/>}/> 
      <Route path='/client' element={<Client/>}/>
      <Route path='/dashboard' element={<Dashboard/>}/>
      <Route path='/settings' element={<Settings/>}/>
      <Route path='/team' element={<Team/>}/> 
      <Route path="/register" element={<Register/>}/>
      <Route path='/admin' element={<Adminlayout/>}>
        <Route path='admindashboard' element={<Admindashboard/>}/>
        <Route path='adminsettings' element={<Adminsettings/>}/>
        <Route path='adminuserdetail' element={<Adminuserdetails/>}/>
        <Route path='tasks' element={<AdminTasks/>}/>
        <Route path='teams' element={<AdminTeams/>}/>
      </Route>
      </Routes>
    </BrowserRouter>
  
    
    
    
  )
}

export default App