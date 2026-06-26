# Minefield API
RESTful API developed in Node.js for a betting platform based on the Minefield game.

# Technologies Used
Node.js
Express.js
PostgreSQL
dotenv
cors
bcrypt 

# Members
Bredley

# Installation
Clone the repository:

git clone
https://github.com/Bredyyy/Minefield

# Access the project directory:
cd api-minefield

# Install dependencies:

nvm install 24.15.0
nvm use 24.15.0

Configuration
Create a .env file at the root of the project with the following configuration:

Code snippet
Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=minefield_db
DB_USER=postgres
DB_PASSWORD=postgres

Server Configuration
PORT=3000

Running the Application
To run the application in development mode with nodemon:

npm run dev
The API will be available at: http://localhost:3000

# Endpoints

POST /auth/register
Objetivo: Cadastrar um novo usuário.

curl -X POST http://localhost:3000/auth/register \
-H "Content-Type: application/json" \
-d '{
  "nome": "João Silva",
  "email": "joao@email.com",
  "dataNascimento": "1990-01-01",
  "senha": "Senha@123",
  "confirmacaoSenha": "Senha@123"
}'

Resposta (201):
{
  "mensagem": "User registered successfully.",
  "usuario": {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "dataNascimento": "1990-01-01"
  }
}

===================================================
POST /auth/login
Objetivo: Autenticar usuário.

curl -X POST http://localhost:3000/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "joao@email.com",
  "senha": "Senha@123"
}'

Resposta (200):
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "dataNascimento": "1990-01-01"
}

===================================================
PATCH /auth/reset-password
Objetivo: Definir nova senha.

curl -X PATCH http://localhost:3000/auth/reset-password \
-H "Content-Type: application/json" \
-d '{
  "id": 1,
  "senhaAtual": "Senha@123",
  "novaSenha": "NovaSenha@123",
  "confirmacaoNovaSenha": "NovaSenha@123"
}'

Resposta (200):
{
  "mensagem": "Password updated successfully."
}

===================================================
GET /users/{id}
Objetivo: Retornar dados do usuário autenticado.

curl -X GET http://localhost:3000/users/1

Resposta (200):
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@email.com",
  "saldo": 150.00
}

===================================================
GET /users/dashboard
Objetivo: Retornar estatísticas pessoais.

curl -X GET "http://localhost:3000/users/dashboard?userId=1"

Resposta (200):
{
  "totalJogos": 20,
  "vitorias": 12,
  "derrotas": 8,
  "valorGanho": 450.00,
  "valorPerdido": 220.00
}

===================================================
PUT /users/{id}
Objetivo: Cadastrar saldo para o usuário.
Responsabilidades
• Não é permitido cadastrar saldo negativo;
• Limitar o valor a duas casas decimais.

curl -X PUT http://localhost:3000/users/1 \
-H "Content-Type: application/json" \
-d '{"saldo": 2345.45}'

Resposta (200):
{
  "mensagem": "Balance updated successfully.",
  "user": {
    "id": 1,
    "nome": "João Silva",
    "saldo": 2345.45
  }
}

===================================================
DELETE /users/{id}
Objetivo: Excluir um usuário com base no ID informado, removendo também todos os
jogos vinculados a esse usuário.

curl -X DELETE http://localhost:3000/users/1

Resposta (200):
{
  "mensagem": "User and all related games deleted successfully."
}

===================================================
POST /games/start
Objetivo: Iniciar uma nova aposta.
Responsabilidades
• Validar saldo;
• Debitar aposta;
• Criar tabuleiro;
• Iniciar partida.

curl -X POST http://localhost:3000/games/start \
-H "Content-Type: application/json" \
-d '{"idUser": 1, "valorAposta": 100}'

Resposta (201):
{
  "gameId": 1
}

====================================================
POST /games/{gameId}/reveal
Objetivo: Revelar uma posição do tabuleiro
Responsabilidades
• Verificar posição escolhida;
• Atualizar progresso da partida;
• Calcular prêmio acumulado.

curl -X POST http://localhost:3000/games/1/reveal \
-H "Content-Type: application/json" \
-d '{"linha": 2, "coluna": 3}'

Possíveis Respostas:

Diamante (200):
{
  "resultado": "DIAMANTE",
  "diamantesEncontrados": 3,
  "premioAtual": 199.00
}

Bomba (200):
{
  "resultado": "BOMBA",
  "status": "PERDIDO"
}

====================================================
POST /games/{gameId}/cashout
Objetivo: Encerrar aposta e sacar valor acumulado.

Responsabilidades
• Calcular valor final;
• Creditar saldo ao usuário;
• Finalizar partida.

curl -X POST http://localhost:3000/games/1/cashout

Resposta (200):
{
  "mensagem": "Cashout successful!",
  "premioFinal": 333.00
}

===================================================