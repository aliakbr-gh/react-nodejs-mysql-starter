import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { httpClient } from "../api/httpClient";
import useDocumentTitle from "../hooks/useDocumentTitle";

type UserData = {
  userId: number;
  username: string;
  name: string;
  role: string;
  isActive: boolean;
};

const DeleteUser = () => {
  useDocumentTitle("Delete User");
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      const response = await httpClient.get<UserData>(`/users/${userId}`);
      if (response.data) {
        setUser(response.data);
      }
      setLoading(false);
    };

    void fetchUser();
  }, [userId]);

  const handleDelete = async () => {
    setDeleting(true);

    try {
      await httpClient.delete(`/users/${userId}`, { showSuccessToast: true });
      navigate("/users");
    } catch (error) {
      void error;
    } finally {
      setDeleting(false);
    }
  };

  if (!userId) return <Navigate to="/users" replace />;

  if (loading && !user) return <div>Loading...</div>;

  return (
    <div>
      <h2>Delete User</h2>
      <p>Are you sure you want to delete this user?</p>
      {user && (
        <ul>
          <li>ID: {user.userId}</li>
          <li>Username: {user.username}</li>
          <li>Name: {user.name}</li>
          <li>Role: {user.role}</li>
        </ul>
      )}
      <button type="button" onClick={handleDelete} disabled={deleting}>
        {deleting ? "Deleting..." : "Delete User"}
      </button>
      <button type="button" onClick={() => navigate("/users")}>
        Cancel
      </button>
    </div>
  );
};

export default DeleteUser;
