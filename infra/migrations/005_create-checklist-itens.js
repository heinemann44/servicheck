exports.up = (pgm) => {
  pgm.createTable("checklist_itens", {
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
    categoria: {
      type: "varchar(50)",
      notNull: true,
      check: "categoria IN ('CHECKLIST_ENTRADA', 'TECNICA_DESEMPENHO')",
    },
    nome: {
      type: "varchar(200)",
      notNull: true,
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "NAO_VERIFICADO",
      check: "status IN ('APROVADO', 'REPROVADO', 'NAO_VERIFICADO')",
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
