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

npm install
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
  "name": "Meu Legal Jaqueta Filho of Silva",
  "email": "meulegaljaquetafilho@ofsilva.com",
  "birthDate": "04-06-2020",
  "password": "Password@123",
  "confirmPassword": "Password@123"
}'

===================================================
POST /auth/login
Objetivo: Autenticar usuário.

curl -X POST http://localhost:3000/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "meulegaljaquetafilho@ofsilva.com",
  "password": "Password@123"
}'

===================================================
PATCH /auth/reset-password
Objetivo: Definir nova senha.

curl -X PATCH http://localhost:3000/auth/change-password/1 \
-H "Content-Type: application/json" \
-d '{
  "currentPassword": "Password@123",
  "newPassword": "NewPassword@2026",
  "confirmNewPassword": "NewPassword@2026"
}'

===================================================
GET /users/{id}
Objetivo: Retornar dados do usuário autenticado.

curl -X GET http://localhost:3000/users/2

===================================================
GET /users/dashboard
Objetivo: Retornar estatísticas pessoais.

curl -X GET "http://localhost:3000/users/dashboard?userId=2"

===================================================
PUT /users/{id}
Objetivo: Cadastrar saldo para o usuário.
Responsabilidades
• Não é permitido cadastrar saldo negativo;
• Limitar o valor a duas casas decimais.

curl -X PUT http://localhost:3000/users/2 \
-H "Content-Type: application/json" \
-d '{"balance": 150.00}'

===================================================
DELETE /users/{id}
Objetivo: Excluir um usuário com base no ID informado, removendo também todos os
jogos vinculados a esse usuário.

curl -X DELETE http://localhost:3000/users/1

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
-d '{"userId": 2, "betAmount": 50.00}'

====================================================
POST /games/{gameId}/reveal
Objetivo: Revelar uma posição do tabuleiro
Responsabilidades
• Verificar posição escolhida;
• Atualizar progresso da partida;
• Calcular prêmio acumulado.

curl -X POST http://localhost:3000/games/2/reveal \
-H "Content-Type: application/json" \
-d '{"row": 0, "column": 0}'

====================================================
POST /games/{gameId}/cashout
Objetivo: Encerrar aposta e sacar valor acumulado.

Responsabilidades
• Calcular valor final;
• Creditar saldo ao usuário;
• Finalizar partida.

curl -X POST http://localhost:3000/games/1/cashout

===================================================