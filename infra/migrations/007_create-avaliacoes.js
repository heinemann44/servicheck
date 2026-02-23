exports.up = (pgm) => {
  pgm.createTable("avaliacoes", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    ordem_servico_id: {
      type: "uuid",
      notNull: true,
      references: "ordens_servico(id)",
    },
    nota: {
      type: "integer",
      notNull: true,
      check: "nota >= 1 AND nota <= 5",
    },
    comentario: {
      type: "text",
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  pgm.createIndex("avaliacoes", "ordem_servico_id", {
    unique: true,
    name: "idx_avaliacoes_ordem",
  });
};

exports.down = false;
