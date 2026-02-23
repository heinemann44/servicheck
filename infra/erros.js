class CustomError extends Error {
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class InternalServerError extends CustomError {
  constructor({ cause, statusCode } = {}) {
    super("Erro interno nao esperado.", { cause });
    this.name = "InternalServerError";
    this.action = "Entre em contato com o suporte.";
    this.statusCode = statusCode || 500;
  }
}

export class ServiceError extends CustomError {
  constructor({ cause, message } = {}) {
    super(message || "Servico indisponivel no momento.", { cause });
    this.name = "ServiceError";
    this.action = "Verifique o servico e tente novamente.";
    this.statusCode = 503;
  }
}

export class ValidationError extends CustomError {
  constructor({ cause, message, action } = {}) {
    super(message || "Dados invalidos.", { cause });
    this.name = "ValidationError";
    this.action = action || "Verifique os dados e tente novamente.";
    this.statusCode = 400;
  }
}

export class NotFoundError extends CustomError {
  constructor({ cause, message, action } = {}) {
    super(message || "Nao foi possivel encontrar este recurso no sistema.", {
      cause,
    });
    this.name = "NotFoundError";
    this.action =
      action || "Verifique se os parametros informados estao corretos.";
    this.statusCode = 404;
  }
}

export class UnauthorizedError extends CustomError {
  constructor({ cause, message, action } = {}) {
    super(message || "Usuario nao autorizado.", {
      cause,
    });
    this.name = "UnauthorizedError";
    this.action = action || "Verifique se o usuario esta autenticado.";
    this.statusCode = 401;
  }
}

export class MethodNotAllowedError extends CustomError {
  constructor() {
    super("Metodo nao permitido para este recurso.");
    this.name = "MethodNotAllowedError";
    this.action = "Verifique se o metodo HTTP esta correto.";
    this.statusCode = 405;
  }
}
