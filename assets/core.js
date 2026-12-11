(function(root,factory){var api=factory();if(typeof module==="object"&&module.exports)module.exports=api;root.ManifestacaoCore=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
var CAMPOS=["meta", "area", "inicio", "alvo", "motivo", "frase", "proxima", "acoes", "situacao", "observacoes"], NUMEROS=[], MARCAS=[];
function texto(v){return String(v==null?"":v).trim();}
function numero(v){var n=Number(String(v==null?"":v).replace(",","."));return Number.isFinite(n)?n:NaN;}
function escapeHtml(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function dataValida(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(texto(s)))return false;var p=texto(s).split("-").map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2]));return d.getUTCFullYear()===p[0]&&d.getUTCMonth()===p[1]-1&&d.getUTCDate()===p[2];}
function contarLinhas(v){return texto(v).split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean).length;}
function inicioSemana(dataISO){var p=texto(dataISO).split("-").map(Number);var d=new Date(Date.UTC(p[0],p[1]-1,p[2]));var dia=d.getUTCDay();d.setUTCDate(d.getUTCDate()-(dia===0?6:dia-1));return d.toISOString().slice(0,10);}
function somarDias(dataISO,n){var p=dataISO.split("-").map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2]));d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function validar(r){var e=[];r=r||{};
 if(!texto(r.meta))e.push("Escreva a meta com as suas palavras.");
 if(!dataValida(r.inicio))e.push("Informe uma data de início válida.");
 if(texto(r.alvo)&&!dataValida(r.alvo))e.push("A data alvo precisa ser uma data válida.");
 if(dataValida(r.inicio)&&dataValida(r.alvo)&&r.alvo<r.inicio)e.push("A data alvo não pode ficar antes do início.");
 if(["Em andamento","Pausada","Concluída","Encerrada sem concluir"].indexOf(texto(r.situacao))<0)e.push("Escolha uma situação da lista.");
 return e;}
function normalizar(r){var o={id:texto(r&&r.id)};CAMPOS.forEach(function(c){if(MARCAS.indexOf(c)>=0)o[c]=!!(r&&r[c]);else if(NUMEROS.indexOf(c)>=0)o[c]=texto(r&&r[c])===""?"":numero(r[c]);else o[c]=texto(r&&r[c]);});return o;}
function resumo(rs,ref){rs=rs||[];return {total:rs.length,andamento:rs.filter(function(r){return r.situacao==="Em andamento";}).length,concluidas:rs.filter(function(r){return r.situacao==="Concluída";}).length,acoes:rs.reduce(function(s,r){return s+contarLinhas(r.acoes);},0)};}
function csvCampo(v){var s=typeof v==="boolean"?(v?"Sim":"Não"):String(v==null?"":v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function gerarCSV(rs){var colunas=["meta", "area", "inicio", "alvo", "motivo", "frase", "proxima", "acoes", "situacao", "observacoes"],linhas=[["Meta", "Área", "Início", "Data alvo", "Motivo", "Frase sua", "Próxima ação", "Ações feitas", "Situação", "Observações"]];(rs||[]).forEach(function(r){linhas.push(colunas.map(function(c){return r[c];}));});return "\ufeff"+linhas.map(function(l){return l.map(csvCampo).join(";");}).join("\r\n");}
return {CAMPOS:CAMPOS,escapeHtml:escapeHtml,dataValida:dataValida,contarLinhas:contarLinhas,inicioSemana:inicioSemana,somarDias:somarDias,validar:validar,normalizar:normalizar,resumo:resumo,gerarCSV:gerarCSV};
});
