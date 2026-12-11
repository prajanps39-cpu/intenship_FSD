import { Link, Outlet } from "react-router-dom";

function Adminlayout(){
    return(
        <div>
            <h1>This is admin page only accessible to admins</h1>
            <nav className="flex gap-4 p-4 bg-white border-b border-slate-200 text-sm font-medium text-slate-700">
                <Link to={"admindashboard"} className="hover:text-blue-600">admindashboard</Link>
                <Link to={"adminsettings"} className="hover:text-blue-600">adminsettings</Link>
                <Link to={"adminuserdetail"} className="hover:text-blue-600">adminuserdetail</Link>
                <Link to={"tasks"} className="hover:text-blue-600">tasks</Link>
                <Link to={"teams"} className="hover:text-blue-600">teams</Link>
            </nav>






            
            <Outlet/>
        </div>
    )
}
export default Adminlayout