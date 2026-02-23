exports.up = (pgm) => {
  pgm.createTable("veiculos", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    placa: {
      type: "varchar(10)",
      notNull: true,
    },
    marca: {
      type: "varchar(100)",
      notNull: true,
    },
    modelo: {
      type: "varchar(200)",
      notNull: true,
    },
    cor: {
      type: "varchar(50)",
    },
    ano_fabricacao: {
      type: "integer",
    },
    ano_modelo: {
      type: "integer",
    },
    chassi: {
      type: "varchar(50)",
    },
    logo_montadora_url: {
      type: "varchar(500)",
    },
    cliente_id: {
      type: "uuid",
      notNull: true,
      references: "clientes(id)",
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
