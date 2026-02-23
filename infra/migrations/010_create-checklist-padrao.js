exports.up = (pgm) => {
  pgm.createTable("checklist_padrao", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    oficina_id: {
      type: "uuid",
      notNull: true,
      references: "oficinas(id)",
      onDelete: "CASCADE",
    },
    categoria: {
      type: "varchar(50)",
      notNull: true,
      check: "categoria IN ('CHECKLIST_ENTRADA', 'TECNICA_DESEMPENHO')",
    },
    nome: {
      type: "varchar(200)",
      notNull: true,
    },
    ordem: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    ativo: {
      type: "boolean",
      notNull: true,
      default: true,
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

  pgm.createIndex("checklist_padrao", ["oficina_id", "categoria", "ordem"]);
};

exports.down = false;
