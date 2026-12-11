// Mini API em memória (Node.js) — rotas simuladas, sem servidor.
// Demonstra como uma API REST de produtos responde: GET, POST, PUT, DELETE.

let produtos;
let proximoId;

function reiniciar() {
  produtos = [
    { id: 1, nome: "Teclado mecânico", preco: 249.9, estoque: 12 },
    { id: 2, nome: "Mouse sem fio", preco: 119.9, estoque: 30 },
    { id: 3, nome: "Monitor 24 polegadas", preco: 899.0, estoque: 5 },
  ];
  proximoId = 4;
}
reiniciar();

function resposta(status, dados) {
  return { status, dados };
}

// Simula a chamada de uma rota: api("GET", "/produtos") etc.
function api(metodo, rota, corpo = null) {
  const partes = rota.split("/").filter(Boolean); // ["produtos", "2"?]
  if (partes[0] !== "produtos") return resposta(404, { erro: "Rota não encontrada" });
  const id = partes[1] ? Number(partes[1]) : null;

  if (metodo === "GET" && id === null) return resposta(200, produtos);
  if (metodo === "GET" && id !== null) {
    const p = produtos.find((x) => x.id === id);
    return p ? resposta(200, p) : resposta(404, { erro: "Produto não encontrado" });
  }
  if (metodo === "POST" && id === null) {
    if (!corpo || !corpo.nome || typeof corpo.preco !== "number" || corpo.preco <= 0) {
      return resposta(400, { erro: "Informe nome e preço válido" });
    }
    const novo = { id: proximoId++, nome: corpo.nome, preco: corpo.preco, estoque: corpo.estoque || 0 };
    produtos.push(novo);
    return resposta(201, novo);
  }
  if (metodo === "PUT" && id !== null) {
    const p = produtos.find((x) => x.id === id);
    if (!p) return resposta(404, { erro: "Produto não encontrado" });
    Object.assign(p, corpo, { id: p.id });
    return resposta(200, p);
  }
  if (metodo === "DELETE" && id !== null) {
    const i = produtos.findIndex((x) => x.id === id);
    if (i === -1) return resposta(404, { erro: "Produto não encontrado" });
    return resposta(200, { removido: produtos.splice(i, 1)[0] });
  }
  return resposta(405, { erro: "Método não permitido" });
}

function mostrar(metodo, rota, corpo) {
  const r = api(metodo, rota, corpo);
  console.log(`${metodo} ${rota} -> ${r.status}`, JSON.stringify(r.dados));
  return r;
}

function autoteste() {
  reiniciar(); // estado limpo, independente da demonstração
  const assert = require("node:assert");
  assert.strictEqual(api("GET", "/produtos").status, 200);
  assert.strictEqual(api("GET", "/produtos/2").dados.nome, "Mouse sem fio");
  assert.strictEqual(api("GET", "/produtos/999").status, 404);
  assert.strictEqual(api("POST", "/produtos", { nome: "Webcam", preco: 199.9, estoque: 8 }).status, 201);
  assert.strictEqual(api("POST", "/produtos", { nome: "Sem preço" }).status, 400);
  assert.strictEqual(api("PUT", "/produtos/1", { preco: 219.9 }).dados.preco, 219.9);
  assert.strictEqual(api("DELETE", "/produtos/3").status, 200);
  assert.strictEqual(api("GET", "/clientes").status, 404);
  console.log("Autoteste: OK ✅");
}

console.log("=== Mini API de produtos (em memória) ===");
mostrar("GET", "/produtos");
mostrar("GET", "/produtos/2");
mostrar("POST", "/produtos", { nome: "Webcam HD", preco: 199.9, estoque: 8 });
mostrar("PUT", "/produtos/1", { preco: 219.9 });
mostrar("DELETE", "/produtos/3");
mostrar("GET", "/produtos/999");
autoteste();
