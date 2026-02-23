exports.up = (pgm) => {
  pgm.createTable("fotos", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    ordem_servico_id: {
      type: "uuid",
      notNull: true,
      references: "ordens_servico(id)",
      onDelete: "CASCADE",
    },
    url: {
      type: "varchar(500)",
      notNull: true,
    },
    legenda: {
      type: "varchar(300)",
    },
    ordem: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });
};

exports.down = false;
