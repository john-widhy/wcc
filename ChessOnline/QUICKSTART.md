# ⚡ ChessOnline v2.0 - Quick Start Guide

## 🚀 Start Playing in 3 Steps

### Step 1️⃣: Start the Server

Open PowerShell/Terminal and run:

```bash
cd c:\Users\ACER\ Aspire\ 3\Documents\WCC\ChessOnline
npm install
npm start
```

**Expected Output:**
```
Chess app listening at http://localhost:4500
Socket.IO server ready
```

### Step 2️⃣: Open Browser

Open **2 browser windows/tabs** (to simulate 2 players):

```
Window 1: http://localhost:4500
Window 2: http://localhost:4500
```

### Step 3️⃣: Play!

**Window 1 (Player 1):**
1. Enter nickname: `Player1`
2. Click "Masuk Lobby"
3. See player list (empty at first)
4. Wait for Player 2 to join...

**Window 2 (Player 2):**
1. Enter nickname: `Player2`
2. Click "Masuk Lobby"
3. See Player1 in "👥 Pemain Tersedia" panel
4. Click "Challenge" button

**Window 1 (Player 1):**
1. See challenge from Player2 in right panel
2. Click "Accept" to start game

**Both Players:**
- Papan catur muncul!
- Player1 bermain White (putih), Player2 bermain Black (hitam)
- Drag pieces untuk buat langkah
- Grey squares menunjukkan legal moves

---

## 🎮 Game Controls

| Action | How |
|--------|-----|
| **Move Piece** | Drag & drop ke square tujuan |
| **See Legal Moves** | Hover over piece → grey squares appear |
| **Take Back Move** | Tidak bisa! Semua moves final (validasi server) |
| **Resign** | Klik tombol "Resign" di game |
| **Undo** | Tidak ada fitur undo (real-time game) |

---

## 🎯 Game States

### ✋ Menunggu Opponent
```
Status: "White to move" (atau "Black to move")
Board: Grey squares show legal moves
Sound: Beep saat piece dimove
```

### 🔴 Check!
```
Status: "White is in check" (merah/highlight)
Board: Piece yang bisa di-move hilang, hanya defensive moves
```

### ✅ Checkmate!
```
Status: "Game Over - White is in checkmate"
Winner: Pemenang diumumkan
Auto: Redirect ke lobby dalam 3 detik
```

### 🤝 Draw
```
Alasan: Stalemate / Threefold repetition / Insufficient pieces
Result: "Game Over - Draw"
Auto: Redirect ke lobby dalam 3 detik
```

---

## 🎪 Multiplayer Scenarios

### Scenario 1: Single Player Testing
1. Open 2 browser windows
2. Player 1 enters nickname "Alice"
3. Player 2 enters nickname "Bob"
4. Both see each other in lobby
5. Alice challenges Bob
6. Bob accepts
7. Game starts!

### Scenario 2: Simultaneous Games
1. Player 1 & 2 start game
2. Player 3 & 4 open new windows
3. Player 3 challenges Player 4
4. Both pairs can play simultaneously!
5. Player lists update for remaining idle players

### Scenario 3: Rejection
1. Alice challenges Bob
2. Bob clicks "Reject"
3. Alice gets alert "Challenge Anda ditolak!"
4. Both stay in lobby
5. Alice can challenge someone else

### Scenario 4: Opponent Disconnects
1. Game in progress
2. Player 2 closes window / loses connection
3. Player 1 gets alert "Your opponent disconnected"
4. Auto-redirect to lobby
5. Game room cleaned up on server

---

## 🎨 UI Walkthrough

### Screen 1: Nickname Modal
```
┌────────────────────────────────┐
│                                │
│    [ChessOnline Logo]          │
│                                │
│    ChessOnline                 │
│    Masukkan nickname Anda      │
│    untuk bermain:              │
│                                │
│    [_____________________]     │
│    (Contoh: Grandmaster...)    │
│                                │
│    [    Masuk Lobby   ]        │
│                                │
└────────────────────────────────┘

💡 Tips:
   - Max 20 karakter
   - Bebas character apa saja
   - Press Enter atau klik button
```

### Screen 2: Lobby View
```
┌──────────────────────────────────────────────┐
│ ♞ ChessOnline Lobby  [Your Nickname] [Logout]│
├──────────────────────────────────────────────┤
│  👥 Pemain Tersedia   │  🔔 Challenge Terima │
│  ─────────────────────┼──────────────────────│
│  Player2              │  Player3 ingin      │
│  ⭐ Rating: 1600      │  bermain!           │
│  [   Challenge   ]    │  [Accept] [Reject]  │
│                       │                     │
│  Player3              │  (or: Belum ada     │
│  ⭐ Rating: 1600      │   challenge masuk)  │
│  [   Challenge   ]    │                     │
└──────────────────────────────────────────────┘

💡 Tips:
   - Left: All available players
   - Right: Incoming challenges
   - Auto-updates as players join/leave
```

### Screen 3: Game Board
```
┌──────────────────────────────────────────────┐
│ ♞ Pertandingan Berlangsung        [Resign]   │
├──────────────────────────────────────────────┤
│                │  Status        │  Pergerakan│
│                │  ────────────  │  ────────  │
│  ┌─────────┐  │  White to move │  1. e4 c5  │
│  │ ♖ ♔ ♕  │  │  No check      │  2. Nf3 d6 │
│  │         │  │                │            │
│  │  ♟ ♟ ♟  │  │  You: White    │  3. d4 ... │
│  └─────────┘  │  Opp: Player2  │            │
│                │                │            │
│  vs Player2    │  Rating: 1600  │            │
│  (Black)       │                │            │
└──────────────────────────────────────────────┘

💡 Tips:
   - Drag piece ke grey square
   - Semua legal moves highlight
   - PGN auto-update setiap move
   - Resign = kalah instant
```

---

## 🔊 Sounds

| Sound | When | Audio |
|-------|------|-------|
| Move | Piece dimove normally | Beep (Move.mp3) |
| Capture | Piece capture enemy | Whoosh (Capture.mp3) |
| Check/Mate | King in check/checkmate | Alert (Generic.mp3) |

💡 **Mute browser jika ganggu!**

---

## 🆘 Troubleshooting

### ❌ "Cannot connect to localhost:4500"
**Solution:**
```bash
# Make sure server is running
npm start

# Check port is free
# If already in use, kill process:
# Windows: taskkill /PID [pid] /F
# Mac/Linux: kill [pid]
```

### ❌ "Other player not showing in lobby"
**Solution:**
- Hard refresh browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Make sure both windows are on `localhost:4500`
- Check if first player already joined lobby

### ❌ "Moves not syncing"
**Solution:**
- Check browser console for errors (F12)
- Both players must be on same network or localhost
- Try page reload

### ❌ "Pieces not showing on board"
**Solution:**
- Hard refresh browser
- Check internet (CDN loading pieces)
- Try different browser

### ❌ "Can't move even though it's my turn"
**Solution:**
- Make sure it's actually your turn
- Board shows whose turn (status panel)
- Only your color pieces can move
- Some moves might be illegal (check detection)

---

## 📊 Features Quick Reference

✅ **Nickname System** - Each player has unique nickname
✅ **Lobby** - See all available players
✅ **Challenge** - Send challenge to play
✅ **Accept/Reject** - Manage incoming challenges
✅ **Drag & Drop** - Smooth piece movement
✅ **Legal Moves** - Grey squares highlight valid moves
✅ **Real-Time Sync** - Opponent sees your moves instantly
✅ **Game History** - PGN notation of all moves
✅ **Sounds** - Audio feedback for moves
✅ **Resign** - Quit game anytime
✅ **Auto Redirect** - Back to lobby after game ends

---

## 🎓 Learning

**New to Chess?**
- Learn piece movements: [Chess.com Basics](https://www.chess.com)
- Understand rules: [FIDE Handbook](https://handbook.fide.com/)
- Practice puzzles: [Lichess Puzzles](https://lichess.org/puzzle)

**Want to improve?**
- Analyze your games (PGN export planned)
- Study openings
- Solve tactical puzzles
- Play with different opponents

---

## 🎮 Advanced Tips

### Openings to Try
- **e4** (King's Pawn) - Most popular!
- **d4** (Queen's Pawn) - Solid foundation
- **c4** (English) - Positional advantage

### Tactics to Remember
- **Fork** - Attack 2 pieces at once
- **Pin** - Block escape with more valuable piece
- **Skewer** - Pin but reverse order
- **Sacrifice** - Give up piece for advantage

### Endgame Checklist
- King & Pawn beat King (if far away)
- 2 Rooks beat King
- Insufficient pieces = Draw
- 50 move rule = Draw

---

## 📝 Game Recording

Currently no auto-save, but:
1. **Screenshot PGN** - Take screenshot of move history
2. **Note moves** - Write down on paper
3. **Future: Auto-save** - Will add in v2.1

---

## 🚀 Next Steps

Once you're comfortable:
1. **Challenge friends** - Test with real opponents
2. **Play tournaments** - Future feature!
3. **Join community** - Share games
4. **Improve rating** - ELO system coming soon
5. **Analyze games** - Learn from mistakes

---

## 📞 Support

**Having issues?** Check:
1. SETUP.md - Detailed technical guide
2. README.md - Features & architecture
3. Browser console - Error messages (F12)
4. Server console - Connection logs

---

## 🎉 Have Fun!

ChessOnline is ready to play. Enjoy your games! ♞

**Good luck, and may the best chess player win!** 🏆

---

**Version**: 2.0 | **Last Updated**: June 24, 2026 | **Status**: Production Ready
