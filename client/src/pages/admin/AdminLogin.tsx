import { useAuth } from "../../context/AuthContext";
import { loginAdmin } from "../../services/authService";
import { useNavigate } from "react-router-dom";
const { checkAuth } = useAuth();

const navigate = useNavigate();
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    await loginAdmin(email, password);

    await checkAuth();

    navigate("/admin");
  } catch (error) {
    console.error("Login failed:", error);
  }
};
const { admin, logout } = useAuth();

const handleLogout = async () => {
  await logout();

  navigate("/admin/login");
};
<button onClick={handleLogout}>
  Logout
</button>
