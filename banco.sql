CREATE TABLE formularios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL
);

CREATE TABLE questoes (
    id SERIAL PRIMARY KEY,
    formulario_id INTEGER REFERENCES formularios(id),
    pergunta TEXT NOT NULL,
    op_a TEXT NOT NULL,
    op_b TEXT NOT NULL,
    op_c TEXT NOT NULL,
    op_d TEXT NOT NULL,
    resposta_correta CHAR(1) NOT NULL
);

CREATE TABLE tentativas (
    id SERIAL PRIMARY KEY,
    formulario_id INTEGER REFERENCES formularios(id),
    nome_respondente VARCHAR(255) NOT NULL,
    acertos INTEGER NOT NULL
);