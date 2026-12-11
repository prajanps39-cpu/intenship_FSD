import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../component/api";

function Team() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [teams, setTeams] = useState([]);
  const [recipientId, setRecipientId] = useState("");
  const [teamName, setTeamName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [respondingId, setRespondingId] = useState(null);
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
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const fetchTeamData = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
        const [usersRes, myTeamsRes] = await Promise.all([
          API.get("/api/teams/users", config),
          API.get("/api/teams/my-teams", config),
        ]);

        if (usersRes.data.success) {
          setUsers(usersRes.data.users || []);
        }
        if (myTeamsRes.data.success) {
          setIncomingRequests(myTeamsRes.data.incomingRequests || []);
          setSentRequests(myTeamsRes.data.sentRequests || []);
          setTeams(myTeamsRes.data.teams || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load team data.");
      } finally {
        setLoading(false);
      }
    };

    fetchTeamData();
  }, [navigate]);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!recipientId) {
      setError("Please select a user to send a team invitation.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await API.post(
        "/api/teams/request",
        {
          recipientId,
          teamName: teamName.trim(),
        },
        getAuthHeaders()
      );

      if (response.data.success) {
        setSentRequests((prev) => [response.data.request, ...prev]);
        setRecipientId("");
        setTeamName("");
        setSuccess("Team invitation sent.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send team invitation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespond = async (requestId, action) => {
    setError("");
    setSuccess("");
    setRespondingId(requestId);
    try {
      const response = await API.patch(
        `/api/teams/${requestId}/respond`,
        { action },
        getAuthHeaders()
      );

      if (response.data.success) {
        setIncomingRequests((prev) =>
          prev.filter((req) => req._id !== requestId)
        );
        if (action === "accept" && response.data.team) {
          setTeams((prev) => [response.data.team, ...prev]);
          setSuccess("Team invitation accepted! You have formed a team.");
        } else {
          setSuccess("Team invitation declined.");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to respond to team invitation."
      );
    } finally {
      setRespondingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Teams</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Invite another user to form a team or accept incoming invitations.
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-slate-700">
            <Link to="/dashboard" className="hover:text-blue-600 transition">
              Dashboard
            </Link>
            <Link to="/tasks" className="hover:text-blue-600 transition">
              My Tasks
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Send Team Invitation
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

          <form onSubmit={handleSendRequest} className="space-y-4">
            <div>
              <label
                htmlFor="invite-user"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Select user
              </label>
              <select
                id="invite-user"
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">-- Select a user --</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="team-name"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Team name (optional)
              </label>
              <input
                id="team-name"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Example: Alpha Squad"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? "Sending..." : "Send Team Request"}
              </button>
            </div>
          </form>
        </div>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Incoming Invitations
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {incomingRequests.length} pending
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 text-sm text-slate-500">
              Loading invitations...
            </div>
          ) : incomingRequests.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 text-sm text-slate-500">
              No incoming team invitations.
            </div>
          ) : (
            <div className="space-y-3">
              {incomingRequests.map((req) => (
                <div
                  key={req._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex items-center justify-between gap-4 flex-wrap"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {req.requester?.name || "User"}{" "}
                      <span className="font-normal text-slate-500">
                        ({req.requester?.email})
                      </span>{" "}
                      invited you to form a team
                    </p>
                    {req.name && (
                      <p className="text-xs text-slate-600 mt-1">
                        Team name: <strong>{req.name}</strong>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={respondingId === req._id}
                      onClick={() => handleRespond(req._id, "accept")}
                      className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      disabled={respondingId === req._id}
                      onClick={() => handleRespond(req._id, "reject")}
                      className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 transition cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {sentRequests.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Sent Requests
              </h2>
              <span className="text-xs font-medium text-slate-500">
                {sentRequests.length} waiting
              </span>
            </div>
            <div className="space-y-3">
              {sentRequests.map((req) => (
                <div
                  key={req._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Invitation sent to{" "}
                      <strong>{req.recipient?.name}</strong> (
                      {req.recipient?.email})
                    </p>
                    {req.name && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Team name: {req.name}
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-200">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900">My Teams</h2>
            <span className="text-xs font-medium text-slate-500">
              {teams.length} team(s)
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 text-sm text-slate-500">
              Loading teams...
            </div>
          ) : teams.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 text-sm text-slate-500">
              You are not in any team yet.
            </div>
          ) : (
            <div className="space-y-3">
              {teams.map((team) => (
                <div
                  key={team._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-base font-semibold text-slate-900">
                      {team.name ||
                        `${team.requester?.name} & ${team.recipient?.name}`}
                    </h3>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                      Active Team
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
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Team;
