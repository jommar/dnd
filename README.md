# D&D Tabletop Game with AI Game Master

A Nuxt 3 web app for lightweight D&D sessions with character management, session browser/join flow, dice rolling, guest-mode auth bypass for MVP, and a mock AI Game Master response path.

## 🎯 Project Vision

Create an accessible, AI-powered D&D experience where players can:

- Join game sessions with friends or strangers
- Create and manage D&D characters
- Interact with an intelligent AI Game Master
- Roll virtual dice and track game state
- Experience dynamic storytelling and adventures

## 🚀 Quick Start

### Prerequisites

- Node.js 18.x or higher
- Docker and Docker Compose
- Google Cloud account (for OAuth)
- OpenRouter account (for AI)

### Installation

```bash
# 1. Clone the project
git clone <repository-url>
cd dnd-game

# 2. Set up environment
cp .env.example .env
# Edit .env with your credentials

# 3. Start services
docker-compose up -d

# 4. Install dependencies
npm install

# 5. Set up database
npm run db:migrate
npm run db:seed

# 6. Start development server
npm run dev
```

### Access the Application

- Open browser to the configured app URL or local dev port
- If `SKIP_AUTHENTICATION=true`, the app uses a demo user for MVP flows
- Create your first character
- Create or join a game session
- Open the play screen and use the dice roller / mock AI GM

### Multiplayer Play

1. Start the app and make sure both players can reach the same URL.
2. Log in with separate Google accounts.
3. Each player creates a character from the Characters page.
4. One player creates a session from the Sessions page.
5. The second player joins that same session.
6. Both players click `Enter` on the same session.
7. Use the shared Game Chat in the play screen to talk and coordinate actions.

Notes:

- Session chat is shared per session and refreshes automatically.
- Messages are labeled with the selected character name.
- The AI Game Master response path is still mock-based for now.

## 📁 Project Structure

```
dnd-game/
├── PROJECT_PLAN.md          # Main project plan with feature tracking
├── TECHNICAL_SPEC.md        # Technical specifications & database schema
├── SETUP_GUIDE.md           # Detailed setup instructions
├── FEATURE_BACKLOG.md       # Feature details & user stories
├── .env.example             # Environment configuration template
├── README.md                # This file
│
├── docker-compose.yml       # Docker services (MySQL, Redis)
├── knexfile.js              # Database configuration
├── nuxt.config.ts           # Nuxt configuration
├── package.json             # Dependencies and scripts
│
├── server/                  # Backend API and middleware
├── components/              # Vue components
├── pages/                   # Application pages
├── composables/             # Vue composables
├── utils/                   # Shared utilities
└── database/                # Database migrations and seeds
```

## 📚 Documentation

### [PROJECT_PLAN.md](PROJECT_PLAN.md)

- Complete project overview and architecture
- Feature tracking with status indicators
- Implementation phases and timeline
- Progress dashboard and success metrics

### [TECHNICAL_SPEC.md](TECHNICAL_SPEC.md)

- Database schema with table definitions
- API endpoint specifications
- Component architecture
- Authentication flow diagrams
- AI integration patterns
- Security considerations

### [SETUP_GUIDE.md](SETUP_GUIDE.md)

- Step-by-step setup instructions
- Environment configuration
- Docker Compose setup
- Database migration procedures
- Development workflow
- Troubleshooting guide

### [FEATURE_BACKLOG.md](FEATURE_BACKLOG.md)

- Detailed user stories and acceptance criteria
- Feature prioritization (P0-P3)
- Technical requirements and dependencies
- Implementation timeline
- Risk assessment and testing strategy

## 🛠️ Tech Stack

### Frontend & Backend

- **Nuxt 3** - Full-stack framework with SSR
- **TypeScript** - Type safety and better developer experience
- **Vue 3** - Progressive JavaScript framework
- **Tailwind CSS** - Utility-first CSS framework
- **Nuxt UI** - Component library for Nuxt

### Database & ORM

- **MySQL** - Relational database
- **Knex.js** - SQL query builder
- **Redis** - Session storage and caching

### Authentication

- **Google OAuth 2.0** - User authentication
- **Nuxt Auth** - Authentication module for Nuxt
- **JWT** - JSON Web Tokens for API authentication

### AI Integration

- **OpenRouter API** - AI model aggregation platform
- **GPT-4 Turbo** - Primary AI model for Game Master
- **Prompt Engineering** - Custom prompts for D&D gameplay

### Infrastructure

- **Docker Compose** - Container orchestration
- **MySQL 8.0** - Database container
- **Redis 7** - Cache and session store
- **Environment Variables** - Configuration management

### Development Tooling

- **ESLint** - Code linting and quality enforcement
- **Prettier** - Code formatting and consistency
- **Husky** - Git hooks for commit validation
- **lint-staged** - Pre-commit automated formatting
- **Vitest** - Testing framework (v3.2.0 for Nuxt compatibility)

## 🎮 Core Features

### ✅ Phase 1: Foundation (Completed)

- [x] Project documentation and planning
- [x] Technical specifications
- [x] Environment configuration
- [x] Setup guides and procedures

### 🔄 Phase 2: Implementation (In Progress)

- [x] Nuxt 3 project setup
- [x] Docker Compose configuration
- [~] Google OAuth authentication
- [x] Database schema implementation
- [x] Character creation system
- [x] Dice rolling mechanics
- [x] Basic game session management

### 📋 Phase 3: AI Integration (Planned)

- [ ] OpenRouter API integration
- [~] AI Game Master implementation
- [~] Session chat for multiplayer play
- [ ] Turn management
- [ ] Game state persistence

### 🚀 Phase 4: Enhanced Features (Future)

- [ ] Advanced character creation
- [ ] Combat system
- [ ] Inventory management
- [ ] Spell system
- [ ] Campaign management
- [ ] Mobile-responsive design

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run preview          # Preview production build

# Database
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed database with initial data
npm run db:create-migration  # Create new migration
npm run db:create-seed   # Create new seed file

# Docker
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run docker:logs      # View Docker logs
npm run docker:reset     # Reset Docker services

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix linting issues
npm run format           # Format code with Prettier

# Testing
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate test coverage
```

### Development Workflow

1. **Start services**: `npm run docker:up`
2. **Run migrations**: `npm run db:migrate`
3. **Start dev server**: `npm run dev`
4. **Make changes** and see hot reload
5. **Run tests**: `npm run test`
6. **Format code**: `npm run format`
7. **Commit changes** with descriptive messages

## 📊 Progress Tracking

### Current Status

- **Overall Completion**: MVP foundation in place
- **Working Now**: Google OAuth login, character CRUD, dice rolling, session create/list/join/leave, shared session chat, play screen, mock AI GM responses
- **Partially Working**: multiplayer play uses session-backed polling instead of realtime sockets
- **Not Yet Implemented**: turn management, full game state persistence, real OpenRouter integration

### Feature Status

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for detailed feature tracking with status indicators (🟢 Not Started / 🟡 In Progress / ✅ Completed / 🔴 Blocked).

## 🤝 Contributing

### Getting Started

1. Read all documentation files
2. Set up development environment
3. Pick an issue from the backlog
4. Create a feature branch
5. Implement the feature
6. Write tests
7. Submit pull request

### Code Standards

- Follow TypeScript best practices
- Use Vue 3 Composition API
- Write meaningful commit messages
- Add tests for new functionality
- Update documentation as needed

## 🚨 Troubleshooting

### Common Issues

1. **Database connection failed**: Check Docker containers are running
2. **Google OAuth not working**: Verify credentials in .env file
3. **AI API errors**: Check OpenRouter API key and billing
4. **Port conflicts**: Change PORT in .env file

### Getting Help

- Check the [SETUP_GUIDE.md](SETUP_GUIDE.md) troubleshooting section
- Review error logs in Docker containers
- Verify all environment variables are set
- Ensure all prerequisites are installed

## 📈 Roadmap

### Short-term (Next 4 weeks)

- Complete foundation setup
- Implement authentication
- Build character creation
- Add dice rolling system
- Create basic game sessions

### Medium-term (Next 8 weeks)

- Integrate AI Game Master
- Implement real-time chat
- Add turn management
- Create character sheets
- Enhance UI/UX

### Long-term (Next 12 weeks)

- Add combat system
- Implement inventory management
- Create spell system
- Add campaign features
- Optimize for mobile

## 📄 License

This project is proprietary. All rights reserved.

## 🙏 Acknowledgments

- **Dungeons & Dragons** - Wizards of the Coast for the game system
- **OpenRouter** - For AI model aggregation
- **Nuxt.js** - For the excellent full-stack framework
- **Vue.js** - For the progressive JavaScript framework

## 📞 Contact

For questions or support:

- **Project Lead**: [Your Name]
- **Technical Lead**: [Your Name]
- **Documentation**: Complete in `/mnt/ai/dnd/`

---

_Last Updated: 2026-03-21_  
_Project Version: 1.0.0_

## 📝 Documentation Updates

### Documentation Update Checklist

When making changes to the project, ensure documentation is updated:

**Before committing changes**:

- [ ] Update relevant documentation files (see below)
- [ ] Update "Last Updated" timestamps
- [ ] Verify all links and references work
- [ ] Test any code examples or commands

**Documentation files to update based on changes**:

| Change Type              | Files to Update                                              | Commit Message Example                                |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------------------------- |
| **New Feature**          | `FEATURE_BACKLOG.md`, `PROJECT_PLAN.md`, `TECHNICAL_SPEC.md` | `docs(plan): update documentation for [feature-name]` |
| **API Changes**          | `TECHNICAL_SPEC.md`, `SETUP_GUIDE.md`                        | `docs(spec): update API documentation for [endpoint]` |
| **Setup Changes**        | `SETUP_GUIDE.md`, `.env.example`                             | `docs(setup): update environment configuration`       |
| **Dependency Updates**   | `README.md`, `SETUP_GUIDE.md`                                | `docs(deps): update tech stack documentation`         |
| **Architecture Changes** | `TECHNICAL_SPEC.md`, `PROJECT_PLAN.md`                       | `docs(arch): update architecture documentation`       |

### Documentation Standards

- Follow conventions in `DOCUMENTATION_GUIDE.md`
- Use consistent commit messages (see `COMMIT_CONVENTIONS.md`)
- Update progress tracking in `PROJECT_PLAN.md`
- Keep all examples tested and working

### Quick Reference

- **Commit Conventions**: See `COMMIT_CONVENTIONS.md`
- **Documentation Guide**: See `DOCUMENTATION_GUIDE.md`
- **Project Plan**: See `PROJECT_PLAN.md` for feature tracking
- **Setup Instructions**: See `SETUP_GUIDE.md` for environment setup
