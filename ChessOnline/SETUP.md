# ♞ ChessOnline - Setup Guide

## 🎯 Overview

ChessOnline adalah aplikasi bermain catur online real-time dengan:
- ✅ Nickname system (setiap pemain menggunakan nickname)
- ✅ Player lobby (lihat daftar pemain online)
- ✅ Challenge system (kirim challenge, terima/tolak)
- ✅ Pairing otomatis (match-making)
- ✅ Drag & drop chess board
- ✅ Real-time move synchronization (Socket.IO)
- ✅ Game history & PGN notation
- ✅ Professional dark UI theme

## 📋 Requirements

- **Node.js** v12+
- **npm** atau **yarn**

## 🚀 Installation & Running

### 1. Navigate ke folder ChessOnline
```bash
cd WCC/ChessOnline
```

### 2. Install Dependencies
```bash
npm install
```

Dependencies yang akan diinstall:
- `express` - Web framework
- `socket.io` - Real-time communication
- `chess.js` - Chess engine & validation
- `nodemon` - Development auto-reload

### 3. Start Server (Port 4500)
```bash
npm start
```

Output:
```
Chess app listening at http://localhost:4500
Socket.IO server ready
```

### 4. Open Browser
```
http://localhost:4500
```

## 🎮 How to Play

### Step 1: Masukkan Nickname
1. Akses http://localhost:4500
2. Input nickname Anda (max 20 karakter)
3. Klik "Masuk Lobby"

### Step 2: Lihat Player List
- Di panel kiri "Pemain Tersedia", lihat semua pemain online
- Setiap pemain menampilkan:
  - Nickname
  - Rating (default 1600)
  - Tombol "Challenge"

### Step 3: Kirim Challenge
1. Klik tombol "Challenge" di samping pemain yang ingin Anda lawan
2. System akan kirim challenge request
3. Tunggu sampai opponent accept/reject

### Step 4: Terima Challenge dari Opponent
- Di panel kanan "Challenge Diterima", lihat semua challenge masuk
- Untuk setiap challenge:
  - Klik "Accept" untuk mulai bermain
  - Klik "Reject" untuk menolak

### Step 5: Bermain
Setelah challenge diterima:
1. Board ditampilkan dengan perspektif warna Anda
2. Drag piece untuk make move
3. Grey squares menunjukkan legal moves
4. Opponent dapat melihat move secara real-time
5. Game berakhir saat:
   - Checkmate
   - Draw (insufficient pieces, threefold repetition, dll)
   - Opponent disconnects

### Step 6: Setelah Game Selesai
- Result ditampilkan (Win/Lose/Draw)
- Auto redirect ke lobby setelah 3 detik
- Bisa main lagi dengan pemain lain

## 🔧 Architecture

### Backend (index.js)
```
Socket Events:
├── joinLobby(nickname)          → Join game lobby
├── sendChallenge(targetId)      → Kirim challenge
├── acceptChallenge(challegerId) → Terima challenge
├── rejectChallenge(challengerId)→ Tolak challenge
├── move(moveData)               → Buat langkah
└── disconnect()                 → Keluar/disconnect

Data Structures:
├── players (Map)     → Nickname + Status
├── gameRooms (Map)   → Active games
└── challenges (Map)  → Pending challenges
```

### Frontend (script.js)
```
Sections:
├── Nickname & Lobby Management
├── Player List Rendering
├── Challenge Handling (Send/Accept/Reject)
├── Board Initialization & Drag&Drop
├── Move Validation & Sync
└── Game Status & PGN
```

## 🎨 UI Components

### Nickname Modal
- Prompt masukkan nickname
- Validation: max 20 karakter
- Enter key untuk submit

### Lobby View
- **Header**: Nama player, tombol Logout
- **Left Panel**: Daftar pemain tersedia dengan tombol Challenge
- **Right Panel**: Challenge yang diterima dengan Accept/Reject

### Game View
- **Header**: Status pertandingan, tombol Resign
- **Main Board**: Drag & drop chess board dengan grey square highlights
- **Right Panels**:
  - Status: Whose turn, check/checkmate status
  - PGN: Move history

## 🔌 Socket.IO Events

### Client → Server
```javascript
socket.emit('joinLobby', nickname)
socket.emit('sendChallenge', targetSocketId)
socket.emit('acceptChallenge', challengerSocketId)
socket.emit('rejectChallenge', challengerSocketId)
socket.emit('move', {move: moveObj, roomId: roomId})
```

### Server → Client
```javascript
socket.on('updatePlayerList', players)
socket.on('challengeReceived', {from, fromNickname})
socket.on('challengeRejected')
socket.on('gameStart', {roomId, color, opponent, fen})
socket.on('moveMade', {move, fen, playerColor, playerName})
socket.on('gameOver', {status, winner, loser})
socket.on('opponentDisconnected')
socket.on('invalidMove', {message})
```

## 🐛 Troubleshooting

### Port 4500 already in use
```bash
# Kill process using port 4500
lsof -ti:4500 | xargs kill -9

# Or change port in index.js
const port = process.env.PORT || 5000
```

### Socket.IO connection failed
- Ensure server is running on port 4500
- Check browser console for errors
- Try hard refresh (Ctrl+Shift+R)

### Moves not syncing
- Check if both players' connections are stable
- Try page reload

### Board not showing pieces
- Ensure chessboardjs CDN is loading
- Check browser console for CSS/JS errors

## 📊 Game Flow Diagram

```
[Nickname Modal]
       ↓
[Joined Lobby] → updatePlayerList from server
       ↓
[Choose Opponent] → sendChallenge
       ↓
[Wait for Response] ← challengeReceived from opponent
       ↓
[Accept/Reject Challenge]
       ↓
[Game Start] → gameStart event
       ↓
[Make Moves] → emit move → socket broadcast → moveMade
       ↓
[Game Over] → checkmate/draw/disconnect
       ↓
[Auto Redirect to Lobby] → rejoin gameplay cycle
```

## 🎯 Features Implemented

✅ Nickname system (each player identifies uniquely)
✅ Player lobby (see available players to play with)
✅ Challenge/pairing system (send & manage challenges)
✅ Drag & drop board (smooth piece movement)
✅ Real-time sync (Socket.IO moves)
✅ Legal move validation (chess.js engine)
✅ Visual highlights (grey squares for legal moves)
✅ Game status tracking (turn, check, checkmate, draw)
✅ PGN notation (move history)
✅ Dark professional UI (matching WCC theme)
✅ Responsive design
✅ Disconnection handling

## 🚀 Future Enhancements

- [ ] Player ratings & ELO system
- [ ] Game history & statistics
- [ ] Replay & analysis mode
- [ ] Time controls (bullet, blitz, rapid, classical)
- [ ] Friend list & private challenges
- [ ] Tournament system
- [ ] Chat during game
- [ ] Spectator mode
- [ ] Mobile app version

## 📝 Development Notes

### Tech Stack
- **Backend**: Express + Socket.IO + Chess.js
- **Frontend**: jQuery + ChessboardJS
- **Database**: None (in-memory for now)
- **Styling**: Inline CSS + responsive design

### Code Structure
```
ChessOnline/
├── index.js                     (Backend entry point)
├── package.json                 (Dependencies)
├── public/
│   ├── index.html              (Frontend entry)
│   ├── js/
│   │   └── script.js           (Game logic)
│   ├── css/
│   │   └── style.css           (Styling)
│   ├── img/
│   │   └── icon.png            (Logo)
│   └── sounds/
│       ├── Move.mp3
│       ├── Capture.mp3
│       └── Generic.mp3
└── SETUP.md                    (This file)
```

## 🎓 Learning Resources

- [Chess.js Documentation](https://github.com/jhlywa/chess.js)
- [ChessboardJS](https://chessboardjs.com/)
- [Socket.IO Guide](https://socket.io/docs/)
- [Express.js Tutorial](https://expressjs.com/)

---

**Author**: Widhy Chess Club  
**Version**: 2.0 (Pairing System Release)  
**Last Updated**: June 24, 2026
