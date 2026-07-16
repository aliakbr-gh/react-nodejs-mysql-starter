import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import { useAuth } from "../contexts/AuthContext";
import { httpClient } from "../api/httpClient";
import useDocumentTitle from "../hooks/useDocumentTitle";

type LoginResponseData = {
  token: string;
  user: {
    userId: number;
    username: string;
    name: string;
    role: "admin" | "receptionist" | "lab_technician" | "doctor";
  };
};

const Login = () => {
  useDocumentTitle("Login");
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { setToken, setUser, user } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = { username, password };
      const response = await httpClient.post<LoginResponseData>("/auth/login", payload, {
        showSuccessToast: true,
      });
      
      if (response.data) {
        setToken(response.data.token);
        setUser(response.data.user);
      }
      navigate("/");
    } catch (error) {
      void error;
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  if (user) return <Navigate to="/" replace />;

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <div>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" disabled={loading}>
          Login
        </button>
      </form>
    </div>
  );
};

export default Login;
