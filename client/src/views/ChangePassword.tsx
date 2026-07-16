import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { httpClient } from "../api/httpClient";
import { useAuth } from "../contexts/AuthContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useLogout from "../hooks/useLogout";

type ChangePasswordResponse = {
  message: string;
};

const ChangePassword = () => {
  useDocumentTitle("Change Password");
  const logout = useLogout();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      await httpClient.post<ChangePasswordResponse>(
        "/users/change-password",
        {
          currentPassword,
          newPassword,
          confirmPassword,
        },
        {
          showSuccessToast: true,
        }
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      logout({
        showError: true,
        message: "Password changed successfully. Please log in again.",
      });
    } catch (error) {
      void error;
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div>
      <h2>Change Password</h2>
      <form onSubmit={handleChangePassword}>
        <div>
          <label htmlFor="currentPassword">Current Password</label>
          <input
            id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="newPassword">New Password</label>
          <input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Change Password"}
        </button>
      </form>
    </div>
  );
};

export default ChangePassword;
