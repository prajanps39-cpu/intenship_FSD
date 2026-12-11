import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import API from "../component/api";
import AdminTasks from "./admin/admintasks";

const STATUS_BADGES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

function UserTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    const fetchMyTasks = async () => {
      try {
        const response = await API.get("/api/tasks/my-tasks", getAuthHeaders());
        if (response.data.success) {
          setTasks(response.data.tasks || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load your assigned tasks."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyTasks();
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    setError("");
    setUpdatingId(taskId);
    try {
      const response = await API.patch(
        `/api/tasks/${taskId}/status`,
        { status: newStatus },
        getAuthHeaders()
      );
      if (response.data.success) {
        setTasks((prev) =>
          prev.map((task) =>
            task._id === taskId ? { ...task, status: newStatus } : task
          )
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
            <p className="text-sm text-slate-500 mt-1">
              View tasks allocated to you and update their progress.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {tasks.length} task(s)
          </span>
        </div>

        {error && (
          <div className="mt-4 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              Loading your tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              No tasks have been allocated to you yet.
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2 className="text-base font-semibold text-slate-900">
                          {task.title}
                        </h2>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                            STATUS_BADGES[task.status] ||
                            "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {task.status}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 mt-1.5 whitespace-pre-line">
                        {task.description || "No description provided."}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        {task.createdBy?.name && (
                          <span>
                            Allocated by:{" "}
                            <strong className="font-medium text-slate-700">
                              {task.createdBy.name}
                            </strong>
                          </span>
                        )}
                        {task.taskId && <span>ID: {task.taskId}</span>}
                      </div>
                    </div>

                    <div>
                      <select
                        aria-label={`Update status for ${task.title}`}
                        value={task.status}
                        disabled={updatingId === task._id}
                        onChange={(e) =>
                          handleStatusChange(task._id, e.target.value)
                        }
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Tasks() {
  const token = localStorage.getItem("token");
  let isAdmin = false;

  if (token) {
    try {
      const decoded = jwtDecode(token);
      isAdmin = decoded?.role === "admin";
    } catch {
      isAdmin = false;
    }
  }

  return isAdmin ? <AdminTasks /> : <UserTasks />;
}

export default Tasks;
