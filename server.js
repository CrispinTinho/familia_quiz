import Fastify from 'fastify';
import cors from '@fastify/cors';
import pg from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
const app = Fastify();

await app.register(cors, { origin: '*' });

const pool = new Pool({
       connectionString: process.env.url_db,
       ssl: {
         rejectUnauthorized: false
       }    
});

// const pool = new Pool({
//     user: 'postgres',
//     host: 'localhost',
//     database: 'familia',
//     password: 'senai',
//     port: 5432,
// });

app.post('/formularios', async (request, reply) => {
    const { nome } = request.body;
    const result = await pool.query(
        'INSERT INTO formularios (nome) VALUES ($1) RETURNING *',
        [nome]
    );
    return result.rows[0];
});

app.post('/questoes', async (request, reply) => {
    const { formulario_id, pergunta, op_a, op_b, op_c, op_d, resposta_correta } = request.body;
    const result = await pool.query(
        'INSERT INTO questoes (formulario_id, pergunta, op_a, op_b, op_c, op_d, resposta_correta) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [formulario_id, pergunta, op_a, op_b, op_c, op_d, resposta_correta]
    );
    return result.rows[0];
});

app.get('/formularios/:id/questoes', async (request, reply) => {
    const { id } = request.params;
    const result = await pool.query('SELECT * FROM questoes WHERE formulario_id = $1', [id]);
    return result.rows;
});

app.post('/tentativas', async (request, reply) => {
    const { formulario_id, nome_respondente, respostas } = request.body;

    const questoesResult = await pool.query(
        'SELECT id, resposta_correta FROM questoes WHERE formulario_id = $1',
        [formulario_id]
    );
    
    const questoes = questoesResult.rows;
    let acertos = 0;

    respostas.forEach(resp => {
        const questao = questoes.find(q => q.id === resp.questao_id);
        if (questao && questao.resposta_correta === resp.escolha) {
            acertos++;
        }
    });

    const result = await pool.query(
        'INSERT INTO tentativas (formulario_id, nome_respondente, acertos) VALUES ($1, $2, $3) RETURNING *',
        [formulario_id, nome_respondente, acertos]
    );

    return result.rows[0];
});

app.get('/formularios/:id/ranking', async (request, reply) => {
    const { id } = request.params;
    const result = await pool.query(
        'SELECT nome_respondente, acertos FROM tentativas WHERE formulario_id = $1 ORDER BY acertos DESC',
        [id]
    );
    return result.rows;
});

app.get('/formularios', async (request, reply) => {
    const result = await pool.query('SELECT * FROM formularios ORDER BY id DESC');
    return result.rows;
});

app.listen({
  port: process.env.PORT || 3000,
  host: '0.0.0.0'
}, (err) => {
  if (err) process.exit(1);
  console.log('Servidor rodando em http://localhost:' + (process.env.PORT || 3000));
});