// erros.js
// Erros de domínio com o status HTTP que cada um deve gerar.
// As rotas não decidem status: só lançam o erro, e o handler em server.js responde.

class ErroValidacao extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.status = 400;
  }
}

class ErroConflito extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.status = 409;
  }
}

class ErroNaoEncontrado extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.status = 404;
  }
}

module.exports = { ErroConflito, ErroNaoEncontrado, ErroValidacao };
