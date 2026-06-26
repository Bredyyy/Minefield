const db = require('../config/database');

const findActiveGameByUserId = async (userId) => {
  const result = await db.query(
    "SELECT * FROM games WHERE user_id = $1 AND status = 'IN_PROGRESS'",
    [userId]
  );

  return result.rows[0] || null;
};

const findById = async (gameId) => {
  const result = await db.query('SELECT * FROM games WHERE id = $1', [gameId]);
  return result.rows[0] || null;
};

const create = async ({ userId, betAmount, board }) => {
  const result = await db.query(
    "INSERT INTO games (user_id, bet_amount, board, status) VALUES ($1, $2, $3, 'IN_PROGRESS') RETURNING id",
    [userId, betAmount, JSON.stringify(board)]
  );

  return result.rows[0]?.id || null;
};

const updateRevealedState = async (gameId, revealedPositions, diamondsFound) => {
  await db.query(
    'UPDATE games SET revealed_positions = $1, diamonds_found = $2 WHERE id = $3',
    [JSON.stringify(revealedPositions), diamondsFound, gameId]
  );
};

const markLost = async (gameId) => {
  await db.query("UPDATE games SET status = 'LOST' WHERE id = $1", [gameId]);
};

const markWon = async (gameId) => {
  await db.query("UPDATE games SET status = 'WON' WHERE id = $1", [gameId]);
};

module.exports = {
  findActiveGameByUserId,
  findById,
  create,
  updateRevealedState,
  markLost,
  markWon
};
