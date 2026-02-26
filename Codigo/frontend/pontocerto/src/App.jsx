import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./services/PrivateRoute";
import AdminRoute from "./services/AdminRoute";
import MainLayout from "./components/MainLayout";
import HomePage from "./pages/HomePage";
import Login from "./pages/login/Login";
import Profile from "./pages/perfil/Profile";
import MeusPedidos from "./pages/perfil/MeusPedidos";
import MeuCadastro from "./pages/perfil/MeuCadastro";
import Cadastro from "./pages/cadastro/Cadastro";
import AdminPage from "./pages/admin/AdminPage";
import Usuarios from "./pages/admin/Usuarios";
import Administradores from "./pages/admin/Administradores";
import Produtos from "./pages/produtos/Produtos";
import Carrinho from "./pages/carrinho/Carrinho";
import Confirm from "./pages/cadastro/Confirm";
import AdminProdutos from "./pages/admin/AdminProdutos";
import AdminPedidos from "./pages/admin/AdminPedidos";
import AdminRegraPontos from "./pages/admin/AdminRegraPontos.jsx";
import AdminResgatePontos from "./pages/admin/AdminResgatePontos.jsx";
import AdminAvisos from "./pages/admin/AdminAvisos";
import ConfirmaPedido from "./pages/confirmaPedido/ConfirmaPedido";
import Avisos from "./pages/avisos/Avisos";
import MinhasReceitas from "./pages/perfil/MinhasReceitas";
import MeusCodigosResgate from "./pages/perfil/MeusCodigosResgate";
import ResgatePontos from "./pages/perfil/ResgatePontos.jsx";
import GestaoPromocoes from "./pages/admin/GestaoPromocoes";
import Promocao from "./pages/promocao/Promocao.jsx";
import ProductDetails from "./pages/produtos/ProductDetails";
import EditarPontuacaoUsuario from "./pages/admin/EditarPontuacaoUsuario";
import ForgotPassword from "./pages/login/ForgotPassword.jsx";
import ResetPassword from "./pages/login/ResetPassword.jsx";






function App() {
  //criando a instancia de produtos no local storage para clientes não logados
  if (localStorage.getItem("produtosSalvosLs") != []) {
    console.log("Redenizando produtos do local storage");
  } else {
    localStorage.setItem("produtosSalvosLs", []);
  }

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/auth/confirm" element={<Confirm />} />
            <Route path="/produto/:id" element={<ProductDetails />} />

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminPage />
                </AdminRoute>
              }
            >
              <Route path="administradores" element={<Administradores />} />
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="produtos" element={<AdminProdutos />} />
              <Route path="pedidos" element={<AdminPedidos />} />
              <Route path ="avisos" element={<AdminAvisos/>}></Route>
              <Route path="promocoes" element={<GestaoPromocoes />} /> 
              <Route path="pontuacao" element = {<AdminRegraPontos/>} /> 
              <Route path="premiacao" element = {<AdminResgatePontos/>}/>
              <Route path="editar-pontuacao-usuario" element={<EditarPontuacaoUsuario />} />
 

              {/*<Route path="item2" element={<Item2 />} /> aqui é possível importar novas paginas de admin para a gestao admin*/}
            </Route>

            <Route
              path="/perfil"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            >
              <Route index element={<Navigate to="cadastro" replace />} />
              <Route path="cadastro" element={<MeuCadastro />} />
              <Route path="pedidos" element={<MeusPedidos />} />
              <Route path="receitas" element={<MinhasReceitas />} />
              <Route path="resgatePontuacao" element={<ResgatePontos />} />
              <Route path="meusCodigosResgate" element={<MeusCodigosResgate/>} />
            </Route>

            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/produtos" element={<Produtos />} />
            <Route path="/carrinho" element={<Carrinho />} />
            <Route path="/confirma-pedido" element={<ConfirmaPedido />} />
            <Route path="/noticias" element={<Avisos />} />
            <Route path="/promocoes" element={<Promocao />} /> 
            
            {/* adicionar outras rotas  */} 
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
