# ♞ ChessOnline - Multiplayer Chess Platform

**ChessOnline** is a modern online chess platform built with **Socket.IO** (real-time) and **Express.js** (Node.js backend).

## 🎮 Features

✅ **Nickname System** - Each player identifies uniquely with their own nickname
✅ **Player Lobby** - Browse available players online  
✅ **Challenge System** - Send challenges, accept/reject incoming challenges  
✅ **Pairing/Match-Making** - Automatic game room creation when challenge accepted  
✅ **Drag & Drop Board** - Smooth, intuitive piece movement  
✅ **Real-Time Sync** - All moves synchronized instantly via WebSocket  
✅ **Legal Move Validation** - Server-side validation using Chess.js  
✅ **Game Status Tracking** - Track turns, checks, checkmate, draws  
✅ **Move History (PGN)** - Full notation of all moves  
✅ **Professional Dark UI** - Modern, responsive design  
✅ **Disconnection Handling** - Graceful handling of player disconnections  

## 🚀 Quick Start

### Prerequisites
- Node.js v12+
- npm or yarn

### Installation

```bash
# Clone/navigate to directory
cd ChessOnline

# Install dependencies
npm install

# Start server (runs on port 4500)
npm start
```

Server will start on: `http://localhost:4500`

### How to Play

1. **Enter Nickname** - When you open http://localhost:4500, enter your nickname
2. **Browse Players** - See all available players in the lobby
3. **Challenge a Player** - Click "Challenge" button next to any player
4. **Accept/Reject Challenges** - Manage incoming challenges in the right panel
5. **Play** - Once matched, drag pieces to make moves
6. **Game Ends** - Win by checkmate, or draw by insufficient pieces/repetition

## 🏗️ Architecture

### Backend (Socket.IO Events)

```javascript
// Player Management
socket.emit('joinLobby', nickname)           // Join game lobby
socket.emit('sendChallenge', targetSocketId) // Challenge a player
socket.emit('acceptChallenge', challengerId) // Accept incoming challenge
socket.emit('rejectChallenge', challengerId) // Reject challenge

// Gameplay
socket.emit('move', {move, roomId})         // Make a move

// Server Broadcasts
socket.on('updatePlayerList', players)      // Get available players
socket.on('challengeReceived', data)        // Incoming challenge
socket.on('gameStart', gameData)            // Game started
socket.on('moveMade', moveData)             // Opponent moved
socket.on('gameOver', result)               // Game ended
socket.on('opponentDisconnected')           // Opponent left
```

### Frontend Stack
- **ChessboardJS** - Chess board UI & drag-drop
- **Chess.js** - Chess rules & validation
- **jQuery** - DOM manipulation
- **Socket.IO Client** - Real-time communication

## 📁 Project Structure

```
ChessOnline/
├── index.js                    # Backend server (Express + Socket.IO)
├── package.json               # Dependencies
├── public/
│   ├── index.html             # Main HTML
│   ├── js/script.js           # Frontend game logic
│   ├── css/style.css          # Original styling (now has inline CSS)
│   ├── img/                   # Assets (icon.png)
│   └── sounds/                # Audio effects (Move.mp3, etc)
├── README.md                  # This file
└── SETUP.md                   # Detailed setup guide
```

## 🎯 Game Flow

```
┌──────────────────────────┐
│ Nickname Modal (Entry)   │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Lobby (See all players)  │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Send/Receive Challenges  │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Challenge Accepted       │
│ → Game Room Created      │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Play Game (Drag & Drop)  │
│ Real-time Move Sync      │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Game Over (Checkmate/    │
│ Draw/Disconnect)         │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Auto Return to Lobby     │
└──────────────────────────┘
```

## 🎨 UI Screenshots

### Nickname Modal
```
┌─────────────────────────────┐
│  ChessOnline                │
│  Enter your nickname:       │
│  [________________]         │
│  [Join Lobby]               │
└─────────────────────────────┘
```

### Game Lobby
```
┌─────────────────────────────────────────────────────┐
│ ♞ ChessOnline Lobby      [Your Nickname] [Logout]   │
├──────────────────────────────────────────────────────┤
│ Players Available         │  Challenges Received    │
│ ─────────────────────────│─────────────────────────│
│ John (⭐1600)            │ Alice wants to play      │
│ [Challenge]              │ [Accept] [Reject]       │
│                          │                         │
│ Sarah (⭐1550)           │ Bob wants to play        │
│ [Challenge]              │ [Accept] [Reject]       │
└──────────────────────────────────────────────────────┘
```

### Game Board
```
┌──────────────────────────────────────────────────────┐
│ ♞ Pertandingan Berlangsung              [Resign]    │
├──────────────────────────────────────────────────────┤
│ Board              │ Status        │ Move History   │
│ (Drag & Drop)      │ White to move │ 1. e4 c5      │
│ [Chess Pieces]     │ - No check    │ 2. Nf3 d6     │
│                    │               │ 3. d4 cxd4    │
│ vs John (Black)    │ Your: White   │ 4. Nxd4       │
│                    │ Opponent: John│               │
└──────────────────────────────────────────────────────┘
```

## ⚙️ Configuration

### Change Port
Edit `index.js`:
```javascript
const port = process.env.PORT || 4500  // Change 4500 to desired port
```

Or set environment variable:
```bash
PORT=5000 npm start
```

## 🔧 Development

### Install Dev Dependencies
```bash
npm install --save-dev nodemon
```

### Run with Auto-Reload
```bash
npm run dev  # Requires nodemon
```

### Technologies Used
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Socket.IO** - Real-time WebSocket library
- **Chess.js** - Chess game logic
- **ChessboardJS** - Chess UI component
- **jQuery** - DOM library

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 4500 already in use | Change port in index.js or kill process: `lsof -ti:4500 \| xargs kill -9` |
| Socket connection failed | Ensure server is running and firewall allows port 4500 |
| Moves not syncing | Check browser console for errors, try page reload |
| Board pieces not showing | Hard refresh browser (Ctrl+Shift+R), check CDN links |

## 📚 Learn More

- [Chess.js Docs](https://github.com/jhlywa/chess.js)
- [ChessboardJS](https://chessboardjs.com/)
- [Socket.IO](https://socket.io/)
- [Express.js](https://expressjs.com/)

## 🎓 Credits

**Original Project**: [sggts04/ChessOnline](https://github.com/sggts04/ChessOnline)  
**Enhanced by**: Widhy Chess Club  
**Version**: 2.0 (Pairing System Release)  
**Updated**: June 24, 2026

## 📝 Version History

### v2.0 - Pairing System Release
- ✨ Added nickname system (players identify uniquely)
- ✨ Added player lobby (browse available opponents)
- ✨ Added challenge/pairing system (send & manage challenges)
- ✨ Redesigned UI with professional dark theme
- ✨ Real-time player list updates
- 🔧 Updated Socket.IO to v4.8.3
- 🔧 Refactored backend for better state management
- 🔧 Improved frontend with responsive design

### v1.0 - Original Release
- Basic room-based chess gameplay
- Room number entry system
- Drag & drop board (ChessboardJS)

## 📄 License

ISC License - See package.json for details

