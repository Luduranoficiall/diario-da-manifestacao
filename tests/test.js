"use strict";
const assert=require("assert");const C=require("../assets/core.js");let n=0;
function t(nome,fn){fn();n++;console.log("ok "+n+" : "+nome);}
t("escape de HTML",()=>assert.strictEqual(C.escapeHtml('<img src=x onerror="a">'),"&lt;img src=x onerror=&quot;a&quot;&gt;"));
t("data real",()=>{assert.strictEqual(C.dataValida("2026-02-29"),false);assert.strictEqual(C.dataValida("2026-12-10"),true);assert.strictEqual(C.dataValida("10/12/2026"),false);});
t("segunda feira da semana",()=>{assert.strictEqual(C.inicioSemana("2026-12-13"),"2026-12-07");assert.strictEqual(C.inicioSemana("2026-12-07"),"2026-12-07");});
t("normaliza e apara texto",()=>{const r=C.normalizar({id:" 1 ",meta:"  x  "});assert.strictEqual(r.id,"1");});
t("CSV seguro contra fórmula",()=>{const reg={};C.CAMPOS.forEach(c=>reg[c]="");reg[C.CAMPOS[0]]="=2+2";const csv=C.gerarCSV([reg]);assert.ok(csv.startsWith("\ufeff"));assert.ok(csv.includes("'=2+2"));});
t("CSV vazio só tem cabeçalho",()=>assert.strictEqual(C.gerarCSV([]).split("\r\n").length,1));
t("registro vazio não passa",()=>assert.ok(C.validar({}).length));

t("meta válida",()=>assert.deepStrictEqual(C.validar({meta:"Guardar a reserva",inicio:"2026-12-10",alvo:"2027-03-01",situacao:"Em andamento"}),[]));
t("sem meta falha",()=>assert.ok(C.validar({inicio:"2026-12-10",situacao:"Em andamento"}).length));
t("alvo antes do início falha",()=>assert.ok(C.validar({meta:"X",inicio:"2026-12-10",alvo:"2026-12-01",situacao:"Em andamento"}).some(e=>e.includes("antes"))));
t("situação fora da lista falha",()=>assert.ok(C.validar({meta:"X",inicio:"2026-12-10",situacao:"Garantida"}).length));
t("conta ações por linha",()=>assert.strictEqual(C.contarLinhas("a\n\n b \nc"),3));
t("resumo sem promessa",()=>assert.deepStrictEqual(C.resumo([{situacao:"Em andamento",acoes:"a\nb"},{situacao:"Concluída",acoes:"c"},{situacao:"Pausada",acoes:""}],"2026-12-10"),{total:3,andamento:1,concluidas:1,acoes:3}));
console.log(n+"/"+n+" testes passaram.");
