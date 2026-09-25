
import { useAuth } from "../../context/AuthContext";
const AdminDashboard = () => {

  const {
    admin,
    isAuthenticated,
    loading
  } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div>

      <h1>Admin Dashboard</h1>

      <p>
        Welcome, {admin?.email}
      </p>

      <p>
        Authentication:
        {isAuthenticated ? " Verified" : " Not Verified"}
      </p>

    </div>
  );
};
export default AdminDashboard;