import { Route, Routes } from "react-router-dom";
import Dashboard from "../views/Dashboard";
import Login from "../views/Login";
import Profile from "../views/Profile";
import Unauthorized from "../views/Unauthorized";
import NotFound from "../views/NotFound";
import RootRedirect from "../views/RootRedirect";
import Logs from "../views/Logs";
import SystemLogs from "../views/SystemLogs";
import ChangePassword from "../views/ChangePassword";
import Users from "../views/Users";
import CreateUser from "../views/CreateUser";
import UpdateUser from "../views/UpdateUser";
import DeleteUser from "../views/DeleteUser";

const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/logs" element={<Logs />} />
      <Route path="/system-logs" element={<SystemLogs />} />
      <Route path="/users" element={<Users />} />
      <Route path="/users/create" element={<CreateUser />} />
      <Route path="/users/:userId/edit" element={<UpdateUser />} />
      <Route path="/users/:userId/delete" element={<DeleteUser />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/change-password" element={<ChangePassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/*" element={<NotFound />} />
    </Routes>
  );
};

export default Router;
