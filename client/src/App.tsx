import { BrowserRouter } from "react-router-dom";
import Header from "./components/Header";
import Router from "./routes/Router";
import { useEffect, useRef } from "react";
import useLogout from "./hooks/useLogout";
import { useAuth } from "./contexts/AuthContext";
import { resetAuthExpiredGuard } from "./api/httpClient";

const AUTH_EXPIRED_EVENT = "lab360:auth-expired";

const AuthExpirationListener = () => {
  const logout = useLogout();
  const { token } = useAuth();
  const isLoggingOutRef = useRef(false);

  useEffect(() => {
    if (token) {
      isLoggingOutRef.current = false;
      resetAuthExpiredGuard();
    }
  }, [token]);

  useEffect(() => {
    const handleAuthExpired = () => {
      if (isLoggingOutRef.current) {
        return;
      }

      isLoggingOutRef.current = true;
      logout({ showError: true });
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    };
  }, [logout]);

  return null;
};

function App() {
  return (
    <BrowserRouter>
      <AuthExpirationListener />
      <Header />
      <Router />
    </BrowserRouter>
  );
}

export default App;
