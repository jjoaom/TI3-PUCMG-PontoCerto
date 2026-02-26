import { Link, useNavigate } from "react-router-dom";
import { TiShoppingCart } from "react-icons/ti";
import { FaUserAlt, FaCog, FaUser } from "react-icons/fa";
import logo from "../assets/logo.svg";
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/useAuth";

export default function Header() {
  const [quantidade, setQuantidade] = useState(0);
  const { user, isAuthenticated, isAdmin, logout, loading } = useAuth();
  const navigate = useNavigate();

  // Atualiza quantidade do carrinho
  const atualizarCarrinho = () => {
    const produtos = JSON.parse(localStorage.getItem("produtosSalvosLs")) || [];
    setQuantidade(produtos.length);
  };

  useEffect(() => {
    atualizarCarrinho();
    window.addEventListener("carrinhoAtualizado", atualizarCarrinho);
    return () => {
      window.removeEventListener("carrinhoAtualizado", atualizarCarrinho);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light py-2 sticky-top shadow-sm">
      <div className="container-fluid">
        {/* LOGO */}
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img
            src={logo}
            alt="Logo"
            style={{ height: "clamp(40px, 5vw, 56px)" }}
            className="d-inline-block align-text-top me-2 img-fluid"
          />
        </Link>

        {/* BOTÃO MOBILE */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* MENU */}
        <div className="collapse navbar-collapse" id="navbarContent">
          {/* Menu Principal */}
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 flex-column flex-lg-row">
            <li className="nav-item">
              <Link className="nav-link fw-bold px-2" to="/produtos">
                Produtos
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-bold px-2" to="/noticias">
                Notícias
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-bold px-2" to="/promocoes">
                Promoções
              </Link>
            </li>
          </ul>

          {/* Menu Usuário */}
          
          <ul className="navbar-nav mb-2 mb-lg-0 flex-row flex-wrap justify-content-end">
            {/* Carrinho */}
            {!isAdmin && (
            <li className="nav-item">
              <Link className="nav-link px-2" to="/carrinho" title="Meu carrinho">
                <div style={{ position: "relative", display: "inline-block" }}>
                  <TiShoppingCart size={24} />
                  {quantidade > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark">
                      {quantidade}
                    </span>
                  )}
                </div>
              </Link>
            </li>
            )}

            {/* Perfil */}
            {isAuthenticated && !isAdmin && (
              <li className="nav-item">
                {loading ? (
                  <span className="spinner-border spinner-border-sm text-warning"></span>
                ) : (
                  <Link className="nav-link px-2 d-flex align-items-center" to="/perfil">
                    <FaUser />
                    <span className="ms-1 d-none d-lg-inline">
                      {user?.username || "Perfil"}
                    </span>
                  </Link>
                )}
              </li>
            )}

            {/* Admin */}
            {isAdmin && (
              <li className="nav-item">
                <Link className="nav-link px-2 d-flex align-items-center" to="/admin">
                  <FaCog />
                  <span className="ms-1 d-none d-lg-inline">Admin</span>
                </Link>
              </li>
            )}

            {/* Login / Logout */}
            {!isAuthenticated ? (
              <li className="nav-item">
                <Link className="nav-link px-2 fw-bold" to="/login">
                  <FaUserAlt />
                  <span className="ms-1">Entre ou Cadastre-se</span>
                </Link>
              </li>
            ) : (
              <li className="nav-item">
                <button
                  className="btn btn-link nav-link px-2"
                  onClick={handleLogout}
                  style={{ textDecoration: "none" }}
                >
                  Logout
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
