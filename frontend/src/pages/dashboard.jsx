import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom"
import API from '../component/api'

function Dashboard(){
    const[userdata, setUserdata] = useState("");
    //function displaydata(){
        //setUserdata(location.state);
        //console.log(userdata)
    //}
    useEffect(()=>{
    },[])
    const checkendpoint=async()=>{
        const response=await API.get("/api/get")
        console.log(response.data)
    }
    return(
        <div>
            <h1 className="text-green-500">this content is from dashboard</h1>
            <div>name</div>
            <div>email</div>
            <button onClick={checkendpoint}>getinfo</button>
        </div>
    )
}
export default Dashboard