exports.up = (pgm) => {
  pgm.createTable("ordens_servico", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    cliente_id: {
      type: "uuid",
      notNull: true,
      references: "clientes(id)",
    },
    veiculo_id: {
      type: "uuid",
      notNull: true,
      references: "veiculos(id)",
    },
    oficina_id: {
      type: "uuid",
      notNull: true,
      references: "oficinas(id)",
    },
    data_entrada: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
    previsao_entrega: {
      type: "timestamptz",
    },
    status: {
      type: "varchar(30)",
      notNull: true,
      default: "NAO_FINALIZADO",
      check: "status IN ('NAO_FINALIZADO', 'EM_ANDAMENTO', 'FINALIZADO')",
    },
    observacoes: {
      type: "text",
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });
};

exports.down = false;
