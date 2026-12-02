import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerschema } from "../component/registerschema";
import API from "../component/api"

function Register() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerschema),
  });

   const onSubmit = async(data)=> {
  try{
    const response = await API.post("/api/users/register", data )
    if(response.data.success === true){
      alert("Register success")
      navigate("/")
    }else{
      console.log(response.data)
    }
    }catch(error){
      console.log(error.response.data)


  }

  }
 
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#E8EFF7]">
      <div className="w-full max-w-md bg-white p-6 rounded-x1 shadow-1g">
      <h1 className="text-2xl font-bold text-center mb-6" >Register Page</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-1">
         <label>Username:</label>
        <input
          type="text"
          placeholder="Enter username"
          {...register("name")}

        />
        <p className="text-red-500">{errors.name?.message}</p>
        <label>Email:</label>
        <input
          type="email"
          placeholder="Enter email"
          {...register("email")} className="w-11/12 border rounded-full p-2"
        />
        <p className="text-red-500">{errors.email?.message}</p>
        <label>Password:</label>
        <input
          type="password"
          placeholder="Enter your password"
          {...register("password")} className="w-11/12 border rounded-full p-2"
        />
        <p className="text-red-500">{errors.password?.message}</p>
         <label className="block">Age:</label>
        <input
          type="number"
          placeholder="Enter age"
          {...register("age", { valueAsNumber: true })} className="w-11/12 border rounded-full p-2"
        />
        <p className="text-red-500">{errors.age?.message}</p>

        <button type="submit"
         className="bg-[#86BBA0] text-white px-6 py-2 rounded-lg hover:bg-green-600 block mx-auto mt-4">
          Submit</button>
      </form>
    </div>
    </div>
  );
}

export default Register;