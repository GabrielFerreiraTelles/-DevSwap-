# DevSwap Platform

Plataforma moderna de micro-projetos para desenvolvedores, construída com **React**, **Node.js** e **TypeScript**. Design inspirado no Fiverr com animações fluidas e interface responsiva.

## 🚀 Tecnologias

### Frontend
- **React 18** - Biblioteca UI moderna
- **TypeScript** - Tipagem estática para segurança
- **Vite** - Build tool ultra-rápida
- **Tailwind CSS** - Estilização utility-first
- **Framer Motion** - Animações fluidas e suaves
- **React Router** - Roteamento SPA
- **Axios** - Cliente HTTP
- **Lucide React** - Ícones modernos

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web minimalista
- **TypeScript** - Tipagem estática
- **CORS** - Cross-origin resource sharing

## 📁 Estrutura do Projeto

```
devswap/
├── client/              # Frontend React
│   ├── src/
│   │   ├── components/  # Componentes reutilizáveis
│   │   │   ├── BadgeCard.tsx
│   │   │   ├── Layout.tsx
│   │   │   ├── ProjectCard.tsx
│   │   │   └── PublishModal.tsx
│   │   ├── pages/       # Páginas da aplicação
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Messages.tsx
│   │   │   ├── ProjectDetail.tsx
│   │   │   └── Settings.tsx
│   │   ├── hooks/       # Custom hooks
│   │   ├── types/       # Definições TypeScript
│   │   └── App.tsx
│   └── package.json
├── server/              # Backend Node.js
│   ├── src/
│   │   ├── routes/      # Rotas da API
│   │   │   ├── projects.ts
│   │   │   ├── users.ts
│   │   │   └── messages.ts
│   │   ├── types/       # Definições TypeScript
│   │   └── index.ts
│   └── package.json
└── package.json         # Root package.json
```

## 🛠️ Instalação

1. **Instalar dependências:**
```bash
npm run install:all
```

2. **Configurar variáveis de ambiente (opcional):**
```bash
cd server
cp .env.example .env
# Edite o .env com suas configurações
```

3. **Iniciar desenvolvimento:**
```bash
npm run dev
```

Isso iniciará:
- **Frontend** em `http://localhost:3000`
- **Backend** em `http://localhost:5000`

## 📝 Scripts Disponíveis

### Root
- `npm run dev` - Inicia frontend e backend simultaneamente
- `npm run build` - Build de produção
- `npm run install:all` - Instala todas as dependências

### Client
- `npm run dev` - Inicia servidor de desenvolvimento Vite
- `npm run build` - Build de produção otimizado
- `npm run preview` - Preview do build de produção

### Server
- `npm run dev` - Inicia servidor com hot reload (tsx watch)
- `npm run build` - Compila TypeScript para JavaScript
- `npm start` - Inicia servidor de produção

## 🎨 Design System

O design segue a identidade visual DevSwap:

- **Background:** `#0F172A` (Azul-marinho profundo)
- **Primária:** `#38BDF8` (Azul elétrico)
- **Contraste:** `#FACC15` (Amarelo Girassol)
- **Sucesso:** `#22C55E` (Verde esmeralda)
- **Texto:** `#F1F5F9` (Branco gelado)
- **Texto Secundário:** `#94A3B8` (Cinza claro)

### Características do Design

- ✨ **Animações fluidas** com Framer Motion
- 📱 **100% responsivo** (mobile-first)
- 🎯 **Design tipo Fiverr** moderno e profissional
- 🌈 **Gradientes e efeitos** de blur
- ⚡ **Performance otimizada** com Vite
- 🎨 **Transições suaves** em todas as interações

## 🔌 API Endpoints

### Projetos
- `GET /api/projects` - Lista todos os projetos (com filtros)
- `GET /api/projects/:id` - Detalhes de um projeto
- `POST /api/projects` - Criar novo projeto
- `PUT /api/projects/:id` - Atualizar projeto
- `DELETE /api/projects/:id` - Deletar projeto

### Usuários
- `GET /api/users/me` - Obter usuário atual
- `PUT /api/users/me` - Atualizar usuário atual
- `GET /api/users/:id` - Obter usuário por ID

### Mensagens
- `GET /api/messages/conversations` - Lista conversas
- `GET /api/messages/:conversationId` - Mensagens de uma conversa
- `POST /api/messages` - Enviar mensagem

## 🎯 Funcionalidades Implementadas

### ✅ Dashboard
- Badge com progresso de XP animado
- Listagem de projetos em grid responsivo
- Busca em tempo real
- Filtros avançados (tecnologia, orçamento, status)
- Botão para publicar projeto
- Animações de entrada escalonadas

### ✅ Publicar Projeto
- Modal com validações completas
- Campos: título, descrição, orçamento, tecnologias, tags, prazo
- Validação em tempo real
- Feedback visual de erros
- Mensagem de sucesso animada
- Contadores de caracteres

### ✅ Mensagens
- Lista de conversas na lateral
- Área de chat com histórico
- Envio de mensagens em tempo real
- Interface moderna tipo WhatsApp
- Indicadores de não lidas

### ✅ Detalhes do Projeto
- Informações completas do projeto
- Tags e tecnologias
- Prazo e orçamento destacados
- Botões de ação (candidatar-se, mensagem)
- Design limpo e organizado

### ✅ Configurações
- Perfil do usuário com avatar
- Estatísticas (XP, projetos, avaliação)
- Edição de informações pessoais
- Alteração de senha
- Zona de perigo (exclusão de conta)

### ✅ Layout Responsivo
- Sidebar colapsável no mobile
- Menu hambúrguer animado
- Grid adaptativo (1-4 colunas)
- Touch-friendly em mobile
- Breakpoints otimizados

## 🔒 Segurança e Validações

- ✅ Validação de formulários no frontend
- ✅ Sanitização de inputs
- ✅ Limites de caracteres
- ✅ Validação de tipos (TypeScript)
- ✅ Tratamento de erros
- ✅ Feedback visual de erros

## 📦 Próximos Passos

- [ ] Autenticação JWT completa
- [ ] Banco de dados (MongoDB/PostgreSQL)
- [ ] Sistema de pagamentos
- [ ] Notificações em tempo real (WebSocket)
- [ ] Upload de arquivos
- [ ] Sistema de avaliações
- [ ] Chat em tempo real
- [ ] Sistema de badges dinâmico
- [ ] Dashboard de analytics
- [ ] PWA (Progressive Web App)

## 🚀 Deploy

### Frontend (Vercel/Netlify)
```bash
cd client
npm run build
# Deploy da pasta dist/
```

### Backend (Railway/Heroku)
```bash
cd server
npm run build
npm start
```

## 📄 Licença

MIT

## 👨‍💻 Desenvolvido com

- React + TypeScript
- Node.js + Express
- Tailwind CSS
- Framer Motion
- Vite

---

**DevSwap** - Transforme código em oportunidades 🚀
