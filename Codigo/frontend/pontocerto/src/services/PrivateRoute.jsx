import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/useAuth";

export default function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading)
    return (
      <div className="spinner-border text-warning" role="status">
        <span className="visually-hidden">Carregando...</span>
      </div>
    );

  if (!isAuthenticated) return <Navigate to="/login" />;
  return children;
}
