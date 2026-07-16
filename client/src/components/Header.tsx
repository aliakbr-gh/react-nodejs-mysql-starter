import type { FC } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import useLogout from "../hooks/useLogout";

const Header: FC = () => {
  const { user } = useAuth();
  const logout = useLogout();
  const role = user?.role;

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      roles: ["admin"],
    },
    { name: "Users", path: "/users", roles: ["admin"] },
    { name: "Logs", path: "/logs", roles: ["admin"] },
    { name: "System Logs", path: "/system-logs", roles: ["admin"] },
  ];

  return (
    <header>
      <h1>Lab360</h1>
      <nav className="flex gap-6">
        {user && (
          <>
            {menuItems
              .filter((item) => role !== undefined && item.roles.includes(role))
              .map((item) => (
                <NavLink key={item.path} to={item.path}>
                  {item.name}
                </NavLink>
              ))}

            <NavLink to="/profile">Profile</NavLink>
            <NavLink to="/change-password">Change Password</NavLink>
            <button type="button" onClick={() => logout()}>
              Logout
            </button>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
