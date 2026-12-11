import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../component/api";

const STATUS_BADGES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const config = getAuthHeaders();
        const [userRes, tasksRes] = await Promise.all([
          API.get("/api/users/getuserbyid", config),
          API.get("/api/tasks/my-tasks", config),
        ]);

        if (userRes.data.success) {
          setUser(userRes.data.data);
        }
        if (tasksRes.data.success) {
          setTasks(tasksRes.data.tasks || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const handleToggleTick = async (task) => {
    const isCompleted = task.status === "Completed";
    const nextStatus = isCompleted ? "Pending" : "Completed";

    setError("");
    setTogglingId(task._id);
    try {
      const response = await API.patch(
        `/api/tasks/${task._id}/status`,
        { status: nextStatus },
        getAuthHeaders()
      );

      if (response.data.success) {
        setTasks((prev) =>
          prev.map((item) =>
            item._id === task._id ? { ...item, status: nextStatus } : item
          )
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  const pendingCount = tasks.length - completedCount;

  const filteredTasks = tasks.filter((task) => {
    if (filter === "Pending") return task.status !== "Completed";
    if (filter === "Completed") return task.status === "Completed";
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {user ? `Welcome, ${user.name}` : "User Dashboard"}
            </h1>
            {user?.email && (
              <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/tasks"
              className="text-sm font-medium text-slate-700 hover:text-blue-600 transition"
            >
              My Tasks
            </Link>
            <Link
              to="/team"
              className="text-sm font-medium text-slate-700 hover:text-blue-600 transition"
            >
              Teams
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total Assigned
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {tasks.length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Pending
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {pendingCount}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Completed
            </p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {completedCount}
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Assigned Tasks
              </h2>
              <p className="text-xs text-slate-500">
                Tick a task to mark it as completed.
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              {["All", "Pending", "Completed"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                    filter === tab
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              Loading your tasks...
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              {tasks.length === 0
                ? "No tasks have been allocated to you yet."
                : `No ${filter.toLowerCase()} tasks.`}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const isCompleted = task.status === "Completed";
                const isUpdating = togglingId === task._id;

                return (
                  <div
                    key={task._id}
                    className={`bg-white rounded-xl border shadow-sm p-5 transition ${
                      isCompleted
                        ? "border-emerald-200 bg-emerald-50/30"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isCompleted}
                        aria-label={`Mark ${task.title} as ${
                          isCompleted ? "pending" : "completed"
                        }`}
                        disabled={isUpdating}
                        onClick={() => handleToggleTick(task)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition cursor-pointer ${
                          isCompleted
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white hover:border-blue-500"
                        } ${isUpdating ? "opacity-50" : ""}`}
                      >
                        {isCompleted && (
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            className="h-3.5 w-3.5"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          >
                            <path
                              d="M3.5 8.5L6.5 11.5L12.5 4.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h3
                            className={`text-base font-semibold ${
                              isCompleted
                                ? "line-through text-slate-400"
                                : "text-slate-900"
                            }`}
                          >
                            {task.title}
                          </h3>
                          <span
                            className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                              STATUS_BADGES[task.status] ||
                              "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {task.status}
                          </span>
                        </div>

                        <p
                          className={`text-sm mt-1 whitespace-pre-line ${
                            isCompleted ? "text-slate-400" : "text-slate-600"
                          }`}
                        >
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
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
