# D&D Tabletop Game - Technical Specifications

## Database Schema

### Tables Overview

#### 1. users
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  google_id VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);
```

#### 2. characters
```sql
CREATE TABLE characters (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  race VARCHAR(50) NOT NULL,
  class VARCHAR(50) NOT NULL,
  level INT DEFAULT 1,
  experience INT DEFAULT 0,
  
  -- Core attributes
  strength INT NOT NULL DEFAULT 10,
  dexterity INT NOT NULL DEFAULT 10,
  constitution INT NOT NULL DEFAULT 10,
  intelligence INT NOT NULL DEFAULT 10,
  wisdom INT NOT NULL DEFAULT 10,
  charisma INT NOT NULL DEFAULT 10,
  
  -- Derived stats
  hit_points INT NOT NULL DEFAULT 10,
  max_hit_points INT NOT NULL DEFAULT 10,
  armor_class INT NOT NULL DEFAULT 10,
  speed INT NOT NULL DEFAULT 30,
  
  -- Inventory (JSON for flexibility)
  inventory JSON DEFAULT (JSON_OBJECT()),
  equipment JSON DEFAULT (JSON_OBJECT()),
  spells JSON DEFAULT (JSON_ARRAY()),
  
  -- Metadata
  background TEXT,
  personality TEXT,
  appearance TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);
```

#### 3. game_sessions
```sql
CREATE TABLE game_sessions (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  game_master_id VARCHAR(36) NOT NULL,
  status ENUM('pending', 'active', 'paused', 'completed', 'cancelled') DEFAULT 'pending',
  max_players INT DEFAULT 5,
  current_turn_index INT DEFAULT 0,
  settings JSON DEFAULT (JSON_OBJECT()),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP NULL,
  ended_at TIMESTAMP NULL,
  
  FOREIGN KEY (game_master_id) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_game_master (game_master_id)
);
```

#### 4. session_players
```sql
CREATE TABLE session_players (
  session_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  character_id VARCHAR(36) NOT NULL,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_ready BOOLEAN DEFAULT FALSE,
  turn_order INT,
  
  PRIMARY KEY (session_id, user_id),
  FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (character_id) REFERENCES characters(id),
  INDEX idx_session_id (session_id),
  INDEX idx_user_id (user_id)
);
```

#### 5. game_messages
```sql
CREATE TABLE game_messages (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  session_id VARCHAR(36) NOT NULL,
  sender_type ENUM('player', 'gm', 'system') NOT NULL,
  sender_id VARCHAR(36), -- user_id for players, NULL for gm/system
  character_id VARCHAR(36), -- NULL for gm/system messages
  content TEXT NOT NULL,
  message_type ENUM('chat', 'action', 'dice_roll', 'system', 'gm_narrative') DEFAULT 'chat',
  metadata JSON DEFAULT (JSON_OBJECT()), -- dice results, action details, etc.
  sequence_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
  created_at TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP(6),
  
  FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE SET NULL,
  INDEX idx_session_created (session_id, created_at),
  INDEX idx_sender (sender_id)
);
```

#### 6. dice_rolls
```sql
CREATE TABLE dice_rolls (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  session_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  character_id VARCHAR(36),
  dice_notation VARCHAR(50) NOT NULL, -- e.g., "2d20+5"
  results JSON NOT NULL, -- Array of individual die results
  total INT NOT NULL,
  reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (character_id) REFERENCES characters(id),
  INDEX idx_session_user (session_id, user_id),
  INDEX idx_created (created_at)
);
```

#### 7. ai_context
```sql
CREATE TABLE ai_context (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  session_id VARCHAR(36) NOT NULL,
  context_type ENUM('conversation', 'story', 'npc', 'rules') NOT NULL,
  content JSON NOT NULL, -- Conversation history, story elements, etc.
  token_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
  INDEX idx_session_type (session_id, context_type)
);
```

## API Endpoints

### Authentication
```
GET    /api/auth/google          # Initiate Google OAuth
GET    /api/auth/google/callback # OAuth callback
POST   /api/auth/logout          # Logout user
GET    /api/auth/me              # Get current user
```

### Users
```
GET    /api/users                # List users (admin)
GET    /api/users/:id            # Get user profile
PUT    /api/users/:id            # Update user profile
```

### Characters
```
GET    /api/characters           # List user's characters
POST   /api/characters           # Create new character
GET    /api/characters/:id       # Get character details
PUT    /api/characters/:id       # Update character
DELETE /api/characters/:id       # Delete character
POST   /api/characters/:id/level-up # Level up character
```

### Game Sessions
```
GET    /api/sessions             # List available sessions
POST   /api/sessions             # Create new session
GET    /api/sessions/:id         # Get session details
PUT    /api/sessions/:id         # Update session
DELETE /api/sessions/:id         # Delete session
POST   /api/sessions/:id/join    # Join session
POST   /api/sessions/:id/leave   # Leave session
POST   /api/sessions/:id/start   # Start session
POST   /api/sessions/:id/end     # End session
```

### Gameplay
```
GET    /api/sessions/:id/messages          # Get session messages
POST   /api/sessions/:id/messages          # Send message
POST   /api/sessions/:id/roll              # Roll dice
POST   /api/sessions/:id/turn/next         # Advance turn
GET    /api/sessions/:id/state             # Get game state
```

### AI Integration
```
POST   /api/ai/generate-response           # Get AI GM response
POST   /api/ai/generate-story              # Generate story element
POST   /api/ai/control-npc                 # Control NPC action
GET    /api/ai/context/:sessionId          # Get AI context
PUT    /api/ai/context/:sessionId          # Update AI context
```

## Component Architecture

### Core Components
1. **AppLayout** - Main application layout with navigation
2. **AuthGuard** - Authentication wrapper component
3. **CharacterCreator** - Character creation wizard
4. **CharacterSheet** - Character display and management
5. **GameSession** - Main game interface
6. **ChatInterface** - Real-time chat component
7. **DiceRoller** - Virtual dice rolling interface
8. **AIGMInterface** - AI Game Master controls

### Page Components
1. **LandingPage** - Homepage with project introduction
2. **DashboardPage** - User dashboard
3. **CharacterListPage** - Character management
4. **SessionBrowserPage** - Browse and join sessions
5. **SessionPage** - Individual game session
6. **SettingsPage** - User settings

## Authentication Flow

```
1. User clicks "Login with Google"
2. Redirect to Google OAuth consent screen
3. User grants permission
4. Redirect back to /api/auth/google/callback
5. Server validates token, creates/updates user
6. Generate JWT session token
7. Set cookie and redirect to dashboard
8. Subsequent requests include JWT for authentication
```

## AI Integration Patterns

### 1. Conversation Context Management
```typescript
interface ConversationContext {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
  }>;
  gameState: GameState;
  characterContext: CharacterContext[];
  rulesContext: RulesContext;
}

// Maintain last N messages for token efficiency
// Summarize older conversations when needed
```

### 2. Prompt Engineering Templates
```typescript
const GMPromptTemplates = {
  narrative: `As the Game Master for a D&D session, continue the story based on:
  Previous events: {previousEvents}
  Current situation: {currentSituation}
  Player actions: {playerActions}
  Generate a narrative response that advances the story.`,
  
  npcResponse: `As {npcName}, respond to the players:
  NPC personality: {npcPersonality}
  Current mood: {currentMood}
  Player question: {playerQuestion}
  Generate an in-character response.`,
  
  rulesAdjudication: `As a rules expert, determine the outcome:
  Action attempted: {action}
  Relevant rules: {rules}
  Character stats: {characterStats}
  Dice roll: {diceResult}
  Determine if successful and describe the outcome.`
};
```

### 3. Response Processing
```typescript
interface AIResponse {
  type: 'narrative' | 'npc_dialogue' | 'rules_decision' | 'combat_resolution';
  content: string;
  metadata: {
    npcName?: string;
    affectedCharacters?: string[];
    rulesReferences?: string[];
    nextSteps?: string[];
  };
  requiresPlayerAction: boolean;
}
```

## Real-time Communication

### WebSocket Events
```typescript
interface WebSocketEvents {
  // Connection
  'connection': (socket: Socket) => void;
  'disconnect': () => void;
  
  // Game Session
  'session:join': (sessionId: string) => void;
  'session:leave': (sessionId: string) => void;
  'session:state-update': (state: GameState) => void;
  
  // Chat
  'chat:message': (message: GameMessage) => void;
  'chat:typing': (userId: string) => void;
  
  // Dice
  'dice:roll': (roll: DiceRoll) => void;
  'dice:result': (result: DiceResult) => void;
  
  // Turns
  'turn:change': (turn: TurnInfo) => void;
  'turn:request': (userId: string) => void;
  
  // AI
  'ai:response': (response: AIResponse) => void;
  'ai:thinking': (sessionId: string) => void;
}
```

## Environment Variables

### Required Variables
```bash
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=dnd_game
DB_USER=root
DB_PASSWORD=password

# Authentication
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
JWT_SECRET=your_jwt_secret_key
SESSION_SECRET=your_session_secret

# AI Integration
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL=openai/gpt-4-turbo-preview
AI_MAX_TOKENS=4000

# Application
NODE_ENV=development
APP_URL=http://localhost:3000
API_URL=http://localhost:3000/api
PORT=3000

# Redis (for sessions)
REDIS_URL=redis://localhost:6379
```

## Performance Considerations

### 1. Database Optimization
- Index frequently queried columns
- Use connection pooling
- Implement query caching for static data
- Regular database maintenance

### 2. AI Cost Management
- Implement response caching
- Rate limiting per user/session
- Token usage monitoring
- Fallback responses for rate limits

### 3. Real-time Performance
- WebSocket connection pooling
- Message batching for high-frequency updates
- Client-side state management
- Efficient re-rendering strategies

## Security Considerations

### 1. Authentication & Authorization
- JWT token expiration (24 hours)
- Refresh token mechanism
- Role-based access control
- Session invalidation on logout

### 2. Data Protection
- HTTPS enforcement
- SQL injection prevention (parameterized queries)
- XSS protection (input sanitization)
- CSRF protection

### 3. API Security
- Rate limiting
- Request validation
- Error message sanitization
- API key rotation

## Testing Strategy

### 1. Unit Tests
- Component testing (Vue Test Utils)
- Utility function testing
- API endpoint testing

### 2. Integration Tests
- Database interaction tests
- Authentication flow tests
- AI integration tests

### 3. End-to-End Tests
- User journey tests (Playwright)
- Game session flow tests
- Performance testing

### 4. AI Testing
- Prompt effectiveness testing
- Response quality evaluation
- Cost optimization testing

## Deployment Architecture

### Development
```
Local Machine → Docker Compose (MySQL, Redis) → Nuxt Dev Server
```

### Production
```
Load Balancer → Multiple Nuxt Servers → MySQL Cluster → Redis Cluster
              ↘ CDN (Static Assets)
```

### Monitoring
- Application performance monitoring (APM)
- Error tracking (Sentry)
- Log aggregation
- AI cost monitoring

---
*Last Updated: 2026-03-21*  
*Document Version: 1.0*
