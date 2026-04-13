import React from 'react';

export default function GameInfo({ game, onReset }) {
  function getStatus() {
    if (game.isCheckmate()) return 'Checkmate!';
    if (game.isDraw()) return 'Draw!';
    if (game.isCheck()) return 'Check!';
    return game.turn() === 'w' ? 'White to move' : 'Black to move';
  }

  return (
    <div className="info">
      <h3>Status: {getStatus()}</h3>

      <button onClick={onReset}>Restart Game</button>
    </div>
  );
}
