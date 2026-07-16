import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";

type LogoutOptions = {
  showError?: boolean;
  message?: string;
  fallbackMessage?: string;
};

const useLogout = () => {
  const { setToken, setUser } = useAuth();
  const navigate = useNavigate();

  const logout = ({
    showError = false,
    message,
    fallbackMessage = "Session expired. Please log in again.",
  }: LogoutOptions = {}) => {
    setToken(null);
    setUser(null);

    if (showError) {
      toast.error(message || fallbackMessage);
    }

    toast.success("Logged out successfully");
    navigate("/login", { replace: true });
  };

  return logout;
};

export default useLogout;
