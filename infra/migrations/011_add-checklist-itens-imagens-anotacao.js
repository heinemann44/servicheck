exports.up = (pgm) => {
  pgm.addColumns("checklist_itens", {
    imagem_antes: {
      type: "text",
      default: null,
    },
    imagem_depois: {
      type: "text",
      default: null,
    },
    anotacao: {
      type: "text",
      default: null,
    },
  });
};

exports.down = false;