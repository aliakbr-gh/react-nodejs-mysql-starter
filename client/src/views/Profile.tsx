import { useEffect, useState } from "react";
import { httpClient } from "../api/httpClient";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { formatDate } from "../utils/Helpers";

type ProfileData = {
  userId: number;
  username: string;
  name: string;
  role: string;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
};

const Profile = () => {
  useDocumentTitle("Profile");
  const [profile, setProfile] = useState<ProfileData | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const response = await httpClient.get<ProfileData>("/users/me");

      if (response.data) {
        setProfile(response.data);
      }
    };

    void fetchProfile();
  }, []);

  if (!profile) {
    return <div />;
  }

  return (
    <div>
      <h2>Profile</h2>
      <table>
        <tbody>
          <tr>
            <td>User ID</td>
            <td>{profile.userId}</td>
          </tr>
          <tr>
            <td>Username</td>
            <td>{profile.username}</td>
          </tr>
          <tr>
            <td>Name</td>
            <td>{profile.name}</td>
          </tr>
          <tr>
            <td>Role</td>
            <td>{profile.role}</td>
          </tr>
          <tr>
            <td>Status</td>
            <td>{profile.isActive ? "Active" : "Inactive"}</td>
          </tr>
          <tr>
            <td>Last Login</td>
            <td>{formatDate(profile.lastLogin)}</td>
          </tr>
          <tr>
            <td>Created At</td>
            <td>{formatDate(profile.createdAt)}</td>
          </tr>
          <tr>
            <td>Updated At</td>
            <td>{formatDate(profile.updatedAt)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default Profile;
