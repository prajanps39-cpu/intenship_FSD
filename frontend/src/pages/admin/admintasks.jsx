import { useEffect, useState } from "react";
import API from "../../component/api";

const STATUS_BADGES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

function AdminTasks() {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [assignedTo, setAssignedTo] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const config = getAuthHeaders();
        const [usersRes, tasksRes] = await Promise.all([
          API.get("/api/users/getUser", config),
          API.get("/api/tasks", config),
        ]);

        if (usersRes.data.success) {
          setUsers(usersRes.data.data || []);
        }
        if (tasksRes.data.success) {
          setTasks(tasksRes.data.tasks || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load users or tasks."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const handleAllocateTask = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!assignedTo) {
      setError("Please select a user to allocate the task to.");
      return;
    }
    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await API.post(
        "/api/tasks",
        {
          assignedTo,
          title: title.trim(),
          description: description.trim(),
        },
        getAuthHeaders()
      );

      if (response.data.success) {
        setTasks((prev) => [response.data.task, ...prev]);
        setAssignedTo("");
        setTitle("");
        setDescription("");
        setSuccess("Task allocated successfully.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to allocate task.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError("");
    try {
      const response = await API.delete(
        `/api/tasks/${taskId}`,
        getAuthHeaders()
      );
      if (response.data.success) {
        setTasks((prev) => prev.filter((task) => task._id !== taskId));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task Allocation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Allocate tasks to users and manage assigned tasks.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mt-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Allocate a New Task
          </h2>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-700">
              {success}
            </div>
          )}

          <form onSubmit={handleAllocateTask} className="space-y-4">
            <div>
              <label
                htmlFor="allocate-user"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Allocate to user
              </label>
              <select
                id="allocate-user"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">-- Select a user --</option>
                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-title"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Task title
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Example: Create login page"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="task-description"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Description
              </label>
              <textarea
                id="task-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write a short description"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? "Allocating..." : "Allocate Task"}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900">Task List</h2>
            <span className="text-xs font-medium text-slate-500">
              {tasks.length} task(s)
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              No tasks allocated yet.
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-base font-semibold text-slate-900">
                          {task.title}
                        </h3>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                            STATUS_BADGES[task.status] ||
                            "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {task.status}
                        </span>
                      </div>
                      {task.description && (
                        <p className="text-sm text-slate-600 mt-1.5 whitespace-pre-line">
                          {task.description}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span>
                          Assigned to:{" "}
                          <strong className="font-medium text-slate-700">
                            {task.assignedTo?.name || "Unknown user"}
                          </strong>
                          {task.assignedTo?.email
                            ? ` (${task.assignedTo.email})`
                            : ""}
                        </span>
                        {task.taskId && <span>ID: {task.taskId}</span>}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task._id)}
                      className="text-xs font-medium text-red-600 hover:text-red-700 px-2.5 py-1 rounded border border-red-200 hover:bg-red-50 transition cursor-pointer"
                    >
                      Delete
                    </button>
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

export default AdminTasks;

