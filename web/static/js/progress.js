// Progresso guardado no banco do app, pela API. A versão publicada como site usa
// site.js no lugar deste arquivo, com os mesmos métodos.

const Progress = {
  // `score` é a nota de 0 a 10 do tópico (null em tópicos só de leitura).
  async markDone(topicId, score = null) {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic_id: topicId, score }),
    });
    if (!res.ok) throw new Error("Falha ao salvar progresso");
    return res.json();
  },

  async unmark(topicId) {
    const res = await fetch(`/api/progress/${topicId}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Falha ao remover progresso");
    return res.json();
  },

  // { slug da lição: melhor nota, ou null em lição só de leitura }
  async exportTopics() {
    const res = await fetch("/api/progress/export");
    if (!res.ok) throw new Error("Falha ao exportar progresso");
    return (await res.json()).topics;
  },

  // Devolve { added, improved, unknown }: quantas lições entraram, subiram de
  // nota ou não existem nos cursos deste app.
  async importTopics(topics) {
    const res = await fetch("/api/progress/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topics }),
    });
    if (!res.ok) throw new Error("Falha ao importar progresso");
    return res.json();
  },
};
