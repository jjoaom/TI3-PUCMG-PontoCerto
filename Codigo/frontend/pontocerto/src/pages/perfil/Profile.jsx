import { api } from "../../services/api";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { TbUser } from "react-icons/tb";
import { BsBox2 } from "react-icons/bs";

export default function Profile() {
  const [userLogado, setUserLogado] = useState("");
  const location = useLocation();
  const [activeIndex, setActiveIndex] = useState(0);

  const tabs = [
    { label: "Meu cadastro", icon: <BsBox2 />, path: "cadastro" },
    { label: "Meus pedidos", icon: <TbUser />, path: "pedidos" },
    { label: "Minhas Receitas", icon: <TbUser />, path: "receitas" },
    { label: "Resgate de Pontuação", icon: <TbUser />, path: "resgatePontuacao" },
    { label: "Códigos de Resgate", icon: <TbUser />, path: "meusCodigosResgate" },
  ];

  const carregarUsuario = async () => {
    try {
      const response = await api.get("/auth/me/name");
      setUserLogado(response.data.name || "");
    } catch {
      setUserLogado("");
    }
  };

  useEffect(() => {
    carregarUsuario();
  }, []);

  useEffect(() => {
    const index = tabs.findIndex(tab => location.pathname.includes(tab.path));
    if (index >= 0) setActiveIndex(index);
  }, [location]);

  return (
    <div className="container">
      <div className="mt-4">
        <h1 className="text-primary">{userLogado}, confira aqui o seu perfil</h1>

        {/* Nav tabs do Bootstrap */}
        <ul className="nav nav-tabs mt-3">
          {tabs.map((tab, index) => (
            <li className="nav-item" key={tab.path}>
              <Link
                className={`nav-link d-flex align-items-center gap-2 ${activeIndex === index ? "active" : ""}`}
                to={tab.path}
              >
                {tab.icon} <span>{tab.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Outlet />
    </div>
  );
}
