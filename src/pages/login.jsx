import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

function Login() {

    //const [email, setEmail] = useState("")
    //const [password, setPassword] = useState("")

    const navigate = useNavigate()

    const[logindata,setLogindata] = useState({
        username:"",
        password:""
    })
    const location = useLocation()
    const registerdata = location.state

    function handleChange(e){
        e.preventDefault();
        setLogindata({
            ...logindata,
            [e.target.name]:e.target.value
        })
    }

    const handleSubmit = (event) => {
        event.preventDefault()
        if (logindata.username===registerdata.name && logindata.password===registerdata.password){
             console.log("login pagedata",logindata)
            console.log("register pagedata",registerdata)
            navigate('/dashboard',{state:logindata})
           
        }else{
            console.log("The credentials are wrong")

        }
    }

    return (
          <div className="min-h-screen flex items-center justify-center bg-[#E8EFF7]">
      <div className="w-full max-w-md bg-white p-6 rounded-x1 shadow-1g">
            <h1 className="text-2xl font-bold text-center mb-6">Login Page</h1><br></br>

            <form onSubmit={handleSubmit} className="space-y-0">
                <label>Username:</label>
                <input type="text" placeholder="Enter username" name="username" onChange={handleChange}  className="w-full border rounded-lg p-3"/>
                <br /><br />
                <label>Password:</label>
                <input type="password" placeholder="Enter password" name="password" onChange={handleChange} className="w-full border rounded-lg p-3" />
                <br /><br />
                <button type="submit" >Login</button>
            </form>
        </div>
        </div>
    )
}

export default Login