import React from 'react';

export default function MoveHistory({ moves }) {
  return (
    <div className="history">
      <h3>Move History</h3>
      <ul>
        {moves.map((move, index) => (
          <li key={index}>
            {index + 1}. {move}
          </li>
        ))}
      </ul>
    </div>
  );
}
