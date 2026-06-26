const db = require('../config/database');

const findByEmail = async (email) => {
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};

const findById = async (id) => {
  const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0] || null;
};

const create = async ({ nome, email, dataNascimento, password }) => {
  const result = await db.query(
    'INSERT INTO users (name, email, birth_date, password) VALUES ($1, $2, $3, $4) RETURNING id, name, email, birth_date, balance',
    [nome, email, dataNascimento, password]
  );

  return result.rows[0];
};

const updatePassword = async (id, hashedPassword) => {
  await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, id]);
};

const updateBalance = async (id, delta) => {
  const result = await db.query(
    'UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING id, name, balance',
    [delta, id]
  );

  return result.rows[0] || null;
};

const deleteById = async (id) => {
  const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
};

const updateProfile = async (id, { name, birthDate }) => {
  let query = 'UPDATE users SET ';
  const values = [];
  let count = 1;

  if (name) {
    query += `name = $${count}, `;
    values.push(name);
    count++;
  }

  if (birthDate) {
    query += `birth_date = $${count}, `;
    values.push(birthDate);
    count++;
  }

  query = query.slice(0, -2);
  query += ` WHERE id = $${count} RETURNING id, name, email, birth_date AS "birthDate", balance`;
  values.push(id);

  const result = await db.query(query, values);
  return result.rows[0] || null;
};

const getDashboardStats = async (userId) => {
  const result = await db.query(`
    SELECT 
      COUNT(*) AS "totalGames",
      COUNT(*) FILTER (WHERE status = 'WON') AS "wins",
      COUNT(*) FILTER (WHERE status = 'LOST') AS "losses",
      COALESCE(SUM(bet_amount + (diamonds_found * bet_amount * 0.33)) FILTER (WHERE status = 'WON'), 0) AS "amountWon",
      COALESCE(SUM(bet_amount) FILTER (WHERE status = 'LOST'), 0) AS "amountLost"
    FROM games
    WHERE user_id = $1
  `, [userId]);

  return result.rows[0];
};

module.exports = {
  findByEmail,
  findById,
  create,
  updatePassword,
  updateBalance,
  deleteById,
  updateProfile,
  getDashboardStats
};
