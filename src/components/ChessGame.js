import React, { useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';

export default function ChessGame() {
  const [game, setGame] = useState(new Chess());
  const [fen, setFen] = useState(game.fen());
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('White to move');
  const [error, setError] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [players, setPlayers] = useState({});
  const [dice, setDice] = useState(null);
  const [currentTurn, setCurrentTurn] = useState('w');
  const [gameOver, setGameOver] = useState(false);

  function updateGame(gameInstance) {
    setGame(gameInstance);
    setFen(gameInstance.fen());
    updateStatus(gameInstance);
  }

  function rollDice() {
    if (gameOver) {
      setError('Game is Over');
      return false;
    }
    if (!gameStarted) {
      setError('start the game');
      return;
    }
    const value = Math.floor(Math.random() * 6) + 1;
    setDice(value);

    if ([1, 3, 5].includes(value)) {
      setCurrentTurn('w');
    } else {
      setCurrentTurn('b');
    }
    setError('');
  }

  function updateStatus(gameInstance) {
    if (gameInstance.isCheckmate()) {
      setStatus(
        `Checkmate! ${gameInstance.turn() === 'w' ? 'Black' : 'White'} wins`
      );
      setGameOver(true);
    } else if (gameInstance.isDraw()) {
      setStatus('Draw!');
      setGameOver(true);
    } else if (gameInstance.isCheck()) {
      setStatus('Check!');
    } else if (gameInstance.isStalemate()) {
      setStatus('Stalemate!');
      setGameOver(true);
    } else {
      setStatus(
        gameInstance.turn() === 'w' ? 'White to move' : 'Black to move'
      );
    }
  }

  function assignPlayers() {
    const isSwap = Math.random() > 0.5;

    setPlayers({
      white: isSwap ? 'Player 1' : 'Player 2',
      black: isSwap ? 'Player 2' : 'Player 1',
    });

    setCurrentTurn('w');
  }

  function startGame() {
    assignPlayers();
    setGameStarted(true);
    setError();
  }

  function makeMove(move) {
    const fenParts = game.fen().split(' ');
    fenParts[1] = currentTurn;
    const newFen = fenParts.join(' ');
    const gameCopy = new Chess(newFen);

    try {
      const result = gameCopy.move(move);

      // ❌ Invalid move
      if (result === null) {
        setError('Invalid move!');
        return false;
      }

      // ✅ Valid move
      setError('');
      updateGame(gameCopy);
      setHistory((prev) => [...prev, result.san]);
      setDice(null);
      // 🤖 AI move (random)
      // setTimeout(() => makeRandomMove(gameCopy), 300);

      return true;
    } catch {
      setError('Invalid move!');
      return false;
    }
  }

  function makeRandomMove(currentGame) {
    if (currentGame.isGameOver()) return;

    const moves = currentGame.moves();
    if (moves.length === 0) return;

    const randomMove = moves[Math.floor(Math.random() * moves.length)];

    const gameCopy = new Chess(currentGame.fen());
    const result = gameCopy.move(randomMove);

    updateGame(gameCopy);
    setHistory((prev) => [...prev, result.san]);
  }

  function onDrop(sourceSquare, targetSquare) {
    if (gameOver) {
      setError('Game is Over');
      return false;
    }
    if (!gameStarted) {
      setError('start the game');
      return false;
    }

    if (!dice) {
      setError('roll the dice first');
      return false;
    }

    const piece = game.get(sourceSquare);

    if (piece.color !== currentTurn) {
      setError('Wrong Player Turn');
      return false;
    }

    return makeMove({
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q',
    });
  }

  function resetGame() {
    const newGame = new Chess();
    setGame(newGame);
    setFen(newGame.fen());
    setHistory([]);

    setStatus('Game not started');
    setError('');

    setGameStarted(false);
    setGameOver(false);
    setPlayers({});
  }

  return (
    <div style={{ textAlign: 'center' }}>
      {/* <h2>♟ Chess Game</h2> */}

      <div style={{ marginBottom: '20px' }}>
        {!gameStarted ? (
          <button onClick={startGame}>Start Game</button>
        ) : (
          <button onClick={resetGame}>Restart Game</button>
        )}
      </div>
      {gameStarted && (
        <div>
          <p>White: {players.white}</p>
          <p>black: {players.black}</p>

          <div style={{ marginBottom: '20px' }}>
            <button onClick={rollDice} disabled={gameOver}>
              Roll Dice
            </button>
            {!dice && <p>Dice: {dice}</p>}
            <p>
              Next Player: {currentTurn === 'w' ? players.white : players.black}
            </p>
          </div>
        </div>
      )}

      <div style={{ width: '500px', margin: 'auto' }}>
        <Chessboard position={fen} onPieceDrop={onDrop} />
      </div>
      <h3>{status}</h3>
      <p style={{ color: 'red' }}>{error}</p>

      <div style={{ marginTop: '20px' }}>
        <h3>Move History</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {history.map((move, index) => (
            <li key={index}>
              {index + 1}. {move}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
