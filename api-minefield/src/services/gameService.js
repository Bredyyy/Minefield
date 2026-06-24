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

module.exports = {
    generateBoard
};