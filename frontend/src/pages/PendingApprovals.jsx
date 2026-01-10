import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, XCircle } from "lucide-react";

export default function PendingApprovals() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/auth?tab=signin");
        return;
      }

      const res = await fetch("http://localhost:5000/api/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch users");

      const data = await res.json();

      const pending = data.filter(
        user =>
          (user.role === "restaurant" || user.role === "rider") &&
          user.approvalStatus === "pending"
      );

      setPendingUsers(pending);
    } catch (err) {
      console.error("Failed to load pending users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const approveUser = async (id) => {
    const token = localStorage.getItem("adminToken");

    const res = await fetch(`http://localhost:5000/api/admin/approve/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const data = await res.json();
      alert("Approve failed: " + data.message);
      return;
    }

    setPendingUsers(prev => prev.filter(u => u.id !== id));
  };

  const rejectUser = async (id) => {
    if (!window.confirm("Reject this user?")) return;

    const token = localStorage.getItem("adminToken");
    if (!token) return;

    const res = await fetch(
      `http://localhost:5000/api/admin/reject/${id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) {
      console.error("Reject failed");
      return;
    }

    setPendingUsers(prev => prev.filter(user => user.id !== id));
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">
        Pending Account Approvals
      </h1>

      {loading ? (
        <p>Loading...</p>
      ) : pendingUsers.length === 0 ? (
        <p>No users are pending approval.</p>
      ) : (
        <table className="w-full bg-white rounded-lg shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Role</th>
              <th className="p-4 text-left">Date Joined</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingUsers.map(user => (
              <tr key={user.id} className="border-t">
                <td className="p-4">{user.name}</td>
                <td className="p-4">{user.email}</td>
                <td className="p-4 capitalize">{user.role}</td>
                <td className="p-4">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4 flex justify-end gap-2">
                  <button
                    onClick={() => approveUser(user.id)}
                    className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded"
                  >
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button
                    onClick={() => rejectUser(user.id)}
                    className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded"
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
