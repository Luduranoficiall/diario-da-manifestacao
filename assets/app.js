(function(){
"use strict";
var C=window.ManifestacaoCore, CHAVE="luduran.diario-manifestacao.v1", ROTULOS={"area": "Área", "inicio": "Início", "alvo": "Data alvo", "motivo": "Motivo", "frase": "Frase sua", "proxima": "Próxima ação", "acoes": "Ações feitas", "observacoes": "Observações"}, RESUMO=[["Metas registradas", "total"], ["Em andamento", "andamento"], ["Concluídas", "concluidas"], ["Ações registradas", "acoes"]];
var registros=[];
try{var lido=JSON.parse(localStorage.getItem(CHAVE)||"null");if(lido&&Array.isArray(lido.registros))registros=lido.registros.map(C.normalizar);}catch(e){}
function $(s){return document.querySelector(s);}
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify({registros:registros}));}catch(e){alert("Eu não consegui salvar neste navegador. Baixe o CSV e libere espaço.");}}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,9);}
function hoje(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function mostrar(v){var s=String(v==null?"":v);var q=s.split("-");return /^\d{4}-\d{2}-\d{2}$/.test(s)?q[2]+"/"+q[1]+"/"+q[0]:(v===true?"Sim":v===false?"Não":s);}
function render(){
 var r=C.resumo(registros,hoje());
 $("#resumo").innerHTML=RESUMO.map(function(x){return '<div class="numero"><strong>'+C.escapeHtml(r[x[1]])+"</strong>"+C.escapeHtml(x[0])+"</div>";}).join("");
 var busca=$("#busca").value.trim().toLowerCase();
 var lista=registros.slice().reverse().filter(function(x){return !busca||JSON.stringify(x).toLowerCase().indexOf(busca)>=0;});
 $("#lista").innerHTML=lista.length?lista.map(function(x){
  var detalhes=Object.keys(ROTULOS).filter(function(k){return x[k]!==""&&x[k]!=null;}).map(function(k){return "<p><strong>"+C.escapeHtml(ROTULOS[k])+":</strong> "+C.escapeHtml(mostrar(x[k])).replace(/\n/g,"<br>")+"</p>";}).join("");
  return '<article class="cartao">'+(x["situacao"]?'<span class="etiqueta">'+C.escapeHtml(mostrar(x["situacao"]))+"</span>":"")+"<h3>"+C.escapeHtml(mostrar(x["meta"]))+"</h3>"+detalhes+'<div class="acoes"><button type="button" data-editar="'+C.escapeHtml(x.id)+'">Editar</button><button type="button" class="secundario" data-apagar="'+C.escapeHtml(x.id)+'">Apagar</button></div></article>';
 }).join(""):"<p>Nenhum registro ainda.</p>";
}
function limpar(){var f=$("#form");f.reset();f.elements["id"].value="";var d=f.querySelector('input[type="date"]');if(d)d.value=hoje();$("#erro").textContent="";}
$("#form").addEventListener("submit",function(ev){
 ev.preventDefault();var f=ev.target,dados={id:f.elements["id"].value||id()};
 C.CAMPOS.forEach(function(c){var el=f.elements[c];dados[c]=el.type==="checkbox"?el.checked:el.value;});
 var erros=C.validar(dados);
 if(erros.length){$("#erro").textContent=erros.join("\n");return;}
 var r=C.normalizar(dados),i=registros.findIndex(function(x){return x.id===r.id;});
 if(i>=0)registros[i]=r;else registros.push(r);
 salvar();limpar();render();
});
$("#cancelar").addEventListener("click",limpar);
$("#busca").addEventListener("input",render);
$("#lista").addEventListener("click",function(ev){
 var ed=ev.target.getAttribute("data-editar"),ap=ev.target.getAttribute("data-apagar");
 if(ed){var x=registros.find(function(y){return y.id===ed;});if(!x)return;var f=$("#form");f.elements["id"].value=x.id;C.CAMPOS.forEach(function(c){var el=f.elements[c];if(el.type==="checkbox")el.checked=!!x[c];else el.value=x[c]==null?"":x[c];});f.scrollIntoView({behavior:"smooth"});}
 if(ap&&confirm("Apagar este registro deste aparelho?")){registros=registros.filter(function(y){return y.id!==ap;});salvar();render();}
});
$("#csv").addEventListener("click",function(){
 if(!confirm("O CSV é um arquivo de texto puro, sem senha. Guarde ele em lugar privado. Baixar agora?"))return;
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([C.gerarCSV(registros)],{type:"text/csv;charset=utf-8"}));a.download="diario-da-manifestacao.csv";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
});
$("#imprimir").addEventListener("click",function(){window.print();});
$("#apagar-tudo").addEventListener("click",function(){if(confirm("Apagar todos os registros deste aparelho? Não há cópia no meu servidor.")){registros=[];localStorage.removeItem(CHAVE);render();}});
limpar();render();
})();
