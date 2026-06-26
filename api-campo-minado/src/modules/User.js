class User {
  constructor({ id, name, email, birth_date, password, balance }) {
    this.id = id;
    this.nome = name;
    this.email = email;
    this.dataNascimento = birth_date;
    this.password = password;
    this.saldo = balance;
  }

  static fromDb(row) {
    if (!row) return null;
    return new User(row);
  }
}

module.exports = User;
