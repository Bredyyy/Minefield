const test = require('node:test');
const assert = require('node:assert/strict');

const authService = require('../src/services/authService');
const gameService = require('../src/services/gameService');

test('authService.registerUser rejects missing fields', async () => {
  await assert.rejects(
    () => authService.registerUser({
      nome: 'Ana',
      email: 'ana@example.com',
      dataNascimento: '2000-01-01',
      senha: 'Abc123!'
    }),
    (error) => {
      assert.equal(error.message, 'All fields are required.');
      return true;
    }
  );
});

test('gameService.startGame rejects invalid bet amount', async () => {
  await assert.rejects(
    () => gameService.startGame({ idUser: 1, valorAposta: 0 }),
    (error) => {
      assert.equal(error.message, 'Valid userId and a positive betAmount are required.');
      return true;
    }
  );
});
