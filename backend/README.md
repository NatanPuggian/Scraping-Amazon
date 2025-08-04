# Amazon Scraper

Uma aplicação web completa para fazer scraping de ofertas da Amazon e exibir os resultados em uma interface moderna e intuitiva.

## 🚀 Funcionalidades

### Backend (Flask)
- **Scraping Inteligente**: Utiliza tanto requests/BeautifulSoup quanto Selenium como fallback
- **API RESTful**: Endpoints para busca de produtos e verificação de saúde
- **Extração Completa**: Coleta nome, preço atual, preço anterior, link, avaliação, número de avaliações e informações de frete
- **CORS Habilitado**: Permite integração com frontend

### Frontend (React)
- **Interface Moderna**: Design responsivo com Tailwind CSS e componentes shadcn/ui
- **Busca Intuitiva**: Campo de busca com botão e suporte a Enter
- **Filtros Avançados**: 
  - Ordenação por nome, preço, avaliação ou número de avaliações
  - Ordem crescente ou decrescente
  - Filtro por avaliação mínima
  - Filtro apenas produtos com frete grátis
- **Visualização Rica**: 
  - Exibição de estrelas para avaliações
  - Cálculo automático de desconto
  - Indicadores visuais de frete grátis
  - Links diretos para a Amazon
- **Responsivo**: Funciona perfeitamente em desktop e mobile

## 📋 Informações Coletadas

Para cada produto encontrado, a aplicação coleta:

- ✅ Nome do produto
- ✅ Preço atual 
- ✅ Preço anterior (se disponível)
- ✅ Link do produto na Amazon
- ✅ Nota/avaliação (estrelas)
- ✅ Número de avaliações
- ✅ Status do frete grátis
- ✅ Cálculo automático de desconto

## 🛠️ Tecnologias Utilizadas

### Backend
- **Flask**: Framework web Python
- **BeautifulSoup4**: Parsing de HTML
- **Selenium**: Automação de browser para contornar proteções
- **Requests**: Requisições HTTP
- **Flask-CORS**: Suporte a CORS

### Frontend
- **React**: Biblioteca JavaScript para UI
- **Tailwind CSS**: Framework CSS utilitário
- **shadcn/ui**: Componentes UI modernos
- **Lucide React**: Ícones
- **Vite**: Build tool e dev server

## 🚀 Como Executar

### Pré-requisitos
- Python 3.11+
- Node.js 20+
- Google Chrome (para Selenium)

### Backend

1. **Navegue para o diretório do backend:**
   ```bash
   cd amazon-scraper
   ```

2. **Ative o ambiente virtual:**
   ```bash
   source venv/bin/activate
   ```

3. **Instale as dependências (se necessário):**
   ```bash
   pip install -r requirements.txt
   ```

4. **Execute o servidor:**
   ```bash
   python src/main.py
   ```

   O backend estará disponível em `http://localhost:5000`

### Frontend

1. **Navegue para o diretório do frontend:**
   ```bash
   cd amazon-scraper-frontend
   ```

2. **Instale as dependências (se necessário):**
   ```bash
   pnpm install
   ```

3. **Execute o servidor de desenvolvimento:**
   ```bash
   pnpm run dev --host
   ```

   O frontend estará disponível em `http://localhost:5173` (ou próxima porta disponível)

## 📡 API Endpoints

### `GET /api/scraper/health`
Verifica se o serviço está funcionando.

**Resposta:**
```json
{
  "status": "ok",
  "message": "Amazon Scraper API está funcionando"
}
```

### `GET /api/scraper/search`
Busca produtos na Amazon.

**Parâmetros:**
- `q` (obrigatório): Termo de busca
- `pages` (opcional): Número de páginas (1-5, padrão: 1)
- `selenium` (opcional): Forçar uso do Selenium (true/false, padrão: false)

**Exemplo:**
```
GET /api/scraper/search?q=notebook&pages=1&selenium=false
```

**Resposta:**
```json
{
  "success": true,
  "search_term": "notebook",
  "total_products": 5,
  "products": [
    {
      "name": "Notebook Dell Inspiron 15 3000 Intel Core i5 8GB 256GB SSD",
      "current_price": 2499.99,
      "previous_price": 2899.99,
      "link": "https://amazon.com.br/produto1",
      "rating": 4.3,
      "review_count": 1247,
      "free_shipping": true
    }
  ]
}
```

## 🎯 Como Usar a Interface

1. **Buscar Produtos:**
   - Digite o termo desejado no campo de busca
   - Clique em "Buscar" ou pressione Enter

2. **Filtrar Resultados:**
   - Use "Ordenar por" para escolher o critério de ordenação
   - Selecione "Ordem" para crescente ou decrescente
   - Defina "Avaliação mínima" para filtrar por qualidade
   - Marque "Apenas frete grátis" para ver só produtos com frete gratuito

3. **Visualizar Produtos:**
   - Cada produto mostra nome, preço, avaliação e frete
   - Descontos são calculados automaticamente
   - Clique em "Ver na Amazon" para ir ao produto

## ⚠️ Limitações e Considerações

### Proteções Anti-Bot
A Amazon possui proteções robustas contra scraping automatizado:
- **CAPTCHAs**: Podem aparecer após várias requisições
- **Rate Limiting**: Limitação de requisições por IP
- **User-Agent Detection**: Bloqueio de bots conhecidos
- **JavaScript Challenges**: Verificações dinâmicas

### Soluções Implementadas
- **Dual Strategy**: Tenta requests primeiro, Selenium como fallback
- **Headers Realistas**: User-Agent e headers de browser real
- **Delays Aleatórios**: Evita detecção por timing patterns
- **Headless Chrome**: Selenium configurado para ser discreto

### Dados de Demonstração
Para garantir que a interface funcione sempre, a aplicação inclui dados mockados que são exibidos quando o scraping real falha, permitindo testar todas as funcionalidades.

## 🔧 Estrutura do Projeto

```
amazon-scraper/
├── src/
│   ├── routes/
│   │   ├── scraper.py      # Lógica de scraping
│   │   └── user.py         # Rotas de usuário (template)
│   ├── models/
│   │   └── user.py         # Modelos de dados
│   ├── static/             # Arquivos estáticos
│   └── main.py            # Aplicação principal
├── venv/                  # Ambiente virtual Python
├── requirements.txt       # Dependências Python
└── README.md             # Este arquivo

amazon-scraper-frontend/
├── src/
│   ├── components/ui/     # Componentes shadcn/ui
│   ├── App.jsx           # Componente principal
│   └── main.jsx          # Entry point
├── public/               # Arquivos públicos
├── package.json          # Dependências Node.js
└── vite.config.js       # Configuração Vite
```

## 🚀 Melhorias Futuras

- **Proxy Rotation**: Usar múltiplos IPs para evitar bloqueios
- **Database**: Armazenar histórico de preços
- **Alertas**: Notificações de mudanças de preço
- **Mais Sites**: Suporte a outros e-commerces
- **Cache**: Sistema de cache para melhor performance
- **Autenticação**: Sistema de usuários e favoritos

## 📄 Licença

Este projeto é para fins educacionais e de demonstração. Respeite os termos de uso da Amazon ao fazer scraping.

