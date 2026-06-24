const express = require('express')
const app = express()
var server = require('http').createServer(app);
var io = require('socket.io')(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
const { Chess } = require('chess.js')
const crypto = require('crypto');
const port = process.env.PORT || 4500

app.use(express.static(__dirname + '/public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Di bagian atas, setelah app.use(express.static...)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

const MASTER_CREDENTIALS = {
    username: 'WIDHYSIGMA',
    password: 'masterwidhy999'
};

const SIMUL_CONFIG = {
    masterTime: 60 * 60 * 1000,
    playerTime: 10 * 60 * 1000,
    increment: 2 * 1000
};

// ============ TOKEN STORE ============
const validTokens = new Map();
const API_SECRET = 'rahasia_bersama_antara_3000_dan_4500';

// ============ API: Generate Token (dipanggil dari web port 3000) ============
app.post('/api/generate-token', function(req, res) {
    const { nickname, secret } = req.body;
    
    if (secret !== API_SECRET) {
        return res.status(403).json({ error: 'Invalid secret' });
    }
    
    if (!nickname || nickname.trim() === '') {
        return res.status(400).json({ error: 'Nickname required' });
    }
    
    const token = crypto.randomBytes(32).toString('hex');
    
    validTokens.set(token, {
        nickname: nickname.trim(),
        expires: Date.now() + 30000,
        used: false
    });
    
    setTimeout(() => validTokens.delete(token), 30000);
    
    console.log(`🔑 Token: ${nickname} -> ${token.substring(0, 10)}...`);
    
    res.json({ 
        token: token,
        redirectUrl: `http://localhost:4500/auto-login?token=${token}`
    });
});

// ============ Auto-login page ============
app.get('/auto-login', function(req, res) {
    const token = req.query.token;
    
    if (!token) return res.redirect('/');
    
    const tokenData = validTokens.get(token);
    
    if (!tokenData || tokenData.used || Date.now() > tokenData.expires) {
        validTokens.delete(token);
        return res.send(`<html><body style="background:#0a0a0a;color:#fff;text-align:center;padding-top:100px;font-family:sans-serif;"><h1 style="color:#f44336;">❌ Token Tidak Valid</h1><p>Expired atau sudah digunakan.</p><a href="/" style="color:#FFD700;">Kembali</a></body></html>`);
    }
    
    tokenData.used = true;
    const nickname = tokenData.nickname;
    
    res.send(`<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>Login - Chess</title>
<style>body{background:#0a0a0a;color:#fff;text-align:center;padding-top:100px;font-family:sans-serif}.loader{border:5px solid #333;border-top:5px solid #FFD700;border-radius:50%;width:50px;height:50px;animation:spin 1s linear infinite;margin:20px auto}@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}</style>
</head><body><div class="loader"></div><h2>Login sebagai <span style="color:#FFD700;">${nickname}</span>...</h2>
<script>localStorage.setItem('chessNickname','${nickname}');setTimeout(function(){window.location.href='/'},800);</script></body></html>`);
});

// ============ ROUTES ============
app.get('/', function (req, res) {
    res.sendFile(__dirname + '/public/index.html');
});

app.get('/master', function (req, res) {
    res.sendFile(__dirname + '/public/master.html');
});

app.get('/simul', function (req, res) {
    res.sendFile(__dirname + '/public/simul.html');
});

// ============ GAME STATE ============
const players = new Map();
const gameRooms = new Map();
const challenges = new Map();
const simulSessions = new Map();

const INITIAL_TIME = 3 * 60 * 1000;
const INCREMENT = 2 * 1000;

let activeMasterSession = null;
let masterSocketId = null;
const pendingRequests = new Map();

// ============ SOCKET.IO ============
io.on('connection', function (socket) {
    console.log('📥 New connection:', socket.id);

    // ============ AUTO LOGIN (dari token) ============
    socket.on('autoLogin', function(data) {
        const nickname = data.nickname;
        if (!nickname || nickname.trim() === '') {
            socket.emit('loginError', { message: 'Nickname tidak valid' });
            return;
        }
        
        const playerData = {
            nickname: nickname.trim(),
            socketId: socket.id,
            status: 'idle',
            rating: 1600,
            inGame: false
        };
        
        players.set(socket.id, playerData);
        console.log(`🔐 Auto-login: ${nickname}`);
        
        broadcastPlayerList();
        
        if (activeMasterSession) {
            socket.emit('simulSessions', [{
                sessionId: activeMasterSession.sessionId,
                masterName: activeMasterSession.master.nickname,
                boardCount: activeMasterSession.boards.size,
                spectatorCount: activeMasterSession.spectators.size,
                started: activeMasterSession.started,
                maxBoards: activeMasterSession.maxBoards
            }]);
        }
        
        socket.emit('autoLoginSuccess', {
            nickname: nickname.trim(),
            socketId: socket.id
        });
    });

    // ============ MASTER AUTHENTICATION ============
    socket.on('masterLogin', function (credentials) {
        if (credentials.username === MASTER_CREDENTIALS.username && 
            credentials.password === MASTER_CREDENTIALS.password) {
            
            const playerData = {
                nickname: 'WIDHYSIGMA',
                socketId: socket.id,
                status: 'master',
                rating: 2500,
                inGame: false,
                isMaster: true
            };
            
            players.set(socket.id, playerData);
            masterSocketId = socket.id;
            
            if (!activeMasterSession) {
                const sessionId = `simul-${socket.id}-${Date.now()}`;
                activeMasterSession = {
                    sessionId: sessionId,
                    master: playerData,
                    boards: new Map(),
                    spectators: new Set(),
                    started: false,
                    maxBoards: 30
                };
                simulSessions.set(sessionId, activeMasterSession);
                socket.join(sessionId);
                console.log(`✅ Auto-created simul: ${sessionId}`);
            } else {
                activeMasterSession.master = playerData;
                masterSocketId = socket.id;
                socket.join(activeMasterSession.sessionId);
            }
            
            if (pendingRequests.size > 0) {
                pendingRequests.forEach((request) => socket.emit('simulJoinRequest', request));
            }
            
            socket.emit('masterAuthenticated', { 
                success: true,
                sessionId: activeMasterSession.sessionId,
                maxBoards: activeMasterSession.maxBoards
            });
            
            broadcastSimulSessions();
        } else {
            socket.emit('masterAuthenticated', { success: false, message: 'Invalid credentials' });
        }
    });

    // ============ END SIMUL ============
    socket.on('endSimul', function () {
        if (!activeMasterSession) return;
        const sessionId = activeMasterSession.sessionId;
        
        activeMasterSession.boards.forEach((board) => {
            if (board.timers.interval) clearInterval(board.timers.interval);
            if (board.opponent) {
                io.to(board.opponent.socketId).emit('simulEnded', { message: 'Simul ended' });
                const pd = players.get(board.opponent.socketId);
                if (pd) { pd.inGame = false; pd.status = 'idle'; }
            }
        });
        
        io.in(sessionId).emit('simulEnded', { message: 'Simul ended' });
        activeMasterSession.boards.clear();
        activeMasterSession.spectators.clear();
        activeMasterSession.started = false;
        pendingRequests.clear();
        simulSessions.delete(sessionId);
        activeMasterSession = null;
        masterSocketId = null;
        broadcastSimulSessions();
    });

    // ============ JOIN SIMUL SPECTATOR ============
    socket.on('joinSimulSpectator', function () {
        if (!activeMasterSession) {
            socket.emit('error', { message: 'Tidak ada simul aktif' });
            return;
        }
        
        const existingPlayer = players.get(socket.id);
        if (!existingPlayer || (existingPlayer.status !== 'waiting_simul' && existingPlayer.status !== 'playing_simul')) {
            players.set(socket.id, {
                nickname: 'Penonton_' + socket.id.substring(0, 5),
                socketId: socket.id,
                status: 'spectating',
                rating: 1500,
                inGame: false,
                isSpectator: true
            });
        }
        
        activeMasterSession.spectators.add(socket.id);
        socket.join(activeMasterSession.sessionId);
        
        const boardStates = [];
        activeMasterSession.boards.forEach((board, boardId) => {
            boardStates.push({
                boardId, fen: board.game.fen(),
                whitePlayer: activeMasterSession.master.nickname,
                blackPlayer: board.opponent.nickname,
                whiteTime: board.timers.w, blackTime: board.timers.b,
                turn: board.game.turn(), moveCount: board.moves.length, status: board.status
            });
        });
        
        socket.emit('simulState', {
            sessionId: activeMasterSession.sessionId,
            masterName: activeMasterSession.master.nickname,
            boards: boardStates, totalBoards: activeMasterSession.boards.size
        });
    });

    // ============ REQUEST SIMUL BOARD ============
    socket.on('requestSimulBoard', function (data) {
        if (!activeMasterSession) {
            socket.emit('error', { message: 'Tidak ada simul aktif' });
            return;
        }
        
        let alreadyInBoard = false;
        activeMasterSession.boards.forEach((board) => {
            if (board.opponent && board.opponent.socketId === socket.id && board.status === 'active') alreadyInBoard = true;
        });
        if (alreadyInBoard) { socket.emit('error', { message: 'Sudah bermain di board lain' }); return; }
        if (pendingRequests.has(socket.id)) { socket.emit('error', { message: 'Request sudah dikirim' }); return; }
        
        const nickname = data.nickname || 'Player_' + socket.id.substring(0, 5);
        players.set(socket.id, {
            nickname, socketId: socket.id, status: 'waiting_simul', rating: data.rating || 1500, inGame: false
        });
        
        const requestData = {
            sessionId: activeMasterSession.sessionId,
            playerSocketId: socket.id,
            playerNickname: nickname,
            playerRating: data.rating || 1500,
            timestamp: Date.now()
        };
        
        pendingRequests.set(socket.id, requestData);
        console.log(`📥 Request: ${nickname} | Pending: ${pendingRequests.size}`);
        
        if (masterSocketId) io.to(masterSocketId).emit('simulJoinRequest', requestData);
        socket.emit('waitingSimulApproval');
    });

    // ============ ACCEPT SIMUL PLAYER ============
    socket.on('acceptSimulPlayer', function (data) {
        if (!activeMasterSession) return;
        const player = players.get(data.playerSocketId);
        if (!player) { socket.emit('error', { message: 'Player not found' }); return; }
        if (activeMasterSession.boards.size >= activeMasterSession.maxBoards) { socket.emit('error', { message: 'Max boards' }); return; }
        
        pendingRequests.delete(data.playerSocketId);
        console.log(`✅ Accepted: ${player.nickname}`);
        
        const boardId = `board-${data.playerSocketId}-${Date.now()}`;
        const game = new Chess();
        
        const board = {
            game, opponent: player,
            timers: { w: SIMUL_CONFIG.masterTime, b: SIMUL_CONFIG.playerTime, lastMoveTime: Date.now(), active: true, interval: null },
            moves: [], status: 'active', boardId
        };
        
        activeMasterSession.boards.set(boardId, board);
        activeMasterSession.started = true;
        startBoardTimer(activeMasterSession.sessionId, boardId);
        
        player.inGame = true;
        player.status = 'playing_simul';
        
        io.to(data.playerSocketId).emit('simulBoardStart', {
            sessionId: activeMasterSession.sessionId, boardId, color: 'b',
            opponent: activeMasterSession.master.nickname, fen: game.fen(),
            timeControl: { white: SIMUL_CONFIG.masterTime, black: SIMUL_CONFIG.playerTime, increment: SIMUL_CONFIG.increment }
        });
        
        socket.emit('simulBoardAdded', {
            boardId, opponent: player.nickname, color: 'w', fen: game.fen(),
            timeControl: { white: SIMUL_CONFIG.masterTime, black: SIMUL_CONFIG.playerTime }
        });
        
        io.in(activeMasterSession.sessionId).emit('simulBoardUpdated', {
            boardId, fen: game.fen(), whitePlayer: activeMasterSession.master.nickname,
            blackPlayer: player.nickname, whiteTime: SIMUL_CONFIG.masterTime,
            blackTime: SIMUL_CONFIG.playerTime, turn: 'w', moveCount: 0, status: 'active'
        });
        
        broadcastSimulSessions();
    });

    // ============ REJECT SIMUL PLAYER ============
    socket.on('rejectSimulPlayer', function (data) {
        pendingRequests.delete(data.playerSocketId);
        io.to(data.playerSocketId).emit('simulRequestRejected', { message: 'Ditolak master' });
    });

    // ============ SIMUL MOVE ============
    socket.on('simulMove', function (data) {
        if (!activeMasterSession) return;
        const board = activeMasterSession.boards.get(data.boardId);
        if (!board || board.status !== 'active') return;
        
        const isMaster = players.get(socket.id)?.isMaster;
        const playerColor = isMaster ? 'w' : 'b';
        
        if (board.game.turn() !== playerColor) { socket.emit('invalidMove', { message: 'Bukan giliran' }); return; }
        
        const move = board.game.move(data.move, { sloppy: true });
        if (!move) { socket.emit('invalidMove', { message: 'Invalid' }); return; }
        
        if (board.timers.lastMoveTime) {
            const elapsed = Date.now() - board.timers.lastMoveTime;
            board.timers[playerColor] -= elapsed;
            board.timers[playerColor] += SIMUL_CONFIG.increment;
        }
        board.timers.lastMoveTime = Date.now();
        board.moves.push(move);
        
        const boardState = {
            boardId: data.boardId, fen: board.game.fen(), move, playerColor,
            whiteTime: board.timers.w, blackTime: board.timers.b,
            turn: board.game.turn(), moveCount: board.moves.length, status: 'active'
        };
        
        io.in(activeMasterSession.sessionId).emit('simulBoardUpdated', boardState);
        
        if (board.game.in_checkmate()) endSimulBoard(activeMasterSession.sessionId, data.boardId, 'checkmate', playerColor);
        else if (board.game.in_draw()) endSimulBoard(activeMasterSession.sessionId, data.boardId, 'draw');
    });

    // ============ RESIGN SIMUL ============
    socket.on('resignSimulBoard', function (data) {
        if (!activeMasterSession) return;
        endSimulBoard(activeMasterSession.sessionId, data.boardId, 'resign', 'w');
    });

    // ============ REGULAR LOBBY ============
    socket.on('joinLobby', function (nickname) {
        if (nickname && nickname.trim()) {
            players.set(socket.id, {
                nickname: nickname.trim(), socketId: socket.id,
                status: 'idle', rating: 1600, inGame: false
            });
            console.log('👤 Lobby:', nickname);
            broadcastPlayerList();
            if (activeMasterSession) {
                socket.emit('simulSessions', [{
                    sessionId: activeMasterSession.sessionId,
                    masterName: activeMasterSession.master.nickname,
                    boardCount: activeMasterSession.boards.size,
                    spectatorCount: activeMasterSession.spectators.size,
                    started: activeMasterSession.started,
                    maxBoards: activeMasterSession.maxBoards
                }]);
            }
            socket.emit('lobbyJoined', { nickname: nickname.trim(), socketId: socket.id });
        }
    });

    // ============ CHALLENGE ============
    socket.on('sendChallenge', function (targetSocketId) {
        const challenger = players.get(socket.id);
        const target = players.get(targetSocketId);
        if (challenger && target && !challenger.inGame && !target.inGame) {
            if (challenges.has(targetSocketId)) { socket.emit('challengeError', { message: 'Player sudah ada challenge' }); return; }
            challenges.set(targetSocketId, { from: socket.id, fromNickname: challenger.nickname, timestamp: Date.now() });
            io.to(targetSocketId).emit('challengeReceived', { from: socket.id, fromNickname: challenger.nickname });
            socket.emit('challengeSent', { to: targetSocketId, toNickname: target.nickname });
        } else {
            socket.emit('challengeError', { message: 'Player tidak tersedia' });
        }
    });

    socket.on('acceptChallenge', function (challengerSocketId) {
        const acceptor = players.get(socket.id);
        const challenger = players.get(challengerSocketId);
        if (acceptor && challenger && !acceptor.inGame && !challenger.inGame) {
            const roomId = `${challengerSocketId}-${socket.id}-${Date.now()}`;
            const game = new Chess();
            gameRooms.set(roomId, {
                players: [
                    { socketId: challengerSocketId, nickname: challenger.nickname, color: 'w' },
                    { socketId: socket.id, nickname: acceptor.nickname, color: 'b' }
                ],
                game, status: 'active', moves: [],
                timers: { w: INITIAL_TIME, b: INITIAL_TIME, lastMoveTime: null, active: false, interval: null }
            });
            challenger.inGame = true; acceptor.inGame = true;
            challenger.status = 'playing'; acceptor.status = 'playing';
            challenges.delete(socket.id);
            io.to(challengerSocketId).emit('gameStart', { roomId, color: 'w', opponent: acceptor.nickname, fen: game.fen(), initialTime: INITIAL_TIME, increment: INCREMENT });
            io.to(socket.id).emit('gameStart', { roomId, color: 'b', opponent: challenger.nickname, fen: game.fen(), initialTime: INITIAL_TIME, increment: INCREMENT });
            broadcastPlayerList();
        }
    });

    socket.on('joinGameRoom', function (roomId) {
        socket.join(roomId);
        const gr = gameRooms.get(roomId);
        if (gr && !gr.timers.active) startTimers(roomId);
    });

    socket.on('rejectChallenge', function (challengerSocketId) {
        challenges.delete(socket.id);
        io.to(challengerSocketId).emit('challengeRejected', { by: players.get(socket.id)?.nickname || 'Unknown' });
    });

    socket.on('move', function (msg) {
        const gr = gameRooms.get(msg.roomId);
        if (!gr) return;
        const playerColor = gr.players[0].socketId === socket.id ? 'w' : 'b';
        if (gr.game.turn() !== playerColor) { io.to(socket.id).emit('invalidMove', { message: 'Not your turn' }); return; }
        const move = gr.game.move(msg.move, { sloppy: true });
        if (!move) { io.to(socket.id).emit('invalidMove', { message: 'Illegal' }); return; }
        if (gr.timers.lastMoveTime) {
            const elapsed = Date.now() - gr.timers.lastMoveTime;
            gr.timers[playerColor] -= elapsed;
            gr.timers[playerColor] += INCREMENT;
        }
        gr.timers.lastMoveTime = Date.now();
        gr.moves.push(move);
        io.in(msg.roomId).emit('moveMade', {
            roomId: msg.roomId, move, fen: gr.game.fen(), playerColor,
            playerName: players.get(socket.id)?.nickname || 'Unknown',
            timers: { w: gr.timers.w, b: gr.timers.b }
        });
        if (gr.game.in_checkmate()) {
            const w = playerColor === 'w' ? gr.players[0] : gr.players[1];
            const l = playerColor === 'w' ? gr.players[1] : gr.players[0];
            io.in(msg.roomId).emit('gameOver', { status: 'checkmate', winner: w.nickname, loser: l.nickname });
            endGame(msg.roomId);
        } else if (gr.game.in_draw()) {
            io.in(msg.roomId).emit('gameOver', { status: 'draw', reason: 'draw' });
            endGame(msg.roomId);
        } else { checkTimeout(msg.roomId); }
    });

    socket.on('resign', function (roomId) {
        const gr = gameRooms.get(roomId);
        if (!gr) return;
        const rp = gr.players.find(p => p.socketId === socket.id);
        const w = gr.players.find(p => p.socketId !== socket.id);
        if (rp && w) io.in(roomId).emit('gameOver', { status: 'resign', winner: w.nickname, loser: rp.nickname });
        endGame(roomId);
    });

    // ============ DISCONNECT ============
    socket.on('disconnect', function () {
        console.log('🔌 Disconnect:', socket.id);
        if (activeMasterSession) {
            if (socket.id === masterSocketId) {
                endSimulSession(activeMasterSession.sessionId);
            } else {
                activeMasterSession.boards.forEach((board, boardId) => {
                    if (board.opponent && board.opponent.socketId === socket.id && board.status === 'active')
                        endSimulBoard(activeMasterSession.sessionId, boardId, 'abandoned');
                });
                activeMasterSession.spectators.delete(socket.id);
            }
        }
        pendingRequests.delete(socket.id);
        for (let [roomId, gr] of gameRooms) {
            if (gr.players.some(p => p.socketId === socket.id)) {
                const opp = gr.players.find(p => p.socketId !== socket.id);
                if (opp) io.to(opp.socketId).emit('opponentDisconnected');
                endGame(roomId);
            }
        }
        challenges.delete(socket.id);
        players.delete(socket.id);
        broadcastPlayerList();
    });
});

// ============ HELPER FUNCTIONS ============
function broadcastPlayerList() {
    players.forEach((player, socketId) => {
        if (!player.isMaster && !player.isSpectator) {
            const otherPlayers = Array.from(players.values()).filter(p => 
                !p.inGame && p.socketId !== socketId && !p.isMaster && !p.isSpectator
            );
            io.to(socketId).emit('updatePlayerList', otherPlayers);
        }
    });
}

function broadcastSimulSessions() {
    if (activeMasterSession) {
        const sessionInfo = [{
            sessionId: activeMasterSession.sessionId,
            masterName: activeMasterSession.master.nickname,
            boardCount: activeMasterSession.boards.size,
            spectatorCount: activeMasterSession.spectators.size,
            started: activeMasterSession.started,
            maxBoards: activeMasterSession.maxBoards
        }];
        players.forEach((player, socketId) => {
            if (!player.isMaster) io.to(socketId).emit('simulSessions', sessionInfo);
        });
    } else { io.emit('simulSessions', []); }
}

function startTimers(roomId) {
    const gr = gameRooms.get(roomId);
    if (!gr || gr.timers.active) return;
    gr.timers.active = true; gr.timers.lastMoveTime = Date.now();
    io.in(roomId).emit('timerUpdate', { w: gr.timers.w, b: gr.timers.b });
    if (gr.timers.interval) clearInterval(gr.timers.interval);
    gr.timers.interval = setInterval(() => {
        if (!gr.timers.active || !gr.timers.lastMoveTime) return;
        const elapsed = Date.now() - gr.timers.lastMoveTime;
        const currentTurn = gr.game.turn();
        gr.timers[currentTurn] -= elapsed;
        gr.timers.lastMoveTime = Date.now();
        io.in(roomId).emit('timerUpdate', { w: Math.max(0, gr.timers.w), b: Math.max(0, gr.timers.b) });
        checkTimeout(roomId);
    }, 100);
}

function checkTimeout(roomId) {
    const gr = gameRooms.get(roomId);
    if (!gr || !gr.timers.active) return;
    if (gr.timers.w <= 0) {
        io.in(roomId).emit('gameOver', { status: 'timeout', winner: gr.players[1].nickname, loser: gr.players[0].nickname, reason: 'time' });
        endGame(roomId);
    } else if (gr.timers.b <= 0) {
        io.in(roomId).emit('gameOver', { status: 'timeout', winner: gr.players[0].nickname, loser: gr.players[1].nickname, reason: 'time' });
        endGame(roomId);
    }
}

function endGame(roomId) {
    const gr = gameRooms.get(roomId);
    if (!gr) return;
    if (gr.timers.interval) { clearInterval(gr.timers.interval); gr.timers.interval = null; }
    gr.timers.active = false;
    gr.players.forEach(p => {
        const pd = players.get(p.socketId);
        if (pd) { pd.inGame = false; pd.status = 'idle'; }
    });
    gameRooms.delete(roomId);
    broadcastPlayerList();
}

function startBoardTimer(sessionId, boardId) {
    const session = simulSessions.get(sessionId);
    if (!session) return;
    const board = session.boards.get(boardId);
    if (!board) return;
    if (board.timers.interval) clearInterval(board.timers.interval);
    board.timers.interval = setInterval(() => {
        if (!board.timers.active || board.status !== 'active') { clearInterval(board.timers.interval); return; }
        const elapsed = Date.now() - board.timers.lastMoveTime;
        const currentTurn = board.game.turn();
        board.timers[currentTurn] -= elapsed;
        board.timers.lastMoveTime = Date.now();
        io.in(sessionId).emit('simulTimerUpdate', {
            boardId, whiteTime: Math.max(0, board.timers.w), blackTime: Math.max(0, board.timers.b), turn: currentTurn
        });
        if (board.timers.w <= 0) { clearInterval(board.timers.interval); endSimulBoard(sessionId, boardId, 'timeout', 'w'); }
        else if (board.timers.b <= 0) { clearInterval(board.timers.interval); endSimulBoard(sessionId, boardId, 'timeout', 'b'); }
    }, 100);
}

function endSimulBoard(sessionId, boardId, reason, winnerColor) {
    const session = simulSessions.get(sessionId);
    if (!session) return;
    const board = session.boards.get(boardId);
    if (!board) return;
    board.status = 'ended'; board.timers.active = false;
    if (board.timers.interval) { clearInterval(board.timers.interval); board.timers.interval = null; }
    let result;
    if (reason === 'checkmate') {
        result = { status: 'checkmate', winner: winnerColor === 'w' ? session.master.nickname : board.opponent.nickname, loser: winnerColor === 'w' ? board.opponent.nickname : session.master.nickname };
    } else if (reason === 'timeout') {
        result = { status: 'timeout', winner: winnerColor === 'w' ? board.opponent.nickname : session.master.nickname, loser: winnerColor === 'w' ? session.master.nickname : board.opponent.nickname };
    } else if (reason === 'resign') {
        result = { status: 'resign', winner: session.master.nickname, loser: board.opponent.nickname };
    } else { result = { status: 'abandoned' }; }
    io.in(sessionId).emit('simulBoardEnded', { boardId, result });
    if (board.opponent) {
        io.to(board.opponent.socketId).emit('simulBoardEnded', { boardId, result });
        const pd = players.get(board.opponent.socketId);
        if (pd) { pd.inGame = false; pd.status = 'idle'; }
    }
    broadcastSimulSessions();
}

function endSimulSession(sessionId) {
    const session = simulSessions.get(sessionId);
    if (!session) return;
    io.in(sessionId).emit('simulEnded', { message: 'Simul ended' });
    session.boards.forEach(board => {
        if (board.timers.interval) clearInterval(board.timers.interval);
        if (board.opponent) {
            io.to(board.opponent.socketId).emit('simulEnded', { message: 'Simul ended' });
            const pd = players.get(board.opponent.socketId);
            if (pd) { pd.inGame = false; pd.status = 'idle'; }
        }
    });
    if (session.master) {
        const md = players.get(session.master.socketId);
        if (md) { md.inGame = false; md.status = 'idle'; }
    }
    pendingRequests.clear();
    simulSessions.delete(sessionId);
    if (activeMasterSession && activeMasterSession.sessionId === sessionId) {
        activeMasterSession = null; masterSocketId = null;
    }
    broadcastSimulSessions(); broadcastPlayerList();
}

server.listen(port, function () {
    console.log(`✅ Chess: http://localhost:${port}`);
    console.log(`🔑 Token API: POST http://localhost:${port}/api/generate-token`);
    console.log(`🔐 Auto-login: http://localhost:${port}/auto-login?token=XXX`);
});