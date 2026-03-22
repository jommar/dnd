# D&D Tabletop Game - Project Plan

## Project Overview

A web-based Dungeons & Dragons tabletop game with AI Game Master capabilities using OpenRouter, Google OAuth login, and a full-stack Nuxt 3 application with MySQL database.

## Vision

Create an accessible, AI-powered D&D experience where players can join sessions, create characters, and interact with an intelligent Game Master that can generate stories, control NPCs, and adjudicate rules.

## Tech Stack

- **Frontend/Backend**: Nuxt 3 (Full-stack with SSR)
- **Database**: MySQL with Knex.js
- **Authentication**: Google OAuth via Nuxt Auth
- **AI Integration**: OpenRouter API
- **Containerization**: Docker Compose
- **Styling**: Tailwind CSS + Nuxt UI
- **Language**: TypeScript

## Feature Tracking

### Legend:

- **Status**: 🟢 Not Started / 🟡 In Progress / ✅ Completed / 🔴 Blocked
- **Priority**: 🔴 High / 🟡 Medium / 🟢 Low
- **Phase**: 1-5 (see Implementation Phases below)

| Feature                   | Status         | Priority  | Phase | Notes                                                               |
| ------------------------- | -------------- | --------- | ----- | ------------------------------------------------------------------- |
| **Foundation**            |
| Project Documentation     | ✅ Completed   | 🔴 High   | 1     | Core docs exist and were refreshed for MVP state                    |
| Nuxt 3 Project Setup      | ✅ Completed   | 🔴 High   | 1     | App builds successfully with Nuxt 3                                 |
| Docker MySQL Setup        | ✅ Completed   | 🔴 High   | 1     | Local Docker environment is operational                             |
| Environment Configuration | ✅ Completed   | 🔴 High   | 1     | `.env`-driven config in use                                         |
| Project Structure         | ✅ Completed   | 🔴 High   | 1     | Directory organization in place                                     |
| **Authentication**        |
| Google OAuth Integration  | 🟡 In Progress | 🔴 High   | 1     | OAuth routes exist, but MVP also relies on skip-auth demo user flow |
| Session Management        | 🟡 In Progress | 🔴 High   | 1     | JWT/Redis/session middleware present; needs broader validation      |
| User Profiles             | 🟢 Not Started | 🟡 Medium | 2     | Basic profile system                                                |
| **Database**              |
| Database Schema Design    | ✅ Completed   | 🔴 High   | 2     | Core tables and foreign keys are implemented                        |
| Knex.js Setup             | ✅ Completed   | 🔴 High   | 2     | Migrations and queries are active                                   |
| Seed Data                 | 🟢 Not Started | 🟡 Medium | 2     | Initial data population                                             |
| **Character System**      |
| Character Creation UI     | ✅ Completed   | 🔴 High   | 2     | Form and create flow working for MVP                                |
| Character Attributes      | ✅ Completed   | 🔴 High   | 2     | STR, DEX, CON, INT, WIS, CHA persisted                              |
| Race/Class Selection      | ✅ Completed   | 🟡 Medium | 2     | Simplified options available                                        |
| Inventory Management      | 🟢 Not Started | 🟢 Low    | 3     | Basic inventory                                                     |
| **Game Mechanics**        |
| Dice Rolling System       | ✅ Completed   | 🔴 High   | 2     | Dice API/UI working, optional session persistence added             |
| Game Session Management   | ✅ Completed   | 🔴 High   | 3     | Create/list/view/join/leave flows working for MVP                   |
| Turn Management           | 🟢 Not Started | 🟡 Medium | 4     | Basic turn system                                                   |
| Real-time Chat            | 🟢 Not Started | 🟡 Medium | 4     | Player-GM communication                                             |
| **AI Integration**        |
| OpenRouter API Setup      | 🟢 Not Started | 🔴 High   | 3     | API integration                                                     |
| AI Prompt Engineering     | 🟡 In Progress | 🔴 High   | 3     | Mock GM response endpoint exists                                    |
| Conversation Context      | 🟢 Not Started | 🔴 High   | 3     | Maintain chat history                                               |
| NPC Control System        | 🟢 Not Started | 🟡 Medium | 4     | AI-controlled NPCs                                                  |
| Story Generation          | 🟡 In Progress | 🟡 Medium | 4     | Mock narrative generation only                                      |
| **UI/UX**                 |
| Landing Page              | ✅ Completed   | 🟡 Medium | 1     | Initial project introduction page exists                            |
| Game Session UI           | 🟡 In Progress | 🔴 High   | 4     | Play screen exists but uses mostly local/mock chat state            |
| Character Sheet UI        | 🟡 In Progress | 🔴 High   | 2     | Character display present in pages, not a full sheet                |
| Responsive Design         | 🟢 Not Started | 🟡 Medium | 5     | Mobile compatibility                                                |
| **Deployment**            |
| Production Build Setup    | ✅ Completed   | 🟡 Medium | 5     | `npm run build` passes                                              |
| Docker Production Config  | 🟢 Not Started | 🟢 Low    | 5     | Container orchestration                                             |
| Monitoring & Logging      | 🟢 Not Started | 🟢 Low    | 5     | Application monitoring                                              |

## Progress Dashboard

### Overall Completion: 55%

- **Phase 1 (Foundation)**: 5/5 features (100%)
- **Phase 2 (Core Systems)**: 6/8 features completed or in usable MVP state (75%)
- **Phase 3 (AI Integration)**: 1/4 features partially implemented (25%)
- **Phase 4 (Gameplay)**: 1/4 features partially implemented (25%)
- **Phase 5 (Polish)**: 1/3 features completed (33%)

### Current Blockers

- Google OAuth path still needs end-to-end validation and alignment with MVP guest mode
- Play/chat flow is not persisted to `game_messages`
- Real AI integration is still mocked

### Recent Updates

- 2026-03-21: Project plan created
- 2026-03-21: Complete documentation foundation established
- 2026-03-21: Docker Compose configuration created
- 2026-03-21: Database configuration files created
- 2026-03-21: Project structure initialized
- 2026-03-21: Character creation fixed by generating IDs and supporting demo-user auth flow
- 2026-03-21: Character GET/PUT/DELETE consolidated under `/api/characters/[id]`
- 2026-03-21: Session create/list/view/join/leave flows wired to the database
- 2026-03-21: Dice roller updated to support session and character persistence
- 2026-03-21: Nuxt typecheck and production build confirmed passing after MVP fixes

## Implementation Phases

### Phase 1: Foundation (Weeks 1-2)

**Goal**: Establish development environment and basic project structure

- Set up Nuxt 3 with TypeScript
- Configure Docker Compose for MySQL
- Implement Google OAuth authentication
- Create project documentation

### Phase 2: Core Systems (Weeks 3-4)

**Goal**: Build character system and basic game mechanics

- Database schema implementation
- Character creation system
- Dice rolling mechanics
- Basic UI components

### Phase 3: AI Integration (Weeks 5-6)

**Goal**: Integrate AI Game Master capabilities

- OpenRouter API integration
- AI prompt engineering
- Conversation context management
- Basic AI response handling

### Phase 4: Gameplay (Weeks 7-8)

**Goal**: Implement game session functionality

- Game session management
- Real-time chat system
- Turn management
- Game state persistence

### Phase 5: Polish & Deployment (Weeks 9-10)

**Goal**: Refine UI/UX and prepare for production

- UI/UX improvements
- Testing and bug fixes
- Production deployment setup
- Performance optimization

## Success Metrics

- **User Engagement**: Active game sessions per week
- **AI Performance**: Response quality and relevance
- **System Stability**: Uptime and error rates
- **User Satisfaction**: Feedback and ratings

## Risk Management

| Risk                      | Probability | Impact | Mitigation                         |
| ------------------------- | ----------- | ------ | ---------------------------------- |
| AI API costs              | Medium      | High   | Implement caching, rate limiting   |
| Database performance      | Low         | Medium | Index optimization, query tuning   |
| OAuth integration issues  | Low         | High   | Thorough testing, fallback options |
| Real-time sync complexity | Medium      | Medium | Use established WebSocket patterns |

## Team & Responsibilities

- **Development**: Full-stack implementation
- **AI Integration**: Prompt engineering and API integration
- **UI/UX**: Interface design and user experience
- **DevOps**: Deployment and infrastructure

## Next Steps

1. Finish and verify Google OAuth against the current middleware/session setup
2. Persist play/chat activity into `game_messages`
3. Replace mock AI GM responses with real OpenRouter integration
4. Add tests around character/session flows and auth bypass mode

---

_Last Updated: 2026-03-21_  
_Document Version: 1.1_

## Documentation Updates

### Update Checklist

When updating this project plan:

**Feature Status Updates**:

- [ ] Update feature status (🟢/🟡/✅/🔴)
- [ ] Update progress dashboard percentages
- [ ] Add entry to "Recent Updates" section
- [ ] Update "Last Updated" timestamp

**Phase Completion**:

- [ ] Update phase completion percentages
- [ ] Move completed features to next phase if applicable
- [ ] Review and update "Next Steps"

**Commit Message**: Use `docs(plan): update project plan for [feature/phase]`
