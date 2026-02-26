// Importa os ícones do Facebook, Instagram e WhatsApp da biblioteca react-icons
// Esses ícones são usados dentro do footer para redes sociais
import { IoLogoInstagram, IoLogoFacebook, IoLogoWhatsapp } from "react-icons/io"; 

// Declaração do componente Footer que será exportado como padrão
// Componente funcional do React
export default function Footer() {
  
  // Cria uma constante que guarda o ano atual usando o objeto Date do JavaScript
  // Serve para exibir dinamicamente o ano no copyright
  const currentYear = new Date().getFullYear(); 

  // Retorna o JSX (estrutura de HTML dentro do React) que representa o footer
  return (
    // Elemento <footer> representa o rodapé da página
    <footer 
      className="footer mt-auto" 
      // "footer" é uma classe personalizada (pode ser usada para estilização global)
      // "mt-auto" (margin-top auto) faz o footer "grudar" na parte inferior da tela em layouts flexíveis
      style={{ 
        backgroundColor: "#343a40", // Cor de fundo do footer (cinza escuro)
        color: "#f8f9fa",           // Cor padrão do texto (claro, quase branco)
        padding: "1.5rem 0",        // Espaçamento interno: 1.5rem acima e abaixo, 0 nas laterais
        borderTop: "1px solid #495057" // Borda superior fina para separar visualmente o footer do conteúdo
      }}
    >
      {/* Container centralizado do Bootstrap */}
      <div className="container text-center">
        {/* "container" centraliza o conteúdo horizontalmente e aplica padding lateral */}
        {/* "text-center" alinha o texto ao centro */}

        {/* Nome da mercearia */}
        <h5 className="text-primary mb-2">
          {/* "text-primary" aplica a cor primária definida no Bootstrap (azul padrão) */}
          {/* "mb-2" (margin-bottom 2) adiciona espaço abaixo do título */}
          Mercearia Ponto Certo
        </h5>

        {/* Endereço da loja */}
        <p className="mb-1">
          {/* "mb-1" (margin-bottom 1) adiciona pequeno espaço abaixo do parágrafo */}
          Rua Gleucy José de Oliveira n.97, Conjunto Taquaril, Belo Horizonte, Brasil.
        </p>

        {/* Telefone e horário de funcionamento */}
        <p className="mb-2">
          {/* "mb-2" adiciona espaço abaixo */}
          Telefone: (31)  98461-9823 | Horário: Seg a Sáb, 7h às 18h
        </p>

        {/* Frase de destaque sobre a mercearia */}
        <p 
          className="mb-3" 
          style={{ color: "#ffffff" }} 
          // "mb-3" adiciona espaço maior abaixo do parágrafo
          // "color: #ffffff" força a cor branca para destaque no fundo escuro
        >
          Conectando você à nossa mercearia! Informações sobre produtos, promoções e horários diretamente no seu dispositivo. Simplifique suas compras e aproveite nossas novidades.
        </p>

        {/* Div que contém os ícones das redes sociais */}
        <div className="d-flex justify-content-center gap-3 mb-2">
          {/* 
            "d-flex" transforma a div em flex container 
            "justify-content-center" centraliza horizontalmente os itens dentro da div
            "gap-3" adiciona espaçamento entre os itens (ícones) 
            "mb-2" adiciona margem inferior
          */}

          {/* Ícone do Facebook */}
          <a 
            href="#" // Link do Facebook (atualmente vazio, substituir com URL real)
            style={{ color: "#1588fbff" }} // Define a cor azul do ícone
          >
            <IoLogoFacebook size={22} /> 
            {/* Tamanho do ícone em pixels */}
          </a>

          {/* Ícone do Instagram */}
          <a 
            href="https://www.instagram.com/mercearia_ponto_certo/" // Link direto para Instagram
            style={{ color: "#fc0394ff" }} // Cor rosa do ícone
          >
            <IoLogoInstagram size={22} />
          </a>

          {/* Ícone do WhatsApp */}
          <a 
            href="https://wa.me/5531984619823" // Link direto para abrir conversa no WhatsApp com o número da loja
            target="_blank" // Abre o link em nova aba
            rel="noopener noreferrer" // Segurança ao abrir links externos (impede que a página de destino acesse a página original)
            style={{ color: "#1bda02ff" }} // Cor verde característica do WhatsApp
          >
            <IoLogoWhatsapp size={22} />
          </a>
        </div>

        {/* Copyright */}
        <p className="mb-0 small">
          {/* "mb-0" remove margem inferior */}
          {/* "small" diminui o tamanho da fonte */}
          © {currentYear} Mercearia Ponto Certo. Todos os direitos reservados.
          {/* Exibe dinamicamente o ano atual usando a constante currentYear */}
        </p>
      </div>
    </footer>
  );
}
