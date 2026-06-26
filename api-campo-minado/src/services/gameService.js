const userRepository = require('../repositories/userRepository');
const gameRepository = require('../repositories/gameRepository');

const generateBoard = () => {
    const rows = 5;
    const cols = 5;
    const totalBombs = 5;

    let board = [];
    for (let i = 0; i < rows; i++) {
        let row = [];
        for (let j = 0; j < cols; j++) {
            row.push('DIAMOND');
        }
        board.push(row);
    }

    let bombsPlaced = 0;
    while (bombsPlaced < totalBombs) {
        const randomRow = Math.floor(Math.random() * rows);
        const randomCol = Math.floor(Math.random() * cols);

        if (board[randomRow][randomCol] !== 'BOMB') {
            board[randomRow][randomCol] = 'BOMB';
            bombsPlaced++;
        }
    }

    return board;
};

const startGame = async ({ idUser, valorAposta }) => {
    if (!idUser || valorAposta === undefined || valorAposta <= 0) {
        throw new Error('Valid userId and a positive betAmount are required.');
    }

    const activeGame = await gameRepository.findActiveGameByUserId(idUser);
    if (activeGame) {
        throw new Error('User already has an active game. Finish it before starting a new one.');
    }

    const user = await userRepository.findById(idUser);
    if (!user) {
        throw new Error('User not found.');
    }

    const currentBalance = parseFloat(user.balance);
    const bet = parseFloat(valorAposta);

    if (currentBalance < bet) {
        throw new Error('Insufficient balance.');
    }

    const updatedUser = await userRepository.updateBalance(idUser, -bet);
    if (!updatedUser) {
        throw new Error('Failed to process bet. Insufficient balance.');
    }

    const board = generateBoard();
    const gameId = await gameRepository.create({ userId: idUser, betAmount: bet, board });

    return { gameId };
};

module.exports = {
    generateBoard,
    startGame
};