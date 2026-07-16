import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { httpClient } from "../api/httpClient";
import useDocumentTitle from "../hooks/useDocumentTitle";

const roles = ["admin", "receptionist", "lab_technician", "doctor"] as const;

type UserData = {
  userId: number;
  username: string;
  name: string;
  role: (typeof roles)[number];
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
};

const UpdateUser = () => {
  useDocumentTitle("Update User");
  const { userId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<(typeof roles)[number]>("receptionist");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      const response = await httpClient.get<UserData>(`/users/${userId}`);

      if (response.data) {
        setUser(response.data);
        setUsername(response.data.username);
        setName(response.data.name);
        setRole(response.data.role);
        setIsActive(response.data.isActive);
      }
      setLoading(false);
    };

    void fetchUser();
  }, [userId]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);

    try {
      await httpClient.put(
        `/users/${userId}`,
        { username, name, role, isActive },
        { showSuccessToast: true }
      );
      navigate("/users");
    } catch (error) {
      void error;
    } finally {
      setSaving(false);
    }
  };

  if (!userId) return <Navigate to="/users" replace />;

  if (loading && !user) return <div>Loading...</div>;

  return (
    <div>
      <h2>Update User</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="role">Role</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as (typeof roles)[number])}
          >
            {roles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="isActive">Active</label>
          <input
            id="isActive"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
        </div>
        <button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update User"}
        </button>
      </form>
    </div>
  );
};

export default UpdateUser;
