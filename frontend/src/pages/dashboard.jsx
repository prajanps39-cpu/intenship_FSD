import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom"
import API from '../component/api'

function Dashboard(){
    const location = useLocation();
    const[userdata, setUserdata] = useState("");
    //function displaydata(){
        //setUserdata(location.state);
        //console.log(userdata)
    //}
    useEffect(()=>{
        setUserdata(location.state)
    },[])
    return(
        <div>
            <h1 className="text-green-500">this content is from dashboard</h1>
            <div>{userdata.name}</div>
            <div>{userdata.password}</div>
            <button onClick={checkendpoint}>getinfo</button>
        </div>
    )
}
export default Dashboard