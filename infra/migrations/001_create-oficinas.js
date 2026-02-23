exports.up = (pgm) => {
  pgm.createTable("oficinas", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    nome: {
      type: "varchar(200)",
      notNull: true,
    },
    endereco: {
      type: "varchar(500)",
    },
    telefone: {
      type: "varchar(20)",
    },
    logo_url: {
      type: "varchar(500)",
    },
    google_review_url: {
      type: "varchar(500)",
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
