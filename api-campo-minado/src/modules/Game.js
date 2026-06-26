class Game {
  constructor({ id, user_id, bet_amount, status, board, revealed_positions, diamonds_found }) {
    this.id = id;
    this.idUser = user_id;
    this.valorAposta = bet_amount;
    this.status = status;
    this.board = board;
    this.posicoeReveladas = revealed_positions;
    this.diamantesEncontrados = diamonds_found;
  }

  static fromDb(row) {
    if (!row) return null;
    return new Game(row);
  }
}

module.exports = Game;
