CREATE DATABASE minefield_db;
\c minefield_db;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    birth_date DATE NOT NULL,
    password VARCHAR(255) NOT NULL,
    balance DECIMAL(10, 2) DEFAULT 0.00 CHECK (balance >= 0)
);

CREATE TABLE games (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bet_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'IN_PROGRESS', 
    board JSONB NOT NULL,
    revealed_positions JSONB DEFAULT '[]',
    diamonds_found INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);