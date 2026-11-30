import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom"

function Dashboard(){
    const location = useLocation();
    const[userdata, setUserdata] = useState("");
    //function displaydata(){
        //setUserdata(location.state);
        //console.log(userdata)
    //}
    const [count, setCount] = useState(0)
    const checkendpoint = async()=>{
        const response = await API.get("/api/get")
        console.log(response.data);
    }
    useEffect(()=>{
        setUserdata(location.state)
        console.log(userdata)
    },[count])
    return(
        <div>
            <h1 className="text-green-500">this content is from dashboard</h1>
            <button onClick={()=> checkendpoint()}>getinfo</button>
        </div>
    )
}
export default Dashboard