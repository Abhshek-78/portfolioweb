import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminSidebar = () => {

  const { logout } = useAuth();

  return (
    <aside>

      <h2>Portfolio Admin</h2>

      <nav>

        <NavLink to="/admin">
          Dashboard
        </NavLink>

        <NavLink to="/admin/projects">
          Projects
        </NavLink>

        <NavLink to="/admin/skills">
          Skills
        </NavLink>

        <NavLink to="/admin/blog">
          Blog
        </NavLink>

        <NavLink to="/admin/analytics">
          Analytics
        </NavLink>

      </nav>

      <button onClick={logout}>
        Logout
      </button>

    </aside>
  );
};

export default AdminSidebar;