import { useEffect, useState } from "react";
import API from "../../component/api";

function AdminTeams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAllTeams = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await API.get("/api/teams", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.data.success) {
          setTeams(response.data.teams || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load teams.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllTeams();
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f6f9] py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Teams Overview</h1>
            <p className="text-sm text-slate-500 mt-1">
              View all teams formed by users on the platform.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {teams.length} team(s)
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
              Loading teams...
            </div>
          ) : teams.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              No teams have been formed yet.
            </div>
          ) : (
            <div className="space-y-3">
              {teams.map((team) => (
                <div
                  key={team._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h2 className="text-base font-semibold text-slate-900">
                      {team.name ||
                        `${team.requester?.name} & ${team.recipient?.name}`}
                    </h2>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                      {team.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(team.members || [team.requester, team.recipient]).map(
                      (member) => (
                        <span
                          key={member._id}
                          className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          <span>{member.name}</span>
                          <span className="text-slate-400">
                            ({member.email})
                          </span>
                        </span>
                      )
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-3">
                    Formed on{" "}
                    {new Date(team.updatedAt || team.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminTeams;

