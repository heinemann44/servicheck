exports.up = (pgm) => {
  pgm.createTable("clientes", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    nome: {
      type: "varchar(200)",
      notNull: true,
    },
    telefone: {
      type: "varchar(20)",
      notNull: true,
    },
    email: {
      type: "varchar(254)",
    },
    oficina_id: {
      type: "uuid",
      notNull: true,
      references: "oficinas(id)",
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

  pgm.createIndex("clientes", ["telefone", "oficina_id"], {
    unique: true,
    name: "idx_clientes_telefone_oficina",
  });
};

exports.down = false;
