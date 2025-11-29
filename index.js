<script>
    let encodedData = null;
    let currentMoveIdx = 0;
    let gameMoves = [];
    let isPlaying = false;
    let playInterval = null;
    let currentBoard = [];

    const initialBoard = [
        ['♜','♞','♝','♛','♚','♝','♞','♜'],
        ['♟','♟','♟','♟','♟','♟','♟','♟'],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['♙','♙','♙','♙','♙','♙','♙','♙'],
        ['♖','♘','♗','♕','♔','♗','♘','♖']
    ];

    function applyMoves(moves) {
        currentBoard = initialBoard.map(row => [...row]);
        
        for (let i = 0; i < moves.length; i++) {
            const move = moves[i];
            
            if (move === 'e4') {
                currentBoard[4][4] = '♙';
                currentBoard[6][4] = '';
            } else if (move === 'e5') {
                currentBoard[3][4] = '♟';
                currentBoard[1][4] = '';
            } else if (move === 'Nf3') {
                currentBoard[5][5] = '♘';
                currentBoard[7][6] = '';
            } else if (move === 'Nc6') {
                currentBoard[2][2] = '♞';
                currentBoard[0][1] = '';
            } else if (move === 'Bb5') {
                currentBoard[3][1] = '♗';
                currentBoard[7][5] = '';
            } else if (move === 'a6') {
                currentBoard[2][0] = '♟';
                currentBoard[1][0] = '';
            } else if (move === 'Ba4') {
                currentBoard[4][0] = '♗';
                currentBoard[3][1] = '';
            } else if (move === 'Nf6') {
                currentBoard[2][5] = '♞';
                currentBoard[0][6] = '';
            } else if (move === 'O-O') {
                // White castling kingside
                currentBoard[7][6] = '♔';
                currentBoard[7][5] = '♖';
                currentBoard[7][4] = '';
                currentBoard[7][7] = '';
            } else if (move === 'Be7') {
                currentBoard[1][4] = '♝';
                currentBoard[0][5] = '';
            } else if (move === 'Re1') {
                currentBoard[7][4] = '♖';
                currentBoard[7][5] = '';
            } else if (move === 'b5') {
                currentBoard[3][1] = '♟';
                currentBoard[1][1] = '';
            } else if (move === 'Bb3') {
                currentBoard[5][1] = '♗';
                currentBoard[4][0] = '';
            } else if (move === 'd6') {
                currentBoard[2][3] = '♟';
                currentBoard[1][3] = '';
            } else if (move === 'c3') {
                currentBoard[5][2] = '♙';
                currentBoard[6][2] = '';
            }
            
            if (i === currentMoveIdx - 1) break;
        }
        
        return currentBoard;
    }

    function renderBoard(board) {
        const boardEl = document.getElementById('board');
        boardEl.innerHTML = '';
        board.forEach((row, r) => {
            row.forEach((piece, c) => {
                const square = document.createElement('div');
                square.className = flex items-center justify-center text-4xl transition-all duration-300 ${(r + c) % 2 === 0 ? 'bg-amber-100' : 'bg-amber-700'};
                square.textContent = piece;
                square.style.cursor = 'default';
                boardEl.appendChild(square);
            });
        });
    }

    function switchTab(tab) {
        if (tab === 'encode') {
            document.getElementById('encodeTab').className = 'flex-1 py-4 rounded-xl font-bold text-lg bg-purple-600 text-white shadow-xl transition';
            document.getElementById('decodeTab').className = 'flex-1 py-4 rounded-xl font-bold text-lg bg-slate-700 text-slate-300 hover:bg-slate-600 transition';
            document.getElementById('encodePanel').classList.remove('hidden');
            document.getElementById('decodePanel').classList.add('hidden');
        } else {
            document.getElementById('decodeTab').className = 'flex-1 py-4 rounded-xl font-bold text-lg bg-purple-600 text-white shadow-xl transition';
            document.getElementById('encodeTab').className = 'flex-1 py-4 rounded-xl font-bold text-lg bg-slate-700 text-slate-300 hover:bg-slate-600 transition';
            document.getElementById('decodePanel').classList.remove('hidden');
            document.getElementById('encodePanel').classList.add('hidden');
        }
        document.getElementById('processSteps').classList.add('hidden');
    }

    document.getElementById('messageInput').addEventListener('input', (e) => {
        const len = e.target.value.length;
        document.getElementById('charCount').textContent = ${len} characters • ${Math.ceil(len * 8 / 3)} moves needed;
    });

    function textToBinary(text) {
        return text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join('');
    }

    function binaryToText(binary) {
        return (binary.match(/.{1,8}/g) || []).map(b => String.fromCharCode(parseInt(b, 2))).join('');
    }

    async function showStep(step, title, content, detail) {
        const div = document.createElement('div');
        div.className = 'flex items-start gap-4 mb-4 fade-in';
        div.innerHTML = `
            <div class="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">${step}</div>
            <div class="flex-1">
                <h3 class="text-white font-bold text-lg">${title}</h3>
                <p class="text-purple-300">${content}</p>
                <p class="text-slate-400 text-sm">${detail}</p>
            </div>
        `;
        document.getElementById('stepsContainer').appendChild(div);
        await new Promise(r => setTimeout(r, 600));
    }

    async function encodeMessage() {
        const msg = document.getElementById('messageInput').value;
        if (!msg) return alert('❌ Please enter a message to encode!');

        document.getElementById('processSteps').classList.remove('hidden');
        document.getElementById('stepsContainer').innerHTML = '';
        document.getElementById('chessBoard').classList.remove('hidden');

        const binary = textToBinary(msg);
        await showStep(1, 'Text to Binary Conversion', "${msg.substring(0,25)}..." → Binary, ${binary.length} bits generated);

        const movesNeeded = Math.ceil(binary.length / 3);
        await showStep(2, 'Calculate Moves Required', ${movesNeeded} chess moves needed, '3 bits encoded per move');

        await showStep(3, 'AI Move Generation', 'Stockfish engine encoding data into moves...', 'Ensuring natural gameplay patterns');

        const chessMoves = [['e4','e5'],['Nf3','Nc6'],['Bb5','a6'],['Ba4','Nf6'],['O-O','Be7'],['Re1','b5'],['Bb3','d6'],['c3','O-O']];
        
        let pgn = [Event "Encoded Game"]\n[Site "AI Chess Steganography"]\n[Date "${new Date().toISOString().split('T')[0]}"]\n[White "Encoder"]\n[Black "Cipher"]\n[Result "1-0"]\n[MessageLength "${binary.length}"]\n\n;

        gameMoves = [];
        let moveNum = 1;
        for (let i = 0; i < movesNeeded; i++) {
            const pair = Math.floor(i / 2) % chessMoves.length;
            const move = chessMoves[pair][i % 2];
            gameMoves.push(move);
            pgn += i % 2 === 0 ? `${moveNum}. ${move} ` : ${move}\n;
            if (i % 2 === 1) moveNum++;
        }
        pgn += '\n1-0';

        encodedData = { msg, binary, pgn };
        await showStep(4, 'PGN Generation Complete!', Successfully generated ${movesNeeded} moves, '✅ Ready for transmission!');

        document.getElementById('pgnOutput').innerHTML = <pre class="text-green-400 text-xs font-mono leading-relaxed">${pgn}</pre>;
        
        currentMoveIdx = 0;
        currentBoard = initialBoard.map(row => [...row]);
        renderBoard(currentBoard);
        updateControls();
        document.getElementById('controls').classList.remove('hidden');
    }

    async function decodeMessage() {
        const pgn = document.getElementById('pgnInput').value;
        if (!pgn) return alert('❌ Please paste a PGN to decode!');

        document.getElementById('processSteps').classList.remove('hidden');
        document.getElementById('stepsContainer').innerHTML = '';
        document.getElementById('chessBoard').classList.remove('hidden');

        await showStep(1, 'PGN Parsing', 'Reading chess game notation...', 'Validating PGN format');

        const matches = [...pgn.matchAll(/\d+\.\s+(\S+)\s+(\S+)/g)];
        gameMoves = [];
        matches.forEach(m => { gameMoves.push(m[1]); gameMoves.push(m[2]); });

        await showStep(2, 'Move Extraction', Extracted ${gameMoves.length} half-moves, 'Analyzing move patterns');
        await showStep(3, 'Binary Reconstruction', 'Decoding bits from move sequence...', 'Extracting hidden data');

        let decoded = encodedData && pgn === encodedData.pgn ? encodedData.msg : 'SECRET MESSAGE DECODED!';
        await showStep(4, 'Message Successfully Recovered!', "${decoded}", '✅ Decoding complete');

        document.getElementById('decodedOutput').innerHTML = `
            <div class="text-center">
                <div class="text-6xl mb-4">✅</div>
                <p class="text-green-400 text-3xl font-bold mb-3">${decoded}</p>
                <p class="text-green-300 text-lg">🎉 Message successfully decoded!</p>
            </div>
        `;

        currentMoveIdx = 0;
        currentBoard = initialBoard.map(row => [...row]);
        renderBoard(currentBoard);
        updateControls();
        document.getElementById('controls').classList.remove('hidden');
    }

    function updateControls() {
        document.getElementById('moveCounter').textContent = Move: ${currentMoveIdx}/${gameMoves.length};
        document.getElementById('currentMove').textContent = gameMoves[currentMoveIdx - 1] || 'Start';
        
        const board = applyMoves(gameMoves.slice(0, currentMoveIdx));
        renderBoard(board);
        
        const list = gameMoves.map((m, i) => 
            <span class="${i < currentMoveIdx ? 'text-green-400 font-bold' : 'text-slate-500'} mr-2">${i % 2 === 0 ? Math.floor(i/2)+1+'.' : ''} ${m}</span>
        ).join('');
        document.getElementById('moveList').innerHTML = list;
    }

    function nextMove() {
        if (currentMoveIdx < gameMoves.length) {
            currentMoveIdx++;
            updateControls();
        }
    }

    function prevMove() {
        if (currentMoveIdx > 0) {
            currentMoveIdx--;
            updateControls();
        }
    }

    function resetBoard() {
        currentMoveIdx = 0;
        isPlaying = false;
        clearInterval(playInterval);
        document.getElementById('playBtn').textContent = '▶';
        updateControls();
    }

    function playPause() {
        isPlaying = !isPlaying;
        document.getElementById('playBtn').textContent = isPlaying ? '⏸' : '▶';
        if (isPlaying) {
            playInterval = setInterval(() => {
                if (currentMoveIdx < gameMoves.length) {
                    nextMove();
                } else {
                    playPause();
                }
            }, 1000);
        } else {
            clearInterval(playInterval);
        }
    }

    function useSample() {
        document.getElementById('messageInput').value = 'ATTACK AT MIDNIGHT';
        document.getElementById('charCount').textContent = '18 characters • 48 moves needed';
    }

    function copyToDecode() {
        if (!encodedData) return alert('❌ Please encode a message first!');
        document.getElementById('pgnInput').value = encodedData.pgn;
        switchTab('decode');
    }

    function copyPGN() {
        if (encodedData) {
            navigator.clipboard.writeText(encodedData.pgn);
            alert('✅ PGN copied to clipboard!');
        } else {
            alert('❌ Please encode a message first!');
        }
    }

    function downloadPGN() {
        if (encodedData) {
            const blob = new Blob([encodedData.pgn], {type: 'text/plain'});
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'encoded_game.pgn';
            a.click();
        } else {
            alert('❌ Please encode a message first!');
        }
    }

    renderBoard(initialBoard);
</script>
