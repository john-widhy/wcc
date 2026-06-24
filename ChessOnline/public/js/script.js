// Socket connection
const socket = io();

// Global variables
let myNickname = '';
let mySocketId = '';
let currentRoomId = '';
let playing = false;
let myColor = 'w';
let board = null;
let game = new Chess();
let playersList = [];
let pendingChallenges = [];
let whiteTime = 180000;
let blackTime = 180000;
let pendingPromotion = null;
let opponentName = '';
let selectedSquare = null;

// DOM elements
const $nicknameModal = $('#nicknameModal');
const $nicknameInput = $('#nicknameInput');
const $lobbyDiv = $('#lobbyDiv');
const $gameDiv = $('#gameDiv');
const $myNickname = $('#myNickname');
const $playersList = $('#playersList');
const $challengesList = $('#challengesList');
const $simulList = $('#simulList');
const $status = $('#status');
const $stats = $('#stats');
const $pgn = $('#pgn');
const $gameState = $('#gameState');
const $promotionModal = $('#promotionModal');
const $topPlayerClock = $('#topPlayerClock');
const $bottomPlayerClock = $('#bottomPlayerClock');
const $topPlayerName = $('#topPlayerName');
const $bottomPlayerName = $('#bottomPlayerName');

// Audio elements
const moveAudio = new Audio('sounds/Move.mp3');
const captureAudio = new Audio('sounds/Capture.mp3');
const genAudio = new Audio('sounds/Generic.mp3');

// Colors
const whiteSquareGrey = '#a9a9a9';
const blackSquareGrey = '#696969';

// ============ Timer Functions ============

function formatTime(ms) {
    if (ms <= 0) return '0:00';
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function updateTimerDisplay() {
    if (myColor === 'w') {
        $bottomPlayerClock.text(formatTime(whiteTime));
        $topPlayerClock.text(formatTime(blackTime));
    } else {
        $bottomPlayerClock.text(formatTime(blackTime));
        $topPlayerClock.text(formatTime(whiteTime));
    }
    
    const isMyTurn = (game.turn() === 'w' && myColor === 'w') || (game.turn() === 'b' && myColor === 'b');
    
    if (isMyTurn && playing) {
        $bottomPlayerClock.addClass('active');
        $topPlayerClock.removeClass('active');
    } else if (playing) {
        $topPlayerClock.addClass('active');
        $bottomPlayerClock.removeClass('active');
    } else {
        $bottomPlayerClock.removeClass('active');
        $topPlayerClock.removeClass('active');
    }
    
    const myTime = myColor === 'w' ? whiteTime : blackTime;
    const opponentTime = myColor === 'w' ? blackTime : whiteTime;
    
    if (myTime < 30000 && myTime > 0) {
        $bottomPlayerClock.addClass('low-time');
    } else {
        $bottomPlayerClock.removeClass('low-time');
    }
    
    if (opponentTime < 30000 && opponentTime > 0) {
        $topPlayerClock.addClass('low-time');
    } else {
        $topPlayerClock.removeClass('low-time');
    }
}

socket.on('timerUpdate', function(timers) {
    whiteTime = timers.w;
    blackTime = timers.b;
    updateTimerDisplay();
});

// ============ Promotion Functions ============

function showPromotionDialog(source, target) {
    pendingPromotion = { source, target };
    $promotionModal.addClass('show');
}

function selectPromotion(piece) {
    $promotionModal.removeClass('show');
    
    if (pendingPromotion) {
        const { source, target } = pendingPromotion;
        const move = game.move({
            from: source,
            to: target,
            promotion: piece
        });
        
        if (move) {
            socket.emit('move', {
                move: move,
                roomId: currentRoomId
            });
            
            board.position(game.fen());
            updateStatus();
            
            if (game.in_checkmate() || game.in_check()) genAudio.play();
            else if (move.captured) captureAudio.play();
            else moveAudio.play();
        }
        
        pendingPromotion = null;
    }
}

// ============ Nickname & Lobby ============

socket.on('lobbyJoined', function(data) {
    mySocketId = data.socketId;
    console.log('Successfully joined lobby with ID:', mySocketId);
});

function joinLobby() {
    const nickname = $nicknameInput.val().trim();
    
    if (!nickname) {
        alert('Masukkan nickname Anda!');
        return;
    }

    if (nickname.length > 20) {
        alert('Nickname terlalu panjang (max 20 karakter)');
        return;
    }

    myNickname = nickname;
    localStorage.setItem('chessNickname', nickname);
    socket.emit('joinLobby', nickname);
    
    $nicknameModal.removeClass('show');
    $lobbyDiv.css('display', 'flex');
    $myNickname.text(nickname);
    
    console.log('Joined lobby as:', nickname);
}

function logout() {
    localStorage.removeItem('chessNickname');
    location.reload();
}

// ============ Simul Functions ============

function watchSimul() {
    if (myNickname) {
        localStorage.setItem('chessNickname', myNickname);
    }
    window.location.href = '/simul';
}

socket.on('simulSessions', function(sessions) {
    if (!sessions || sessions.length === 0) {
        $simulList.html('<p style="color: #888; text-align: center;">Belum ada simul aktif</p>');
        return;
    }
    
    let html = '';
    sessions.forEach(session => {
        html += `
            <div class="simul-item">
                <div>
                    <strong>${session.masterName}</strong>
                    <p style="color: #aaa; font-size: 0.9em;">Board: ${session.boardCount}/${session.maxBoards} | Penonton: ${session.spectatorCount}</p>
                </div>
                <div class="player-actions">
                    <button class="btn btn-simul" onclick="watchSimul()">Tonton</button>
                </div>
            </div>
        `;
    });
    $simulList.html(html);
});

// ============ Player List Management ============

socket.on('updatePlayerList', function (players) {
    playersList = players;
    renderPlayersList();
});

socket.on('challengeSent', function(data) {
    console.log('Challenge sent to:', data.toNickname);
});

socket.on('challengeError', function(data) {
    alert(data.message);
});

function renderPlayersList() {
    if (!playersList || playersList.length === 0) {
        $playersList.html('<p style="color: #888; text-align: center;">Menunggu pemain lain...</p>');
        return;
    }

    let html = '';
    playersList.forEach(player => {
        if (player.socketId !== mySocketId) {
            html += `
                <div class="player-item">
                    <div class="player-details">
                        <div class="player-name">${player.nickname}</div>
                        <div class="player-rating">⭐ Rating: ${player.rating}</div>
                    </div>
                    <div class="player-actions">
                        <button class="btn btn-challenge" onclick="sendChallenge('${player.socketId}', '${player.nickname}')">
                            Challenge
                        </button>
                    </div>
                </div>
            `;
        }
    });
    
    if (!html) {
        $playersList.html('<p style="color: #888; text-align: center;">Menunggu pemain lain...</p>');
    } else {
        $playersList.html(html);
    }
}

function sendChallenge(targetSocketId, targetNickname) {
    socket.emit('sendChallenge', targetSocketId);
    alert(`Challenge terkirim ke ${targetNickname}! Menunggu respon...`);
}

// ============ Challenge Handling ============

socket.on('challengeReceived', function (data) {
    const challenge = {
        from: data.from,
        fromNickname: data.fromNickname
    };
    
    const existingChallenge = pendingChallenges.find(c => c.from === data.from);
    if (!existingChallenge) {
        pendingChallenges.push(challenge);
        renderChallenges();
    }
});

socket.on('challengeRejected', function (data) {
    alert(`Challenge Anda ditolak oleh ${data.by}!`);
});

function renderChallenges() {
    if (pendingChallenges.length === 0) {
        $challengesList.html('<p style="color: #888; text-align: center;">Belum ada challenge masuk</p>');
        return;
    }

    let html = '';
    pendingChallenges.forEach((challenge) => {
        html += `
            <div class="challenge-item">
                <div>
                    <strong>${challenge.fromNickname}</strong>
                    <p style="color: #aaa; font-size: 0.9em;">Ingin bermain dengan Anda</p>
                </div>
                <div class="player-actions">
                    <button class="btn btn-accept" onclick="acceptChallenge('${challenge.from}')">Accept</button>
                    <button class="btn btn-reject" onclick="rejectChallenge('${challenge.from}')">Reject</button>
                </div>
            </div>
        `;
    });
    $challengesList.html(html);
}

function acceptChallenge(challengerSocketId) {
    socket.emit('acceptChallenge', challengerSocketId);
    pendingChallenges = [];
}

function rejectChallenge(challengerSocketId) {
    socket.emit('rejectChallenge', challengerSocketId);
    pendingChallenges = pendingChallenges.filter(c => c.from !== challengerSocketId);
    renderChallenges();
}

// ============ Game Start ============

socket.on('gameStart', function (msg) {
    currentRoomId = msg.roomId;
    myColor = msg.color;
    opponentName = msg.opponent;
    
    whiteTime = msg.initialTime;
    blackTime = msg.initialTime;
    
    if (myColor === 'w') {
        $bottomPlayerName.text(myNickname);
        $topPlayerName.text(opponentName);
    } else {
        $bottomPlayerName.text(myNickname);
        $topPlayerName.text(opponentName);
    }
    
    $lobbyDiv.hide();
    $gameDiv.css('display', 'flex');
    
    game = new Chess();
    
    initializeBoard();
    
    game.load(msg.fen);
    board.position(msg.fen);
    
    if (myColor === 'b') {
        board.flip();
    }
    
    playing = true;
    
    socket.emit('joinGameRoom', msg.roomId);
    
    $stats.html(`
        <strong>Anda:</strong> ${myNickname} (${myColor === 'w' ? 'Putih' : 'Hitam'})<br/>
        <strong>Lawan:</strong> ${opponentName} (${myColor === 'w' ? 'Hitam' : 'Putih'})<br/>
        <strong>Waktu:</strong> 3 menit + 2 detik increment
    `);
    
    updateTimerDisplay();
    updateStatus();
});

// ============ Board Initialization ============

function clearAllHighlights() {
    $('#myBoard .square-55d63').css('box-shadow', '').css('border', '');
    removeGreySquares();
}

function initializeBoard() {
    if (board) {
        board.destroy();
        board = null;
    }
    
    selectedSquare = null;
    
    const config = {
        draggable: true,
        position: 'start',
        onDragStart: function(source, piece, position, orientation) {
            selectedSquare = null;
            clearAllHighlights();
            return onDragStart(source, piece, position, orientation);
        },
        onDrop: function(source, target) {
            selectedSquare = null;
            clearAllHighlights();
            return onDrop(source, target);
        },
        onClick: function(square) {
            const isMyTurn = (game.turn() === 'w' && myColor === 'w') || (game.turn() === 'b' && myColor === 'b');
            if (!playing || !isMyTurn || game.game_over()) return;
            
            if (!selectedSquare) {
                const piece = game.get(square);
                if (piece && piece.color === myColor) {
                    selectedSquare = square;
                    const $sq = $('#myBoard .square-' + square);
                    $sq.css('box-shadow', 'inset 0 0 20px #FFD700');
                    $sq.css('border', '3px solid #FFD700');
                    const moves = game.moves({ square: square, verbose: true });
                    moves.forEach(function(m) { greySquare(m.to); });
                }
            } else {
                if (square === selectedSquare) {
                    selectedSquare = null;
                    clearAllHighlights();
                } else {
                    const result = onDrop(selectedSquare, square);
                    if (result === 'snapback') {
                        selectedSquare = null;
                        clearAllHighlights();
                        const piece = game.get(square);
                        if (piece && piece.color === myColor) {
                            selectedSquare = square;
                            const $sq = $('#myBoard .square-' + square);
                            $sq.css('box-shadow', 'inset 0 0 20px #FFD700');
                            $sq.css('border', '3px solid #FFD700');
                            const moves = game.moves({ square: square, verbose: true });
                            moves.forEach(function(m) { greySquare(m.to); });
                        }
                    } else {
                        selectedSquare = null;
                        clearAllHighlights();
                    }
                }
            }
        },
        onMouseoutSquare: onMouseoutSquare,
        onMouseoverSquare: onMouseoverSquare,
        onSnapEnd: onSnapEnd,
        pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png'
    };
    
    board = Chessboard('myBoard', config);
}

function removeGreySquares() {
    $('#myBoard .square-55d63').css('background', '');
}

function greySquare(square) {
    const $square = $('#myBoard .square-' + square);
    let background = whiteSquareGrey;
    if ($square.hasClass('black-3c85d')) {
        background = blackSquareGrey;
    }
    $square.css('background', background);
}

function onDragStart(source, piece, position, orientation) {
    if (game.game_over()) return false;
    const isMyTurn = (game.turn() === 'w' && myColor === 'w') || (game.turn() === 'b' && myColor === 'b');
    const isMyPiece = (game.turn() === 'w' && piece.search(/^w/) !== -1) || (game.turn() === 'b' && piece.search(/^b/) !== -1);
    return playing && isMyTurn && isMyPiece;
}

function onDrop(source, target) {
    removeGreySquares();
    
    const piece = game.get(source);
    if (piece && piece.type === 'p') {
        const targetRank = parseInt(target.charAt(1));
        const promotionRank = myColor === 'w' ? 8 : 1;
        if (targetRank === promotionRank) {
            showPromotionDialog(source, target);
            return;
        }
    }
    
    const move = game.move({ from: source, to: target, promotion: 'q' });
    if (move === null) return 'snapback';
    
    socket.emit('move', { move: move, roomId: currentRoomId });
    
    if (game.in_checkmate() || game.in_check()) genAudio.play();
    else if (move.captured) captureAudio.play();
    else moveAudio.play();
    
    updateStatus();
}

function onSnapEnd() {
    board.position(game.fen());
}

function onMouseoverSquare(square, piece) {
    const moves = game.moves({ square: square, verbose: true });
    if (moves.length === 0) return;
    greySquare(square);
    moves.forEach(move => { greySquare(move.to); });
}

function onMouseoutSquare(square, piece) {
    removeGreySquares();
}

// ============ Move Handling ============

socket.on('moveMade', function (msg) {
    if (msg.roomId !== currentRoomId) return;
    
    game.move(msg.move);
    board.position(game.fen());
    
    if (msg.timers) {
        whiteTime = msg.timers.w;
        blackTime = msg.timers.b;
        updateTimerDisplay();
    }
    
    updateStatus();
    
    if (game.in_checkmate() || game.in_check()) genAudio.play();
    else if (msg.move.captured) captureAudio.play();
    else moveAudio.play();
});

socket.on('invalidMove', function (msg) {
    alert('Langkah tidak valid: ' + msg.message);
});

// ============ Game Status ============

function updateStatus() {
    let status = '';
    const moveColor = game.turn() === 'w' ? 'Putih' : 'Hitam';
    
    if (game.in_checkmate()) {
        status = `Game Over - ${moveColor} kena skakmat`;
    } else if (game.in_draw()) {
        status = 'Game Over - Draw';
    } else {
        status = `Giliran ${moveColor}`;
        if (game.in_check()) {
            status += ` - ${moveColor} dalam skak!`;
        }
    }
    
    $status.html(status);
    updatePGN();
    updateTimerDisplay();
}

function updatePGN() {
    const moves = game.history();
    let pgn = '';
    for (let i = 0; i < moves.length; i++) {
        if (i % 2 === 0) {
            pgn += `<br/>${Math.floor(i / 2) + 1}. ${moves[i]}`;
        } else {
            pgn += ` ${moves[i]}`;
        }
    }
    $pgn.html(pgn);
    $pgn.scrollTop($pgn[0].scrollHeight);
}

socket.on('gameOver', function (msg) {
    playing = false;
    let message = '';
    if (msg.status === 'checkmate') {
        message = msg.winner === myNickname ? '🎉 Anda Menang!' : '😔 Anda Kalah!';
    } else if (msg.status === 'timeout') {
        message = msg.winner === myNickname ? '🎉 Anda Menang (waktu)!' : '😔 Anda Kalah (waktu)!';
    } else if (msg.status === 'resign') {
        message = msg.winner === myNickname ? '🎉 Anda Menang!' : '😔 Anda Kalah!';
    } else {
        message = '🤝 Draw!';
    }
    updateTimerDisplay();
    alert(message);
    setTimeout(() => location.reload(), 3000);
});

socket.on('opponentDisconnected', function () {
    playing = false;
    alert('Lawan terputus! Game berakhir.');
    setTimeout(() => location.reload(), 2000);
});

function resignGame() {
    if (confirm('Apakah Anda yakin ingin menyerah?')) {
        socket.emit('resign', currentRoomId);
        location.reload();
    }
}

// ============ Initialization (AUTO-LOGIN) ============

window.addEventListener('load', function () {
    const savedNickname = localStorage.getItem('chessNickname');
    
    if (savedNickname) {
        // ========== AUTO LOGIN ==========
        myNickname = savedNickname;
        socket.emit('joinLobby', savedNickname);
        
        // Sembunyikan modal, tampilkan lobby
        $nicknameModal.removeClass('show');
        $lobbyDiv.css('display', 'flex');
        $myNickname.text(savedNickname);
        
        console.log('🚀 Auto-login as:', savedNickname);
    } else {
        // ========== TAMPILKAN MODAL LOGIN ==========
        $nicknameModal.addClass('show');
        $nicknameInput.focus();
        $nicknameInput.on('keypress', function (e) {
            if (e.keyCode === 13) {
                joinLobby();
            }
        });
    }
});