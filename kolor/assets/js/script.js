const FIN={SB:{abbr:"S/B",name:"Semibrillo"},SATIN:{abbr:"SATIN",name:"Satinado"},MT:{abbr:"MT",name:"Mate"}};
const LINES={interior:{label:"Interior",fin:["SB","SATIN","MT"]},exterior:{label:"Exterior",fin:["SB","MT"]}};
const MAX={BL:165,GR:155,NE:130,OR:175,OW:132,PU:165,RE:160,V:108,YE:150};
const $=id=>document.getElementById(id);
let line=null,fin=null,txt="";

function normCode(raw){
  const s=raw.toUpperCase().replace(/[\s_.\u2013\u2014-]+/g,"");
  const m=s.match(/^([A-Z]{1,2})(\d{1,3})$/);
  if(!m||!(m[1] in MAX))return null;
  const n=parseInt(m[2],10);
  if(n<1||n>MAX[m[1]])return null;
  const w=(m[1]==="OW"&&n<100)?2:3;
  return m[1]+"-"+String(n).padStart(w,"0");
}

function drawFin(){
  const box=$("fin");box.innerHTML="";
  if(!line){$("finhint").style.display="";return;}
  $("finhint").style.display="none";
  LINES[line].fin.forEach(k=>{
    const l=document.createElement("label");l.className="opt";
    l.innerHTML=`<input type="radio" name="fin" value="${k}"${fin===k?" checked":""}><span>${FIN[k].abbr}<small>${FIN[k].name}</small></span>`;
    box.appendChild(l);
  });
}

document.querySelectorAll('input[name="line"]').forEach(r=>r.addEventListener("change",()=>{
  line=r.value;
  if(fin&&!LINES[line].fin.includes(fin))fin=null;
  $("e2").textContent="";drawFin();
}));
$("fin").addEventListener("change",e=>{if(e.target.name==="fin"){fin=e.target.value;$("e3").textContent="";}});
$("code").addEventListener("input",()=>{$("e1").textContent="";});

$("go").addEventListener("click",()=>{
  let ok=true;
  const c=normCode($("code").value);
  $("e1").textContent=c?"":($("code").value.trim()?"Ese código no existe en el catálogo. Revisa la familia y el número.":"Escribe el código del color.");
  $("e2").textContent=line?"":"Elige la línea: interior o exterior.";
  $("e3").textContent=fin?"":(line?"Elige un acabado.":"Primero elige la línea.");
  if(!c||!line||!fin){$("res").style.display="none";return;}
  $("code").value=c;
  const f=FIN[fin];
  $("rc").textContent=c;
  $("rl").textContent=LINES[line].label;
  $("rf").textContent=`${f.abbr} (${f.name})`;
  txt=`KOLOR · ${c} · ${LINES[line].label.toUpperCase()} · ${f.abbr}`;
  $("msg").textContent="";
  $("res").style.display="block";
  $("res").scrollIntoView({behavior:"smooth",block:"nearest"});
});

$("clr").addEventListener("click",()=>{
  $("code").value="";line=null;fin=null;
  document.querySelectorAll('input[name="line"]').forEach(r=>r.checked=false);
  ["e1","e2","e3","msg"].forEach(i=>$(i).textContent="");
  drawFin();$("res").style.display="none";$("code").focus();
});

$("cp").addEventListener("click",async()=>{
  const t=txt;
  try{await navigator.clipboard.writeText(t);$("msg").textContent="Copiado.";}
  catch(e){
    try{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();$("msg").textContent="Copiado.";}
    catch(e2){$("msg").textContent="No se pudo copiar. Selecciona el texto y cópialo a mano.";}
  }
});
$("pr").addEventListener("click",()=>window.print());
drawFin();
