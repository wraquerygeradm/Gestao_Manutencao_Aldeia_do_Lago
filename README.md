# Aldeia do Lago - Sistema de Gestão Predial

Este projeto consiste em um sistema de gestão predial completo para o condomínio Aldeia do Lago, desenvolvido com **React**, **Tailwind CSS** e **Supabase**. Ele oferece um painel administrativo robusto para gerenciar proprietários, unidades, áreas comuns, equipamentos, ordens de serviço e relatórios.

## 🚀 Funcionalidades Principais

- **Autenticação de Usuários:** Login seguro com Supabase Auth e rotas protegidas.
- **Dashboard Administrativo:** Visão geral com KPIs e estatísticas de ordens de serviço.
- **Gestão de Ordens de Serviço (O.S.):**
  - Criação, visualização, edição e exclusão de O.S.
  - Filtragem por status, tipo e prioridade.
  - Detalhes da O.S. com informações de localização, responsáveis e datas.
  - Atualização de status de O.S.
- **Relatórios:**
  - Análise de O.S. por status, tipo e tendência mensal.
  - Análise de custos por tipo de manutenção.
  - Identificação de locais com mais solicitações.
  - Exportação de dados (CSV).
- **Estrutura do Condomínio:** Modelagem de blocos, unidades (apartamentos e bangalôs) e áreas comuns.
- **Gestão de Equipamentos:** Cadastro e monitoramento de equipamentos e sensores.

## ⚙️ Tecnologias Utilizadas

- **Frontend:** React (com Vite), Tailwind CSS, Lucide Icons, Recharts.
- **Backend/Banco de Dados:** Supabase (PostgreSQL, Auth, RLS, Storage).
- **Roteamento:** React Router DOM.
- **UI Components:** shadcn/ui.

## 📂 Estrutura do Projeto

```
aldeia-do-lago-admin/
├── public/
├── src/
│   ├── assets/             # Ativos estáticos (imagens, etc.)
│   ├── components/         # Componentes React reutilizáveis
│   │   ├── ui/             # Componentes de UI do shadcn/ui
│   │   ├── Dashboard.jsx   # Componente do Dashboard
│   │   ├── Layout.jsx      # Layout principal da aplicação
│   │   ├── Login.jsx       # Página de Login
│   │   ├── PrivateRoute.jsx# Componente de rota protegida
│   │   ├── Reports.jsx     # Componente de Relatórios
│   │   └── WorkOrders.jsx  # Componente de Ordens de Serviço
│   ├── hooks/              # Hooks React personalizados
│   │   ├── useAuth.jsx     # Hook de autenticação com Supabase
│   │   └── useWorkOrders.jsx # Hooks para CRUD de O.S., Unidades, Áreas, Usuários
│   ├── lib/                # Funções utilitárias e configuração
│   │   ├── supabase.jsx    # Configuração do cliente Supabase
│   │   └── utils.js        # Funções utilitárias (cn para tailwind)
│   ├── App.css             # Estilos globais e Tailwind
│   ├── App.jsx             # Componente principal da aplicação e roteamento
│   └── main.jsx            # Ponto de entrada da aplicação
├── database/               # Arquivos SQL para o banco de dados
│   └── schema.sql          # Schema completo do banco de dados
├── .env.example            # Exemplo de variáveis de ambiente
├── package.json            # Dependências e scripts do projeto
├── pnpm-lock.yaml
├── vite.config.js
└── README.md               # Este arquivo
```

## 🛠️ Configuração do Ambiente

### 1. Supabase

Para configurar o Supabase, siga os passos abaixo:

1.  **Crie um novo projeto Supabase:** Acesse [Supabase](https://supabase.com/) e crie um novo projeto.
2.  **Obtenha as credenciais:** No seu projeto Supabase, vá em `Settings > API` e copie a `Project URL` e a `Anon Public Key`.
3.  **Configure o banco de dados:**
    - Vá em `SQL Editor`.
    - Crie as tabelas e configure as políticas RLS executando o script `database/schema.sql` fornecido neste repositório.
    - **Importante:** O script já inclui a criação de um usuário administrador padrão (`admin@aldeiadolago.com.br`) e dados iniciais para blocos e áreas comuns. Você precisará definir a senha para este usuário através do painel do Supabase Auth ou criar um novo usuário.
4.  **Configurar Storage:** Crie um bucket chamado `work-order-attachments` para armazenar as fotos das ordens de serviço.

### 2. Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto (baseado no `.env.example`) e preencha com suas credenciais do Supabase:

```
VITE_SUPABASE_URL=sua_project_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_anon_public_key_do_supabase
```

### 3. Instalação e Execução Local

1.  **Clone o repositório:**
    ```bash
    git clone <URL_DO_SEU_REPOSITORIO_GITHUB>
    cd aldeia-do-lago-admin
    ```
2.  **Instale as dependências:**
    ```bash
    pnpm install
    ```
3.  **Inicie o servidor de desenvolvimento:**
    ```bash
    pnpm run dev
    ```
    O aplicativo estará disponível em `http://localhost:5173` (ou outra porta disponível).

## 🌐 Deploy no Netlify

1.  **Crie uma conta Netlify:** Acesse [Netlify](https://www.netlify.com/) e faça login.
2.  **Conecte seu repositório GitHub:**
    - No Netlify, clique em `Add new site` e depois em `Import an existing project`.
    - Conecte-se ao GitHub e selecione o repositório deste projeto.
3.  **Configurações de Build:**
    - **Build command:** `pnpm run build`
    - **Publish directory:** `dist`
4.  **Variáveis de Ambiente:** Adicione as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas configurações de ambiente do Netlify (`Site settings > Build & deploy > Environment`).
5.  **Deploy:** O Netlify fará o deploy automaticamente. Após o deploy, você terá uma URL pública para acessar seu site.

## 🔒 Políticas de Segurança (RLS)

As políticas de Row Level Security (RLS) foram configuradas no `schema.sql` para permitir que apenas usuários autenticados (`auth.role() = 'authenticated'`) realizem operações nas tabelas. Para um ambiente de produção, é crucial refinar essas políticas para implementar controle de acesso baseado em `roles` (admin, supervisor, técnico, proprietário) de forma mais granular, garantindo que cada tipo de usuário tenha acesso apenas aos dados e operações pertinentes à sua função.

## 📝 Documentação Adicional

Para mais detalhes sobre o uso de cada componente e a lógica de negócio, consulte os comentários no código-fonte e a documentação oficial das bibliotecas utilizadas (React, Tailwind CSS, Supabase, shadcn/ui, Recharts).

--- 

**Desenvolvido por Wr.Aquery com Manus AI**
