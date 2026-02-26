// src/pages/admin/AdminPage.jsx
import { Link, Outlet } from "react-router-dom";
import { RiAdminLine, RiUserLine, RiReceiptLine } from "react-icons/ri";
import { MdOutlineLocalGroceryStore } from "react-icons/md";
import { useAuth } from "../../contexts/useAuth";

export default function AdminPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center mt-5">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="text-start">
          <h1 className="azul">Bem-vindo, {user?.username || "Admin"}.</h1>
        </div>
      </div>

      <div className="row">
        <nav className="col-lg-2 mb-4 mb-lg-0">
          <ul className="list-group shadow-sm rounded">
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="administradores">
                <RiAdminLine className="me-2" /> Gestão de Administradores
              </Link>
            </li>
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="usuarios">
                <RiUserLine className="me-2" /> Gestão de Usuários
              </Link>
            </li>
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="produtos">
                <MdOutlineLocalGroceryStore className="me-2" /> Gestão de Produtos
              </Link>
            </li>
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="pedidos">
                <RiReceiptLine className="me-2" /> Gestão de Pedidos
              </Link>
            </li>
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="avisos">
                <RiReceiptLine className="me-2" /> Gestão de Avisos
              </Link>

            </li>
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="promocoes">
                <RiReceiptLine className="me-2" /> Gestão de Promoções
              </Link>
              
            </li>
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="pontuacao">
                <RiReceiptLine className="me-2" /> Editar Regra de Pontuação
              </Link>
              
            </li>
            <li className="list-group-item border-0 py-3 hvr-underline-from-left">
              <Link className="fs-5 azul text-decoration-none" to="premiacao">
                <RiReceiptLine className="me-2" /> Aprovar Premiações
              </Link>
              
            </li>
          </ul>
        </nav>

        <main className="col-lg-10">
          <div className="p-4 bg-white rounded shadow-sm h-100">
            <Outlet /> {/* Renderiza o componente filho */}
          </div>
        </main>
      </div>
    </div>
  );
}
