const API_BASE = ''; // Po utworzeniu projektu wpisz: https://PROJECT_REF.supabase.co/functions/v1/literkowo-api
const DATA = {"alphabet":["A","Ą","B","C","Ć","D","E","Ę","F","G","H","I","J","K","L","Ł","M","N","Ń","O","Ó","P","R","S","Ś","T","U","W","Y","Z","Ź","Ż"],"words":{"A":["auto","aparat","ananas"],"Ą":["wąż","kąt","pąk"],"B":["balon","but","banan"],"C":["cebula","cukier","cytryna"],"Ć":["ćma","ćwiczyć","ćwierć"],"D":["dom","dach","droga"],"E":["ekran","ekierka","elf"],"Ę":["gęś","język","mięta"],"F":["foka","farba","flet"],"G":["gitara","góra","garnek"],"H":["hak","hotel","hamak"],"I":["igła","iskra","indyk"],"J":["jabłko","jeleń","jajko"],"K":["kot","kura","klocki"],"L":["lalka","las","lampa"],"Ł":["łódka","łąka","łapa"],"M":["motyl","mama","miska"],"N":["nos","noga","namiot"],"Ń":["koń","słoń","dłoń"],"O":["oko","okno","owca"],"Ó":["ósmy","ogórek","ósemka"],"P":["pies","piłka","pociąg"],"R":["rak","rower","ryba"],"S":["sowa","samolot","ser"],"Ś":["ślimak","świat","świeca"],"T":["tata","tort","tulipan"],"U":["ul","ucho","ubranie"],"W":["woda","wóz","wiewiórka"],"Y":["yoyo","dynia","ryba"],"Z":["zamek","zebra","zegar"],"Ź":["źrebak","źródło","gałąź"],"Ż":["żaba","żółw","żyrafa"]},"examples":{"A":"auto","Ą":"wąż","B":"balon","C":"cebula","Ć":"ćma","D":"dom","E":"ekran","Ę":"język","F":"foka","G":"gitara","H":"hak","I":"igła","J":"jabłko","K":"kot","L":"lalka","Ł":"łódka","M":"motyl","N":"nos","Ń":"koń","O":"oko","Ó":"ósmy","P":"pies","R":"rak","S":"sowa","Ś":"ślimak","T":"tort","U":"ul","W":"woda","Y":"yoyo","Z":"zamek","Ź":"źrebak","Ż":"żaba"}};

// Wzory pochodzą z gotowego, walidowanego zbioru ścieżek pisania.
let LETTER_PATHS = null;
let LETTER_POINTS = null;
function templateFor(letter){
 const model=LETTER_POINTS?.letters?.[letter];
 if(!model)return [];
 const strokes=model.strokes.map(s=>s.dots);
 // Na poziomie średnim wielkie A można napisać naturalnym ruchem „/\\”,
 // a następnie dodać poprzeczkę. Początkujący zachowuje trzy osobne etapy.
 if(state?.difficulty==='outline'&&letter==='A'&&strokes.length>=3){
  return [window.LiterkowoScoring.joinStrokePaths(strokes[0],strokes[1]),...strokes.slice(2)];
 }
 return strokes;
}
function isPressPoint(letter,index){
 return !!LETTER_POINTS?.letters?.[letter]?.strokes?.[index]?.press;
}
function isClosedStroke(letter,index){
 return !!LETTER_POINTS?.letters?.[letter]?.strokes?.[index]?.closed;
}
function letterTransform(letter,width,height){
 const model=LETTER_PATHS?.letters?.[letter];
 if(!model || !width || !height) return null;
 const frameX=-0.05;
 const frameY=model.bounds.minY-0.045;
 const frameW=model.aspect+0.10;
 const frameH=model.bounds.maxY-model.bounds.minY+0.09;
 const scale=Math.min(width*0.88/frameW,height*0.84/frameH);
 const offsetX=(width-frameW*scale)/2;
 const offsetY=(height-frameH*scale)/2;
 return {
  scale,offsetX,offsetY,frameX,frameY,
  point(p){
   return {
    x:(offsetX+(p[0]-frameX)*scale)/width,
    y:(offsetY+(p[1]-frameY)*scale)/height
   };
  }
 };
}
function strokePath(letter,index,stroke){
 const points=stroke || templateFor(letter)[index] || [];
 const transform=letterTransform(letter,state.size.w,state.size.h);
 if(!transform)return [];
 return points.map(p=>transform.point(p));
}
const $ = (s) => document.querySelector(s);
const legacyCompleted=load('completed',[]);
const state = { letter: null, baseLetter:null, letterCase:load('letterCase','upper'), strokes: [], current: [], dotProgress:0, size: {w:1,h:1}, completed: legacyCompleted, completedCases:load('completedCases',legacyCompleted.map(ch=>String(ch).toUpperCase()+':upper')), words: load('words',[]), stars: Number(localStorage.getItem('literkowo.stars')||0), saved:false, difficulty:load('difficulty','guided') };
function load(k,f){try{return JSON.parse(localStorage.getItem('literkowo.'+k))??f}catch{return f}}
function persist(){localStorage.setItem('literkowo.completed',JSON.stringify(state.completed));localStorage.setItem('literkowo.completedCases',JSON.stringify(state.completedCases));localStorage.setItem('literkowo.words',JSON.stringify(state.words));localStorage.setItem('literkowo.stars',String(state.stars));renderStats()}
function renderStats(){
 const completedCount=state.completedCases.length;
 const total=DATA.alphabet.length*2;
 const stars=Number.isFinite(state.stars)?Math.max(0,state.stars):0;
 $('#progress').textContent=completedCount+' / '+total+' ćwiczeń';
 $('#starCount').textContent=stars+' ★';
 const bar=$('#progressBar');
 const track=document.querySelector('.progress-track');
 if(bar)bar.style.width=(completedCount/total*100)+'%';
 if(track)track.setAttribute('aria-valuenow',String(completedCount));
 }
const voiceAudio=new Audio();
voiceAudio.preload='auto';
voiceAudio.setAttribute('playsinline','');
function audioKey(value){
 const text=String(value||'').normalize('NFC').trim().replace(/\s+/g,' ');
 let hash=0xcbf29ce484222325n;
 for(const byte of new TextEncoder().encode(text)){hash^=BigInt(byte);hash=BigInt.asUintN(64,hash*0x100000001b3n)}
 return hash.toString(16).padStart(16,'0');
}
function speak(t){
 const text=String(t||'').normalize('NFC').trim().replace(/\s+/g,' ');
 if(!text)return;
 const url='./audio/'+audioKey(text)+'.mp3';
 try{
  voiceAudio.pause();
  voiceAudio.currentTime=0;
  voiceAudio.src=url;
  $('#feedback').textContent='Odtwarzam polskie nagranie…';
  const playback=voiceAudio.play();
  if(playback&&typeof playback.catch==='function')playback.catch(()=>{$('#feedback').textContent='Nie udało się odtworzyć nagrania. Sprawdź połączenie z internetem i głośność telefonu.'});
 }catch(e){$('#feedback').textContent='Nie udało się uruchomić nagrania audio.'}
}
voiceAudio.addEventListener('ended',()=>{$('#feedback').textContent='Odtwarzanie zakończone.'});
voiceAudio.addEventListener('error',()=>{$('#feedback').textContent='Brak pliku dźwiękowego dla tego tekstu. Odśwież aplikację i spróbuj ponownie.'});
const DIFFICULTIES={
 guided:{name:'Początkujący',description:'Poziom początkujący: prowadź palec od pomarańczowego znacznika zgodnie ze strzałkami.'},
 outline:{name:'Średni',description:'Poziom średni: korzystaj z konturu i delikatnego śladu litery. Kierunek ruchu wybierasz samodzielnie.'},
 memory:{name:'Zaawansowany',description:'Poziom zaawansowany: napisz literę z pamięci. Na polu nie ma konturu ani podpowiedzi.'}
};
function setDifficulty(level){
 if(!DIFFICULTIES[level])return;
 state.difficulty=level;
 localStorage.setItem('literkowo.difficulty',level);
 document.querySelectorAll('[data-difficulty]').forEach(button=>{
  const selected=button.dataset.difficulty===level;
  button.classList.toggle('selected',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
 const description=$('#difficultyDescription');
 if(description)description.textContent=DIFFICULTIES[level].description;
 if(state.letter)draw();
}
document.querySelectorAll('[data-difficulty]').forEach(button=>{
 button.addEventListener('click',()=>setDifficulty(button.dataset.difficulty));
});
function syncLetterCase(){
 document.querySelectorAll('[data-letter-case]').forEach(button=>{
  const selected=button.dataset.letterCase===state.letterCase;
  button.classList.toggle('selected',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
 const description=$('#letterCaseDescription');
 if(description)description.textContent=state.letterCase==='lower'?'Wybrano małe litery drukowane.':'Wybrano wielkie litery drukowane.';
}
function setLetterCase(letterCase){
 if(!['upper','lower'].includes(letterCase))return;
 state.letterCase=letterCase;
 localStorage.setItem('literkowo.letterCase',letterCase);
 syncLetterCase();
 if(!$('#home').hidden)renderHome();
}
document.querySelectorAll('[data-letter-case]').forEach(button=>button.addEventListener('click',()=>setLetterCase(button.dataset.letterCase)));
function renderHome(){
 $('#home').hidden=false;$('#practice').hidden=true;$('#letterGrid').innerHTML='';
 setDifficulty(state.difficulty);
 syncLetterCase();
 DATA.alphabet.forEach(ch=>{
  const display=state.letterCase==='lower'?ch.toLowerCase():ch;
  const done=state.completedCases.includes(ch+':'+state.letterCase);
  const b=document.createElement('button');b.className='letter-tile'+(done?' done':'');
  b.innerHTML='<span>'+display+'</span><small>'+(done?'Ukończona':'Ćwicz')+'</small>';
  b.addEventListener('click',()=>openLetter(ch));$('#letterGrid').append(b);
 });
 renderStats();
}
function openLetter(ch){
 const base=String(ch).toUpperCase();
 const display=state.letterCase==='lower'?base.toLowerCase():base;
 if(!LETTER_PATHS?.letters?.[display]||!LETTER_POINTS?.letters?.[display]){const intro=$('#home .intro p');if(intro)intro.textContent='Wzory liter nie zostały jeszcze załadowane. Odśwież stronę.';return;}
 state.baseLetter=base;state.letter=display;state.strokes=[];state.current=[];state.dotProgress=0;state.saved=false;$('#undo').disabled=true;
 $('#home').hidden=true;$('#practice').hidden=false;
 $('#letterTitle').textContent=display;
 $('#example').textContent='Przykładowe słowo: '+(DATA.examples[base]||base.toLowerCase());
 $('#guideList').innerHTML='';
 const template=templateFor(display);
 $('#guideList').hidden=state.difficulty==='memory';
 $('#guideHint').textContent=state.difficulty==='guided'
  ?'Pomarańczowy znacznik pokazuje, gdzie zacząć. Strzałki wskazują kierunek prowadzenia palca.'
  :state.difficulty==='outline'
   ?'Korzystaj z delikatnego konturu i śladu litery. Samodzielnie wybierz miejsce rozpoczęcia i kierunek.'
   :'Na ekranie nie ma wzoru. Spróbuj napisać literę z pamięci.';
 const guideOverrides={
  A:[
   'Ruch 1: zacznij na szczycie i poprowadź ukośną kreskę w dół po lewej stronie.',
   'Ruch 2: zacznij ponownie na szczycie i poprowadź drugą ukośną kreskę w dół po prawej stronie.',
   'Ruch 3: narysuj poprzeczną kreskę od lewej do prawej.'
  ],
  Ą:[
   'Ruch 1: od szczytu poprowadź lewą ukośną kreskę w dół.',
   'Ruch 2: od szczytu poprowadź prawą ukośną kreskę w dół.',
   'Ruch 3: narysuj poprzeczną kreskę od lewej do prawej.',
   'Ruch 4: dodaj ogonek przy prawej dolnej części litery.'
  ],
  B:[
   'Ruch 1: narysuj pionową kreskę od góry do dołu.',
   'Ruch 2: od góry poprowadź łuk górnej części w prawo i wróć do środka.',
   'Ruch 3: od środka poprowadź dolny łuk w prawo i zakończ na dole przy pionowej kresce.'
  ],
  M:[
   'Ruch 1: narysuj lewą pionową kreskę z góry na dół.',
   'Ruch 2: od górnej części lewej strony poprowadź ukośną kreskę do środkowego dołka.',
   'Ruch 3: od środkowego dołka poprowadź ukośną kreskę do góry po prawej.',
   'Ruch 4: narysuj prawą pionową kreskę z góry na dół.'
  ],
  N:[
   'Ruch 1: narysuj lewą pionową kreskę z góry na dół.',
   'Ruch 2: połącz dół lewej strony z górą prawej strony jedną ukośną kreską.',
   'Ruch 3: narysuj prawą pionową kreskę z góry na dół.'
  ],
  Ń:[
   'Ruch 1: narysuj lewą pionową kreskę z góry na dół.',
   'Ruch 2: poprowadź ukośną kreskę od dołu po lewej do góry po prawej.',
   'Ruch 3: narysuj prawą pionową kreskę z góry na dół.',
   'Ruch 4: dodaj kreskę nad literą.'
  ],
  Ł:[
   'Ruch 1: narysuj pionową kreskę z góry na dół.',
   'Ruch 2: dodaj dolną poziomą kreskę.',
   'Ruch 3: narysuj ukośną kreskę przechodzącą przez literę.'
  ],
  Ę:[
   'Ruch 1: narysuj pionową kreskę z góry na dół.',
   'Ruch 2: dodaj górną poziomą kreskę.',
   'Ruch 3: dodaj środkową poziomą kreskę.',
   'Ruch 4: dodaj dolną poziomą kreskę.',
   'Ruch 5: dorysuj ogonek przy prawej dolnej części litery.'
  ],
  Z:[
   'Ruch 1: jednym ciągłym ruchem narysuj górną kreskę, ukośną część i dolną kreskę.'
  ],
  Ź:[
   'Ruch 1: jednym ruchem narysuj kształt litery Z.',
   'Ruch 2: dodaj kreskę nad literą.'
  ],
  Ż:[
   'Ruch 1: jednym ruchem narysuj kształt litery Z.',
   'Ruch 2: dodaj kropkę nad literą.'
  ]
 };
 const mediumAsteps=['Ruch 1: jednym ciągłym ruchem narysuj obie ukośne kreski: zacznij na dole po lewej, poprowadź palec do szczytu, a następnie w dół po prawej ( /\\ ).','Ruch 2: narysuj poprzeczną kreskę od lewej do prawej.'];
 const steps=state.letterCase==='upper'&&base==='A'&&state.difficulty==='outline'
  ?mediumAsteps
  :(state.letterCase==='upper'?guideOverrides[base]:null)||template.map((stroke,i)=>isPressPoint(display,i)?'Dotknij miejsca, w którym należy postawić znak.':(state.difficulty==='guided'?'Zacznij przy pomarańczowym znaczniku i prowadź palec zgodnie ze strzałkami.':'Przyjrzyj się kształtowi i poprowadź palec wzdłuż litery.')+(isClosedStroke(display,i)?' Na końcu wróć do początku, aby zamknąć kształt.':''));
 steps.forEach((g,i)=>{const li=document.createElement('li');li.textContent=String(g).replace(/^Ruch [0-9]+: /,i===0?'Najpierw: ':'Następnie: ');$('#guideList').append(li)});
 const vowel='AĄEĘIOÓUY'.includes(base);
 const syllables=vowel?[display.toLowerCase(),'ma','me','mi','mo','mu']:['a','e','i','o','u','y'].map(x=>display.toLowerCase()+x);
 const wordList=DATA.words[base]||[DATA.examples[base]];
 fillChips('#syllables',syllables);fillChips('#words',wordList,true);
 $('#feedback').textContent=state.difficulty==='guided'
  ?'Zacznij przy pomarańczowym znaczniku. Podążaj za strzałkami. Po ukończeniu fragmentu podświetli się następny.'
  :state.difficulty==='outline'
   ?'Napisz literę, korzystając z konturu. Samodzielnie wybierz miejsce rozpoczęcia i kierunek.'
   :'Napisz literę z pamięci. Powodzenia!';
 $('#save').disabled=true;draw();
 speak('Litera '+display);
}
function fillChips(selector,items,isWord=false){const el=$(selector);el.innerHTML='';if(isWord){const select=$('#selectedWord');select.innerHTML='<option value="">Wybierz wyraz…</option>';items.forEach(item=>{const option=document.createElement('option');option.value=item;option.textContent=item;select.append(option)})}items.forEach(item=>{const b=document.createElement('button');b.className='chip';b.textContent=item;b.addEventListener('click',()=>{speak(item);if(isWord){$('#selectedWord').value=item;$('#markWord').hidden=false}});el.append(b)})}

function drawDirectionArrow(ctx,points,active,isClosed){
 if(!active||points.length<2)return;
 const path=points.slice();
 if(isClosed)path.push(points[0]);
 const lengths=[0];
 for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+dist(path[i-1],path[i]));
 const total=lengths.at(-1);
 if(total<24)return;
 // Kilka dużych grotów pokazuje kierunek bez konieczności odczytywania numerów.
 for(const fraction of [0.34,0.68]){
  const target=total*fraction;
  let segment=1;
  while(segment<lengths.length-1&&lengths[segment]<target)segment++;
  const span=Math.max(.001,lengths[segment]-lengths[segment-1]);
  const t=Math.max(0,Math.min(1,(target-lengths[segment-1])/span));
  const a=path[segment-1],b=path[segment];
  const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  const angle=Math.atan2(b.y-a.y,b.x-a.x);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(8,0);
  ctx.lineTo(-5,-6);
  ctx.lineTo(-2,0);
  ctx.lineTo(-5,6);
  ctx.closePath();
  ctx.fillStyle='#e87524';
  ctx.fill();
  ctx.restore();
 }
}
function drawStartMarker(ctx,points,active,completed){
 if(!active||!points.length)return;
 const p=points[0],next=points[1]||points[0];
 const angle=Math.atan2(next.y-p.y,next.x-p.x);
 ctx.save();
 ctx.beginPath();
 ctx.arc(p.x,p.y,14,0,Math.PI*2);
 ctx.fillStyle='#fff';
 ctx.fill();
 ctx.lineWidth=3;
 ctx.strokeStyle='#e87524';
 ctx.stroke();
 ctx.translate(p.x,p.y);
 ctx.rotate(angle);
 ctx.beginPath();
 ctx.moveTo(6,0);
 ctx.lineTo(-4,-5);
 ctx.lineTo(-4,5);
 ctx.closePath();
 ctx.fillStyle='#e87524';
 ctx.fill();
 ctx.restore();
}

function draw(){
 const canvas=$('#drawing');
 const rect=canvas.getBoundingClientRect();
 const dpr=Math.max(1,window.devicePixelRatio||1);
 canvas.width=Math.round(rect.width*dpr);
 canvas.height=Math.round(rect.height*dpr);
 const ctx=canvas.getContext('2d');
 ctx.setTransform(dpr,0,0,dpr,0,0);
 state.size={w:rect.width,h:rect.height};
 ctx.clearRect(0,0,rect.width,rect.height);
 ctx.fillStyle='#fff';
 ctx.fillRect(0,0,rect.width,rect.height);
 const model=LETTER_PATHS?.letters?.[state.letter];
 const transform=letterTransform(state.letter,rect.width,rect.height);
 if(!model||!transform||!LETTER_POINTS?.letters?.[state.letter])return;

 const template=templateFor(state.letter);
 const rendered=template.map((stroke,i)=>strokePath(state.letter,i,stroke).map(p=>({x:p.x*rect.width,y:p.y*rect.height})));

 // Wzór tła: pełny kontur z danych wektorowych, a dla małych liter
 // (które mają zapisane linie prowadzące zamiast gotowego outline) sylwetka
 // z tych samych ścieżek, z zaokrąglonymi końcami i łączeniami.
 let outlineRendered=false;
 if(state.difficulty!=='memory' && model.outline && typeof Path2D!=='undefined'){
  try{
   ctx.save();
   ctx.translate(transform.offsetX-transform.frameX*transform.scale,transform.offsetY-transform.frameY*transform.scale);
   ctx.scale(transform.scale,transform.scale);
   ctx.fillStyle='rgba(77,83,170,.10)';
   ctx.fill(new Path2D(model.outline),'evenodd');
   ctx.restore();
   outlineRendered=true;
  }catch(e){ctx.restore();}
 }
 if(state.difficulty!=='memory' && !outlineRendered && model.handwriting){
  const silhouetteWidth=Math.max(14,transform.scale*.052);
  ctx.save();
  ctx.strokeStyle='rgba(77,83,170,.14)';
  ctx.fillStyle='rgba(77,83,170,.14)';
  ctx.lineWidth=silhouetteWidth;
  ctx.lineCap='round';
  ctx.lineJoin='round';
  rendered.forEach(points=>{
   if(!points.length)return;
   ctx.beginPath();
   if(points.length===1){
    ctx.arc(points[0].x,points[0].y,silhouetteWidth*.36,0,Math.PI*2);
    ctx.fill();
    return;
   }
   points.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
   ctx.stroke();
  });
  ctx.restore();
 }
 rendered.forEach((points,i)=>{
  if(points.length<1)return;
  // Kropki nad i/j i pojedyncze znaczniki diakrytyczne mają wyraźny cel dotykowy.
  if(points.length===1&&state.difficulty!=='memory'){
   const p=points[0];
   ctx.save();
   ctx.beginPath();
   ctx.arc(p.x,p.y,10,0,Math.PI*2);
   ctx.fillStyle=i<state.strokes.length?'rgba(42,150,105,.22)':'rgba(232,117,36,.16)';
   ctx.fill();
   ctx.lineWidth=2;
   ctx.strokeStyle=i<state.strokes.length?'#2a9669':'#e87524';
   ctx.stroke();
   ctx.restore();
  }
  const completed=i<state.strokes.length;
  const active=i===state.strokes.length;

  // Aktywny fragment jest wyraźny, pozostałe fragmenty są tylko podpowiedzią kształtu.
  if(state.difficulty!=='memory' && points.length>1){
   ctx.beginPath();
   points.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
   if(isClosedStroke(state.letter,i))ctx.lineTo(points[0].x,points[0].y);
   ctx.setLineDash(model.handwriting?[1,5]:[2,6]);
   ctx.strokeStyle=completed?'rgba(42,150,105,.34)':active?'rgba(89,84,166,.34)':'rgba(89,84,166,.18)';
   ctx.lineWidth=model.handwriting?4:2;
   ctx.lineCap='round';
   ctx.lineJoin='round';
   ctx.stroke();
   ctx.setLineDash([]);
  }
  if(state.difficulty==='guided'){
   drawDirectionArrow(ctx,points,active,isClosedStroke(state.letter,i));
   // Początek pokazujemy tylko dla aktualnie ćwiczonego fragmentu.
   drawStartMarker(ctx,points,active,completed);
  }
 });

 // Ślad dziecka jest rysowany nad punktami.
 [...state.strokes,state.current].forEach(points=>{
  if(!points.length)return;
  ctx.beginPath();
  points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
  ctx.strokeStyle='#e87524';
  ctx.lineWidth=7;
  ctx.lineCap='round';
  ctx.lineJoin='round';
  ctx.stroke();
 });
}
function point(e){const r=$('#drawing').getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
const canvas=$('#drawing');
let activePointer=null;
canvas.addEventListener('pointerdown',e=>{if(!state.letter||e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();activePointer=e.pointerId;try{canvas.setPointerCapture(e.pointerId)}catch{}state.current=[point(e)];state.dotProgress=0;state.saved=false;$('#save').disabled=true;refreshDotProgress();draw()},{passive:false});
canvas.addEventListener('pointermove',e=>{if(activePointer!==e.pointerId||!state.current.length)return;e.preventDefault();state.current.push(point(e));refreshDotProgress();draw()},{passive:false});
function finishStroke(e){if(e&&activePointer!==e.pointerId)return;activePointer=null;if(state.current.length){state.strokes.push(state.current);state.current=[];state.dotProgress=0;$('#undo').disabled=false;draw();evaluate()}}
function cancelStroke(e){if(e&&activePointer!==e.pointerId)return;activePointer=null;state.current=[];state.dotProgress=0;draw();$('#feedback').textContent='Ruch przerwany. Spróbuj ponownie.'}
canvas.addEventListener('pointerup',finishStroke);canvas.addEventListener('pointercancel',cancelStroke);
// iOS Safari/PWA: zablokuj przewijanie i gesty strony podczas aktywnego rysowania.
// iOS Safari/PWA: blokuj przewijanie całej strony w trakcie rysowania, także gdy
// Safari przekazuje zdarzenie do elementu nadrzędnego zamiast bezpośrednio do canvas.
document.addEventListener('touchmove',event=>{if(activePointer!==null)event.preventDefault()},{passive:false,capture:true});
document.addEventListener('touchend',event=>{if(activePointer!==null)event.preventDefault()},{passive:false,capture:true});
document.addEventListener('gesturestart',event=>{if(activePointer!==null)event.preventDefault()},{passive:false});
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function resample(points,count=32){if(points.length<2)return points;const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i-1],points[i]));const total=lengths.at(-1);if(!total)return Array(count).fill(points[0]);const out=[];let seg=1;for(let i=0;i<count;i++){const target=total*i/(count-1);while(seg<lengths.length-1&&lengths[seg]<target)seg++;const span=Math.max(lengths[seg]-lengths[seg-1],.000001),t=Math.min(1,Math.max(0,(target-lengths[seg-1])/span));out.push({x:points[seg-1].x+(points[seg].x-points[seg-1].x)*t,y:points[seg-1].y+(points[seg].y-points[seg-1].y)*t})}return out}
function pointToSegmentDistance(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 if(!len)return dist(p,a);
 const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/len));
 return dist(p,{x:a.x+t*dx,y:a.y+t*dy});
}
function pathDistance(points,path){
 let total=0;
 for(const p of points){
  let nearest=Infinity;
  for(let i=1;i<path.length;i++)nearest=Math.min(nearest,pointToSegmentDistance(p,path[i-1],path[i]));
  total+=nearest;
 }
 return total/Math.max(1,points.length);
}
function resampleBySpacing(points,spacing=4){
 if(points.length<2)return points.slice();
 const lengths=[0];
 for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i-1],points[i]));
 const total=lengths.at(-1);
 if(total<.001)return points.slice(0,1);
 const result=[];
 let seg=1;
 for(let target=0;target<total;target+=spacing){
  while(seg<lengths.length-1&&lengths[seg]<target)seg++;
  const span=Math.max(.0001,lengths[seg]-lengths[seg-1]);
  const t=Math.max(0,Math.min(1,(target-lengths[seg-1])/span));
  result.push({
   x:points[seg-1].x+(points[seg].x-points[seg-1].x)*t,
   y:points[seg-1].y+(points[seg].y-points[seg-1].y)*t
  });
 }
 result.push(points[points.length-1]);
 return result;
}
function expectedDots(letter,index){
 const stroke=templateFor(letter)[index]||[];
 const points=strokePath(letter,index,stroke).map(p=>({x:p.x*state.size.w,y:p.y*state.size.h}));
 if(isClosedStroke(letter,index)&&points.length>1)points.push({...points[0]});
 return points;
}
function refreshDotProgress(){
 if(!state.letter||!state.current.length)return;
 const expected=expectedDots(state.letter,state.strokes.length);
 if(!expected.length){state.dotProgress=0;return;}
 const tolerance=Math.max(14,Math.min(20,Math.min(state.size.w,state.size.h)*.055));
 if(expected.length===1){
  state.dotProgress=state.current.some(p=>dist(p,expected[0])<=tolerance)?1:0;
  return;
 }
 const trace=resampleBySpacing(state.current,4);
 let cursor=0,count=0;
 for(const dot of expected){
  let nearest=Infinity,nearestIndex=-1;
  for(let i=cursor;i<trace.length;i++){
   const d=dist(trace[i],dot);
   if(d<nearest){nearest=d;nearestIndex=i;}
  }
  if(nearestIndex>=0&&nearest<=tolerance){
   count++;
   cursor=Math.min(trace.length-1,nearestIndex+1);
  }else break;
 }
 state.dotProgress=count;
}
function scoringTolerance(){return Math.max(14,Math.min(20,Math.min(state.size.w,state.size.h)*.055))}
function strokeScore(user,expected){return window.LiterkowoScoring.strokeScore(user,expected,scoringTolerance())}
function outlineStrokeScore(user,expected,letter,index){return window.LiterkowoScoring.outlineStrokeScore(user,expected,{tolerance:scoringTolerance(),closed:isClosedStroke(letter,index)})}
function evaluate(){
 const template=templateFor(state.letter);
 const count=state.strokes.length;
 if(count>template.length){rejectStroke('Za dużo ruchów. Wyczyść pole i spróbuj ponownie.');return}
 const index=count-1;
 if(index<0)return;
 const expected=expectedDots(state.letter,index);
 const result=state.difficulty==='outline'
  ?outlineStrokeScore(state.strokes[index],expected,state.letter,index)
  :strokeScore(state.strokes[index],expected);
 if(!result.pass){
  const guided=state.difficulty==='guided';
  rejectStroke(result.total===1?(guided?'Dotknij pomarańczowego znacznika.':'Dotknij miejsca, w którym należy postawić znak.'):(guided?'Spróbuj ponownie. Zacznij przy pomarańczowym znaczniku i podążaj za strzałkami.':'Spróbuj ponownie. Poprowadź palec wzdłuż kształtu litery.'));
  return;
 }
 if(count<template.length){
  $('#feedback').textContent=state.difficulty==='guided'?'Dobrze! Teraz wykonaj kolejny fragment litery.':'Dobrze! Spróbuj wykonać kolejny fragment.';
  return;
 }
 $('#feedback').textContent='Świetnie! Wszystkie punkty zostały połączone we właściwej kolejności.';
 $('#save').disabled=false;
}
function rejectStroke(message){state.strokes.pop();state.current=[];state.saved=false;$('#save').disabled=true;$('#undo').disabled=!state.strokes.length;$('#feedback').textContent=message+' Etapy zaliczone wcześniej pozostają zapisane.';draw();}
$('#undo').addEventListener('click',()=>{if(!state.strokes.length)return;state.strokes=window.LiterkowoScoring.undoLastStroke(state.strokes);state.current=[];state.dotProgress=0;state.saved=false;$('#save').disabled=true;$('#undo').disabled=!state.strokes.length;$('#feedback').textContent='Cofnięto ostatni ruch. Możesz wykonać go ponownie.';draw()});
$('#clear').addEventListener('click',()=>{state.strokes=[];state.current=[];state.dotProgress=0;state.saved=false;$('#undo').disabled=true;$('#save').disabled=true;$('#feedback').textContent='Wyczyść pole. Zacznij od pierwszego ruchu.';draw()});
function saveCurrentLetter(){
  if($('#save').disabled)return false;
  const completionKey=state.baseLetter+':'+state.letterCase;
  if(!state.completedCases.includes(completionKey)){
   state.completedCases.push(completionKey);
   if(state.letterCase==='upper'&&!state.completed.includes(state.baseLetter))state.completed.push(state.baseLetter);
   state.stars++;
  }
  state.saved=true;persist();$('#feedback').textContent='Ćwiczenie zapisane. Brawo!';$('#save').disabled=true;
  return true;
 }
 $('#save').addEventListener('click',saveCurrentLetter);
 $('#nextLetter').addEventListener('click',()=>{
  // Jeżeli wszystkie ruchy zostały poprawnie wykonane, zapisz literę automatycznie.
  // W przeciwnym razie przejdź dalej bez zaliczania jej — to bezpieczne pominięcie.
  saveCurrentLetter();
  const index=DATA.alphabet.indexOf(state.baseLetter);
  if(index>=0&&index<DATA.alphabet.length-1)openLetter(DATA.alphabet[index+1]);
  else renderHome();
 });
$('#speakLetter').addEventListener('click',()=>speak('Litera '+(state.letter||'')));
$('#readGuide').addEventListener('click',()=>speak('Jak napisać literę '+(state.letter||'')+'. '+Array.from($('#guideList').querySelectorAll('li')).map(li=>li.textContent).join('. ')));
$('#back').addEventListener('click',renderHome);
$('#reset').addEventListener('click',()=>{if(confirm('Czy na pewno wyzerować wszystkie postępy?')){state.completed=[];state.completedCases=[];state.words=[];state.stars=0;persist();renderHome()}});
$('#selectedWord').addEventListener('change',()=>{$('#markWord').hidden=!$('#selectedWord').value});
$('#markWord').addEventListener('click',()=>{const w=$('#selectedWord').value;if(w&&!state.words.includes(w)){state.words.push(w);state.stars++;persist()}$('#markWord').hidden=true;$('#feedback').textContent='Brawo! Wyraz zapisany.'});
window.addEventListener('resize',()=>{if(state.letter)draw()});
if('serviceWorker' in navigator && location.protocol!=='file:')window.addEventListener('load',async()=>{try{const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await reg.update();}catch(e){console.warn('PWA update unavailable',e)}});
async function initializeLetterData(){
 try{
  const [pathResponse,pointResponse]=await Promise.all([
   fetch('./letter-paths.json?v=34'),
   fetch('./letter-points.json?v=34')
  ]);
  if(!pathResponse.ok||!pointResponse.ok)throw new Error('Nie udało się pobrać zestawu liter i punktów.');
  const pathData=await pathResponse.json();
  const pointData=await pointResponse.json();
  const missing=DATA.alphabet.flatMap(ch=>['upper','lower'].filter(letterCase=>{
   const key=letterCase==='lower'?ch.toLowerCase():ch;
   const paths=pathData.letters?.[key]?.strokes||[];
   const dots=pointData.letters?.[key]?.strokes||[];
   return !paths.length||paths.length!==dots.length||dots.some(s=>!Array.isArray(s.dots)||s.dots.length<(s.press?1:2));
  }).map(letterCase=>ch+':'+letterCase));
  if(missing.length)throw new Error('Niekompletne opunktowanie liter: '+missing.join(', '));
  LETTER_PATHS=pathData;
  LETTER_POINTS=pointData;
  renderHome();
  const requested=new URLSearchParams(window.location.search).get('letter');
  if(requested&&DATA.alphabet.includes(requested.toUpperCase()))openLetter(requested.toUpperCase());
 }catch(error){
  console.error('Nie udało się wczytać systemu punktów liter',error);
  renderHome();
  const intro=$('#home .intro p');
  if(intro)intro.textContent='Nie udało się załadować systemu punktów liter. Odśwież stronę po zakończeniu publikacji.';
 }
}
initializeLetterData();
