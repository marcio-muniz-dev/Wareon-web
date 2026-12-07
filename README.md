# Wareon Web

A modern, responsive inventory management dashboard built to simplify product tracking, stock monitoring, and warehouse organization.

## About the Project

Wareon Web is the frontend application of an inventory management platform designed to improve warehouse organization through a clean, intuitive, and responsive user interface.

The application focuses on usability, accessibility, and maintainable architecture, providing a structured dashboard for visualizing inventory information and accessing management features.

## Features

- Modern and responsive dashboard
- Inventory overview with statistical indicators
- Stock information and visual summaries
- Warehouse address organization
- Recent inventory activity
- Quick access to management actions
- Responsive navigation for desktop and mobile devices

*Note: Some dashboard information and interactions currently use demonstration data. Features are being progressively developed.*

## Technologies

- **Next.js 16** – React framework
- **React 19** – User interface library
- **TypeScript** – Static typing
- **Tailwind CSS 4** – Utility-first styling
- **shadcn/ui** – UI component configuration and components
- **Base UI** – Accessible interface primitives
- **Lucide React** – Icon library
- **Axios** – HTTP client
- **ESLint** – Code quality and static analysis

## Project Structure

```text
wareon-web/
├── public/
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── movement-chart.tsx
│   │   │   ├── quick-actions.tsx
│   │   │   ├── recent-addresses.tsx
│   │   │   ├── stat-card.tsx
│   │   │   ├── statistics.tsx
│   │   │   ├── system-status.tsx
│   │   │   └── welcome-banner.tsx
│   │   ├── layout/
│   │   │   ├── desktop-header.tsx
│   │   │   ├── mobile-header.tsx
│   │   │   ├── mobile-navigation.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── wareon-logo.tsx
│   │   └── ui/
│   │       └── button.tsx
│   ├── lib/
│   │   └── utils.ts
│   └── types/
│       └── navigation.ts
├── components.json
├── next.config.ts
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/marcio-muniz-dev/wareon-web.git
```

Navigate to the project directory:

```bash
cd wareon-web
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint |

## Development Status

Wareon Web is currently under development.

The dashboard layout and reusable interface components have been implemented. Additional functionality and integrations are being developed progressively.

## Author

**MDM Pro**

Full Stack Developer | Mechanical Engineer

GitHub: [@marcio-muniz-dev](https://github.com/marcio-muniz-dev)

Developed as part of the Wareon project.