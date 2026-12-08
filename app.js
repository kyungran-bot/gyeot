(() => {
'use strict';
if('scrollRestoration' in history) history.scrollRestoration='manual';
let liveMap=null, disposeGoodsReviews=null;
let room3D=null, room3DToken=0, petExpressionTimer=null;
const happyBoriImage=new Image();happyBoriImage.src='assets/bori-simplified-happy.png';
function advancePetEnergy() {
 state.energy = state.energy >= 100 ? 80 : state.energy + 1;
 write('energy',state.energy);
}
function showPetHeart(stage) {
 const heart=document.createElement('span');
 heart.className='heart';
 heart.textContent='♥';
 heart.setAttribute('aria-hidden','true');
 stage.append(heart);
 setTimeout(()=>heart.remove(),1000);
}
function showHappyBori(){
 clearTimeout(petExpressionTimer);
 const pet=document.querySelector('.pet, .bori-model .room-cat');
 if(!pet)return;
 const host=pet.closest('.bori-model');
 pet.src='assets/bori-simplified-happy.png';
 pet.alt='쓰다듬기를 좋아하며 눈을 감은 보리';
 host?.classList.add('show-happy-png');
 petExpressionTimer=setTimeout(()=>{
  if(!pet.isConnected)return;
  pet.src='assets/bori-simplified.png';pet.alt=host?'방석 위의 보리':'하얀 고양이 보리';
  host?.classList.remove('show-happy-png');petExpressionTimer=null;
 },2500);
}

const D=window.GYEOT_DATA, $=s=>document.querySelector(s), A='assets/';
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('gyeot:'+key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem('gyeot:'+key,JSON.stringify(value));return true}catch{toast('저장 공간이 부족해요. 첨부 사진을 줄여주세요.');return false}};
const state={energy:read('energy',88),checks:read('checks',[]),saved:read('saved',[]),records:read('records',[]),form:read('draft',{diseases:['건강검진','신장수치 검사'],hospital:'연희동물병원',memo:'',until:'2026-11-30',times:'2',meal:'식후',minutes:'30',photos:[]}),filter:read('filter',{sort:'가까운 순',budget:1000000,services:[]}),newsTab:'추천',toy:false,angle:0,mapZoom:1,modalReturn:null};
const paths={home:'M3 11 12 3l9 8v10h-6v-7H9v7H3Z',record:'M6 3h13v18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm1 0v18m5-13h3m-3 4h3',prepare:'M8 4H5v17h14V4h-3M8 2h8v5H8Zm0 11 3 3 5-5',together:'M8 14c-4 0-5 7-1 7h10c4 0 3-7-1-7l-4-3Zm-3-4a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm5-5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm5 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm5 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',my:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2Z',back:'m15 4-8 8 8 8',chevron:'m9 5 7 7-7 7',bell:'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4Zm5 4h4',sound:'M4 10v4m4-7v10m4-14v18m4-14v10m4-7v4',memo:'M5 3h14v12l-6 6H5Zm3 5h8m-8 4h5m0 9v-6h6',hospital:'M8 7V3h8v4M3 7h18v14H3Zm9 4v6m-3-3h6',camera:'M3 7h5l2-3h4l2 3h5v14H3Zm13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',heart:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z',gift:'M3 9h18v12H3Zm-1-4h20v4H2Zm10 0v16M12 5C5 6 4-2 9 1Zm0 0c7 1 8-7 3-4Z',check:'m5 12 4 4L20 5',close:'m5 5 14 14M5 19 19 5',pin:'M12 22S3 13 3 9a9 9 0 0 1 18 0c0 4-9 13-9 13Zm3-13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',bookmark:'M5 3h14v19l-7-5-7 5Z',share:'M12 16V2m-5 5 5-5 5 5M5 10H2v12h20V10h-3',plus:'M12 4v16M4 12h16',more:'M4 12h.1m7.9 0h.1m7.9 0h.1',edit:'m4 16-1 5 5-1L21 7l-4-4Zm10-10 4 4',rotate:'M3 12a9 9 0 1 0 3-7M3 2v6h6'};
const icon=(name)=>window.GYEOT_FIGMA_ICONS[name]||`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.heart}"/></svg>`;
const img=(file,alt='',cls='')=>`<img src="${A+file}" alt="${safe(alt)}" class="${cls}" loading="lazy">`;
const link=(route,label,cls='btn')=>`<a href="#/${route}" class="${cls}">${label}</a>`;
const action=(name,label,cls='btn',extra='')=>`<button type="button" data-action="${name}" class="${cls}" ${extra}>${label}</button>`;
const money=n=>new Intl.NumberFormat('ko-KR').format(n)+'원';
const route=()=>location.hash.replace(/^#\/?/,'').split('?')[0]||'home';
function go(to){if(route()===to)render();else location.hash='/'+to}
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>t.classList.remove('visible'),3000)}
function modal(html,className=''){const d=$('#dialog');d.className=className;state.modalReturn=document.activeElement;d.innerHTML=action('close',icon('close'),'icon-btn close','aria-label="닫기"')+html;if(!d.open)d.showModal()}
function closeModal(){const d=$('#dialog');d.close();state.modalReturn?.focus?.()}
function header(title,{back='home',root=false,more=false}={}){$('#header').innerHTML=root?`${img('avatar.png','프로필','avatar')}<h1>${title}</h1>${action('notifications',icon('bell'),'icon-btn','aria-label="알림"')}`:`<a href="#/${back}" class="icon-btn" aria-label="뒤로가기">${icon('back')}</a><h1 class="page-title">${title}</h1>${more?action('record-menu',icon('more'),'icon-btn','aria-label="추가 메뉴"'):''}`;}
function nav(active){$('#navigation').innerHTML=`<a href="#/home" class="brand" aria-label="곁 홈">gyeot</a>`+[['together','Together'],['record','Record'],['home','Home'],['prepare','Prepare'],['my','My']].map(([r,t])=>`<a href="#/${r}" class="nav-item ${active===r?'active':''}" ${active===r?'aria-current="page"':''}>${icon(r)}<span class="nav-label">${t}</span></a>`).join('')}
function gauge(){const theta=Math.PI*state.energy/100,x=143-143*Math.cos(theta)-1.5,y=143-143*Math.sin(theta)+.15;return `<svg class="energy-arc" viewBox="0 0 286 160" role="img" aria-label="오늘의 에너지 ${state.energy}퍼센트"><path d="M0 143A143 143 0 0 1 286 143" fill="none" stroke="#E1DFE6" stroke-width="3"/><path class="energy-progress" d="M0 143A143 143 0 0 1 286 143" fill="none" stroke="#AED3FE" stroke-width="5" pathLength="100" stroke-dasharray="${state.energy} 100" stroke-linecap="round"/><g class="energy-marker-position" transform="translate(${x} ${y})" data-node-id="451:14124"><g class="energy-marker-breathe"><circle class="energy-glow-halo" r="7.5" fill="#AED3FE"/><circle r="5.5" fill="#AED3FE"/><circle class="energy-glow-core" r="3.5" fill="white"/></g></g></svg>`}
function room(){return `<section class="room panel" aria-label="보리의 방"><div class="room-blur" aria-hidden="true"><i></i><i></i><i></i><i></i></div><img class="room-dots" src="assets/figma-room-dots.svg" alt="" aria-hidden="true">${link('room',`<span>Bori’s Room Tour</span>${icon('roomArrow')}`,'room-title')}<div id="room-menu" class="room-menu" hidden></div>${gauge()}<img class="pet-shadow" src="assets/bori-simplified.png" alt="" aria-hidden="true">${img('bori-simplified.png','하얀 고양이 보리','pet')}<div id="toy-slot">${state.toy?img('bori-mouse-toy.png','보리의 회색 생쥐 장난감','toy home-mouse-toy'):''}</div><div class="room-bottom"><div><div class="energy-value" id="energy">${state.energy}</div><div class="energy-label">Today’s Energy</div><small>쓰다듬기를 많이 할 수록 올라가요!</small></div><div class="round-actions">${action('toy',icon('toy')+'<span>애착물건</span>','round-action',`aria-pressed="${state.toy}"`)}${action('pet',icon('pet')+'<span>쓰다듬기</span>','round-action')}</div></div></section>`}
function home(){header('Hi,Bori',{root:true});return `<div class="home-layout">${room()}<div class="home-side"><h2 class="section-space">Quick Record</h2><div class="quick">${action('quick-sound',icon('sound')+'소리','')}${action('quick-memo',icon('memo')+'메모','')}<a href="#/hospital" class="quick-link">${icon('hospital')}<span>병원</span></a>${action('quick-photo',icon('camera')+'사진','')}</div><section class="panel today-panel"><h2>${link('news','Today’s Card','today-heading')}</h2><div class="today-grid">${action('memory',`${img('memory.jpeg','보리와 함께한 지난 순간')}<span>1년 전<br>오늘</span>${icon('play')}`,'today-tile memory')}<a href="#/article/farewell" class="today-tile dots"><span>오늘의<br>카드뉴스</span><span class="prepare-arrow" aria-hidden="true"></span><span class="home-news-art">${img('home-news-3d.png','카드뉴스')}</span></a></div></section></div></div>`}
function goodsReviewCarousel(){
 const reviews=[
  ['pendant','j***y님 - 1208','빗에 남은 털을 조금 담았어요. 산책하던 길에 같이 나가요.'],
  ['frame','m***n님 - 1203','책상에 앉으면 제일 먼저 눈을 맞추던 사진이 보여요.'],
  ['paw','s***a님 - 1127','말랑하던 발바닥 모양을 손끝으로 다시 따라가 봐요.']
 ];
 const cards=reviews.map(([id,buyerDate,body])=>{
  const product=D.products.find(item=>item.id===id);
  return link('goods/'+id,img('prepare-'+id+'.png','')+'<div><strong>'+product.name+'</strong><small class="review-purchase">['+buyerDate+']</small><p>'+body+'</p></div>','goods-review');
 }).join('');
 return `<section class="goods-reviews" aria-label="구매 후기"><div class="goods-reviews-bar"><h3>구매 후기</h3><div class="goods-review-controls"><button type="button" data-prev aria-label="이전 후기">‹</button><button type="button" data-play aria-label="자동 넘김 일시정지">Ⅱ</button><button type="button" data-next aria-label="다음 후기">›</button></div></div><div class="goods-review-track">${cards}</div></section>`;
}
function bindGoodsReviews(){
 const box=$('.goods-reviews');
 if(!box)return;
 const track=box.querySelector('.goods-review-track'), cards=[...track.children];
 const play=box.querySelector('[data-play]'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduced.matches, timer, touching=false;
 function updatePlay(){
  play.textContent=paused?'▷':'Ⅱ';
  play.setAttribute('aria-label',paused?'자동 넘김 재생':'자동 넘김 일시정지');
 }
 function move(step){
  const stride=cards[1].offsetLeft-cards[0].offsetLeft;
  const current=Math.round(track.scrollLeft/stride);
  const next=(current+step+cards.length)%cards.length;
  track.scrollTo({left:next*stride,behavior:reduced.matches?'instant':'smooth'});
 }
 function schedule(){
  clearTimeout(timer);
  if(!paused&&!touching&&!document.hidden&&box.isConnected){
   timer=setTimeout(()=>{move(1);schedule()},5000);
  }
 }
 play.onclick=()=>{paused=!paused;updatePlay();schedule()};
 box.querySelector('[data-prev]').onclick=()=>{move(-1);schedule()};
 box.querySelector('[data-next]').onclick=()=>{move(1);schedule()};
 track.onpointerdown=()=>{touching=true;clearTimeout(timer)};
 track.onpointerup=track.onpointercancel=track.onpointerleave=()=>{touching=false;schedule()};
 track.onscroll=schedule;
 track.onfocusin=()=>{paused=true;updatePlay();schedule()};
 document.addEventListener('visibilitychange',schedule);
 disposeGoodsReviews=()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',schedule)};
 updatePlay();schedule();
}

function prepare(){
 header('Prepare',{root:true});
 const arrow='<span class="prepare-arrow" aria-hidden="true"></span>';
 const guides=[
  ['guide','마지막<br>인사 가이드','legal'],
  ['checklist','장례<br>체크리스트','check'],
  ['options','내 근처<br>장례식장','place']
 ].map(([r,title,asset])=>link(r,title+img('prepare-guide-'+asset+'.png','')+arrow,'prepare-guide-tile')).join('');
 return `<div class="prepare-sections">
  <section class="prepare-guide"><h2>Funeral Guide</h2><p>장례에 대한 정보를 한 곳에 모았어요.</p>${img('prepare-flower.png','','prepare-flowers')}<div class="prepare-guide-grid">${guides}</div></section>
  <a href="#/checklist" class="prepare-sos"><h2>SOS Mode</h2>${arrow}</a>
  <section class="prepare-essentials"><h2>Essentials</h2><div class="prepare-tiles">
   ${action('quiz','오늘의<br>퀴즈'+img('prepare-quiz-icon.png','')+arrow,'prepare-quiz-tile')}
   ${link('article/farewell','오늘의<br>카드뉴스'+img('prepare-news-icon.png','')+arrow,'prepare-news-tile')}
  </div></section>
  <section class="prepare-goods"><a href="#/goods/pendant" class="prepare-goods-heading"><h2>Memorial Goods</h2>${arrow}</a>${goodsReviewCarousel()}</section>
 </div>`;
}
function hospital(){header('Hospital Record',{more:true});const f=state.form;return `<form id="hospital-form" class="content-narrow stack"><div><label class="sr-only" for="hospital-search">병명이나 병원명 검색</label><input id="hospital-search" type="search" placeholder="⌕  병명이나 병원명을 검색해 주세요" autocomplete="off"><div class="search-results" id="search-results"></div></div><section><div class="row"><h3>자주 기록하는 병명</h3><small>복수 선택</small></div><div class="scroll-fade"><div class="chips" id="disease-chips">${diseaseChips()}</div></div></section><div class="field"><span class="field-title">자주 가는 병원</span><label class="check-row"><input type="checkbox" id="hospital-choice" ${f.hospital?'checked':''}><strong id="hospital-name">${safe(f.hospital||'연희동물병원')}</strong><small style="margin-left:auto">최근 방문 11.20 ›</small></label></div><label class="field"><span class="field-title">기억해야 할 선생님 말씀</span><textarea id="memo" placeholder="주의할 증상, 다음 검사 일정 등을 적어주세요.">${safe(f.memo)}</textarea></label><div class="field"><span class="field-title">약은 언제까지, 몇 번 먹나요?</span><div class="med-chips" id="med-summary">${medicineSummary()}</div></div><div class="field"><div class="row between"><strong>사진 첨부</strong><small class="grow">선택 · 처방전이나 진료 사진</small><label class="upload" aria-label="사진 첨부">+<input type="file" accept="image/*" multiple id="photo-upload"></label></div><div class="photo-list" id="photos">${photoPreviews()}</div></div><div class="sticky-action form-bottom"><small>저장하면 Record 타임라인에 함께 남아요.</small><button type="submit" class="btn">저장하기</button></div></form>`}
function diseaseChips(){return [...new Set(['건강검진','결막염','신장수치 검사','감기',...state.form.diseases])].map(t=>action('disease',(state.form.diseases.includes(t)?'✓ ':'')+safe(t),'chip '+(state.form.diseases.includes(t)?'active':''),`data-value="${safe(t)}" aria-pressed="${state.form.diseases.includes(t)}"`)).join('')+action('custom-disease','+ 직접 입력','chip')}
function medicineSummary(){const f=state.form;return [f.until?`${Number(f.until.split('-')[1])}월 ${Number(f.until.split('-')[2])}일까지`:'기간 선택',`하루 ${f.times}회`,f.meal,`${f.minutes}분`].map(t=>action('medicine',safe(t),'')).join('')}
function photoPreviews(){return state.form.photos.map((src,i)=>`<div class="photo-entry"><img src="${src}" alt="진료 첨부 사진 ${i+1}">${action('remove-photo','×','',`data-index="${i}" aria-label="첨부 사진 ${i+1} 삭제"`)}</div>`).join('')}
function collectForm(){if($('#memo'))state.form.memo=$('#memo').value;if($('#hospital-choice'))state.form.hospital=$('#hospital-choice').checked?$('#hospital-name').textContent:'';return state.form}
function medicineDialog(){const f=state.form;modal(`<h2>복약 일정</h2><p class="muted dialog-center">처방받은 일정에 맞춰 기록해 주세요.</p><label>언제까지 먹나요?<input type="date" id="med-until" value="${f.until}"></label><div class="wheel-row" style="margin:20px 0">${[['times','하루 횟수',['1','2','3','4'],f.times,'회'],['meal','식사 기준',['식전','식후','식사와 무관'],f.meal,''],['minutes','간격',['0','15','30','60'],f.minutes,'분']].map(([id,label,values,current,suffix])=>`<div><div class="wheel-label">${label}</div><div class="wheel-column" id="wheel-${id}" role="listbox" aria-label="${label}">${values.map(v=>`<button type="button" role="option" aria-selected="${current===v}" class="wheel-option" data-wheel="${id}" data-value="${v}">${v+suffix}</button>`).join('')}</div></div>`).join('')}</div>${action('medicine-done','적용하기')}`);state.medDraft={...f};requestAnimationFrame(()=>document.querySelectorAll('.wheel-column').forEach(el=>{const sel=el.querySelector('[aria-selected=true]');el.scrollTop=sel.offsetTop-el.offsetTop-(el.clientHeight-sel.clientHeight)/2}));document.querySelectorAll('.wheel-column').forEach(el=>el.addEventListener('scroll',()=>{clearTimeout(el.scrollTimer);el.scrollTimer=setTimeout(()=>{const rect=el.getBoundingClientRect(),cy=rect.top+rect.height/2;let closest=[...el.children].sort((a,b)=>Math.abs(a.getBoundingClientRect().top+20-cy)-Math.abs(b.getBoundingClientRect().top+20-cy))[0];selectWheel(closest,false)},100)}))}
function selectWheel(el,scroll=true){if(!el)return;state.medDraft[el.dataset.wheel]=el.dataset.value;[...el.parentNode.children].forEach(n=>n.setAttribute('aria-selected',String(n===el)));if(scroll)el.scrollIntoView({block:'center',behavior:'smooth'})}
function confirmSave(){collectForm();if(!state.form.hospital&&!state.form.memo&&!state.form.diseases.length){toast('병명, 병원 또는 메모를 입력해 주세요.');return}modal(`<div class="hospital-popup"><h2>이대로 저장할까요?</h2><p>병원 기록이 Record 타임라인에 남아요.</p><div class="button-row">${action('close','돌아가기','btn secondary')}${action('save-record','저장하기')}</div></div>`,'hospital-record-dialog')}
function recordCategory(record){
 return record.kind==='병원 기록'?'병원':record.kind==='편지'?'특별한 날':'일상';
}
const timelineChips=['전체','일상','병원','특별한 날'];
const albumChips=['날짜별','장소별','애착 물건','소리 앨범'];
const importChips=['갤러리 자동 인식','웹 · 클라우드','가족에게 받기'];
function detailChips(labels,selected,handler){
 return '<div class="record-hub-chips">'+labels.map(label=>action(handler,label,'record-hub-chip','data-value="'+label+'" aria-pressed="'+(selected===label)+'"')).join('')+'</div>';
}
function detailPage(title,body,warm=false){
 header(title,{back:'record'});
 return '<div class="record-hub record-detail"><section class="'+(warm?'record-hub-memory':'')+'">'+body+'</section></div>';
}
function recordArticle(r){return `<article class="panel"><div class="row between"><strong>${safe(r.kind||'병원 기록')}</strong><small>${new Date(r.created).toLocaleDateString('ko-KR')}</small></div><h3 style="margin-top:12px">${safe(r.hospital||r.title||'보리의 하루')}</h3><p>${(r.diseases||[]).map(safe).join(' · ')}</p><p style="white-space:pre-line">${safe(r.memo)}</p>${r.until?`<p class="hint">${safe(r.until)}까지 · 하루 ${safe(r.times)}회 · ${safe(r.meal)} ${safe(r.minutes)}분</p>`:''}<div class="photo-list">${(r.photos||[]).map(s=>`<img src="${s}" alt="기록 사진">`).join('')}</div>${r.audio?`<audio controls src="${r.audio}" style="width:100%;margin-top:12px"></audio>`:''}<div class="row section-space">${r.kind==='병원 기록'?action('edit-record','수정하기','text-btn',`data-value="${r.id}"`):''}${action('delete-record','삭제','text-btn',`data-value="${r.id}"`)}</div></article>`}
function timeline(){
 const filter=state.recordFilter||'전체';
 const records=state.records.slice().reverse().filter(r=>filter==='전체'||recordCategory(r)===filter);
 let list=records.map(recordArticle).join('');
 if(!state.records.length&&['일상','전체'].includes(filter)){
  list='<h3>2026. 11. 25</h3>'+[['햇살 아래서 꾸벅꾸벅','일상 · 사진 3장 · 오후 2:30'],['보리의 골골송','일상 · 소리 00:18 · 오전 11:20']].map(([title,info])=>'<article class="record-entry"><h3>'+title+'</h3><p>'+info+'</p></article>').join('');
 }
 return detailPage('Timeline',detailChips(timelineChips,filter,'record-filter')+(list||'<p>아직 이 분류의 기록이 없어요.</p>')+action('record-add','새 기록 추가','detail-action'));
}
function albumPage(){
 const selected=state.albumFilter||albumChips[0],sounds=selected==='소리 앨범';
 const groups=new Map();
 for(const r of state.records.slice().reverse()){
  if(sounds?!r.audio:!r.photos?.length)continue;
  if(selected==='애착 물건'&&!r.favoriteItem&&!r.tags?.includes('애착 물건'))continue;
  const key=selected==='장소별'?(r.location||r.hospital||'장소 미지정'):selected==='날짜별'?new Date(r.created).toLocaleDateString('ko-KR'):selected;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(sounds?'<p>'+safe(r.title||'보리의 소리')+'</p><audio controls src="'+safe(r.audio)+'"></audio>':r.photos.map(src=>'<img src="'+safe(src)+'" alt="'+safe(r.title||'기록 사진')+'">').join(''));
 }
 const list=[...groups].map(([label,items])=>'<article class="record-entry"><h3>'+safe(label)+'</h3><div class="'+(sounds?'record-sounds':'photo-list')+'">'+items.join('')+'</div></article>').join('');
 return detailPage('Albums',detailChips(albumChips,selected,'album-filter')+(list||'<p>아직 이 앨범에 모아둔 '+(sounds?'소리가':'사진이')+' 없어요.</p>')+action(sounds?'quick-sound':'quick-photo',sounds?'소리 추가하기':'사진 추가하기','detail-action'));
}
function memoryPage(){
 const cards=state.records.filter(r=>r.kind==='메모'||r.kind==='편지').reverse().map(r=>'<article class="record-entry"><h3>'+safe(r.title||'보리의 기억')+'</h3><p>'+safe(r.memo)+'</p></article>').join('');
 return detailPage('Memory Cards','<div><h3>사진이 없어도, 기억은 남아요</h3><p>처음 만난 날의 표정이나 작은 습관을<br>짧은 이야기로 간직해 보세요.</p></div>'+cards+action('quick-memo','카드 쓰기','detail-action'),true);
}
function importPage(){
 const selected=state.importFilter||importChips[0];
 const copy=['기기에 저장된 사진을 골라주세요.','클라우드에 있는 사진은 기기에 내려받은 뒤 추가해 주세요.','가족에게 받은 사진을 기기에 저장한 뒤 추가해 주세요.'];
 return detailPage('Import','<h3>이전 사진도 함께 모아보세요</h3>'+detailChips(importChips,selected,'import-filter')+'<p>'+copy[importChips.indexOf(selected)]+'</p>'+action('quick-photo','사진 불러오기','detail-action'));
}
function news(){header('Card News',{back:'home'});const items=state.newsTab==='저장한 글'?D.articles.filter(x=>state.saved.includes(x.id)):D.articles;return `<div class="news-page content-narrow"><p class="news-subtitle">우리의 오늘을 더 다정하게</p><button data-action="notifications" class="news-notification"><strong>새로운 이야기가 도착하면 알려드릴까요?</strong><span>카드뉴스 알림 받기　›</span></button><a href="#/article/farewell" class="news-pick"><span class="pick-label">TODAY’S PICK</span>${img('editorial-farewell.png','크림색 추모함과 하얀 꽃','news-pick-art')}<h2>우리 아이와의<br>마지막 인사를 준비해요</h2><p># 장례 가이드　·　차근차근 알아보기　›</p></a><div class="tabs editorial-tabs" role="tablist" aria-label="카드뉴스 분류">${['추천','전체','저장한 글'].map(t=>action('news-tab',t,state.newsTab===t?'active':'',`data-value="${t}" role="tab" aria-selected="${state.newsTab===t}"`)).join('')}</div><div class="news-list" role="tabpanel" aria-label="${state.newsTab}">${items.map(a=>`<a href="#/article/${a.id}" class="article-row"><div class="article-text"><small>${a.date}</small><h3>${a.listTitle||a.title}</h3><span class="tag"># ${a.tag}</span></div><span class="article-thumb thumb-${a.id}">${img(a.asset,a.title)}</span></a>`).join('')||'<div class="empty">아직 저장한 글이 없어요.<br>카드뉴스에서 책갈피를 눌러보세요.</div>'}</div><p class="news-footer">지금의 기록부터 마지막 인사까지, 곁에서 함께해요.</p></div>`}
function methodCards(){return D.methods.map((m,i)=>`<section class="method"><span class="method-number">0${i+1}</span><h3>${m.title}</h3><small>${m.sub}</small><p>${m.text}</p><p>${m.note}</p></section>`).join('')}
const source=`<p class="source">출처: <a href="https://www.easylaw.go.kr/CSP/CnpClsMain.laf?ccfNo=4&cciNo=1&cnpClsNo=1&csmSeq=1809&popMenu=ov" target="_blank" rel="noopener">찾기쉬운 생활법령정보 · 반려동물 사체처리 안내</a><br>실제 이용 전 관할 지자체·병원·시설에 확인하세요.</p>`;
function article(id){const a=D.articles.find(x=>x.id===id)||D.articles[0],farewell=a.id==='farewell';header('목록으로',{back:'news'});$('#header').insertAdjacentHTML('beforeend',`${action('bookmark',icon('bookmark'),'icon-btn',`data-value="${a.id}" aria-label="글 저장" aria-pressed="${state.saved.includes(a.id)}"`)}`);return `<div class="editorial-page${farewell?' farewell-article':''}"><section class="editorial-hero"><p class="pick-label">TODAY’S CARD</p>${img(a.asset,a.title,'editorial-hero-art')}<h2>${farewell?'마지막 인사도, 곁에서 차근차근':'우리의 오늘을 더 다정하게'}</h2></section><article class="editorial-body"><p class="editorial-tag"># ${farewell?'미리 알아두는 장례 가이드':a.tag}</p><h1>${farewell?'우리 아이와의 마지막 인사,<br>어떤 방법이 가능할까요?':a.title}</h1><p class="editorial-byline">곁 에디터 · ${farewell?'국내 반려견·반려묘 기준':a.date}</p><p class="editorial-intro">${a.body||'이별 뒤 무엇을 해야 할지 막막하지 않도록,<br>가능한 방법을 미리 알아두어요.<br>아이를 보내는 절차와 마음을 기억하는 일은<br>다를 수 있어요. 하나씩 차분하게 살펴볼까요?'}</p>${farewell?`<section class="editorial-summary"><h3>먼저, 세 가지 경로를 구분해요</h3><p>장묘시설 이용 · 병원 위탁 · 생활폐기물 배출</p></section><div class="editorial-methods">${D.editorialMethods.map((m,i)=>`<section class="editorial-method method-${i}"><span>0${i+1}</span>${img(['news-memorial.png','news-hospital.png','news-bag.png'][i],'','editorial-method-icon')}<h2>${m.title}</h2><p>${m.body}</p></section>`).join('')}</div><section class="editorial-preparation"><h2>준비할 때, 이것부터 확인해요</h2><p>01　장묘업 허가 여부와 실제 시설 주소<br>02　기본 비용 · 추가 비용 · 포함된 절차<br>03　인도·이동 방법과 유골 인계 방식<br>04　등록된 동물은 사망 후 30일 내 말소신고</p><small>장례를 준비하는 속도는 달라도 괜찮아요.</small></section><p class="editorial-source">자료: 중간발표 p.10·33·35·80 / <a href="https://www.easylaw.go.kr/CSP/CnpClsMain.laf?ccfNo=4&cciNo=1&cnpClsNo=1&csmSeq=1809&popMenu=ov" target="_blank" rel="noopener">찾기쉬운 생활법령정보<br>「반려동물이 죽으면 어떻게 해야 하나요?」</a><br>지역별 배출 방식과 업체 허가 여부는 이용 전 확인해요.</p><section class="editorial-cta"><h2>지금, 하나만 알아두어도 괜찮아요</h2><p>가까운 허가 장묘시설부터 찾아보세요.</p>${link('guide','마지막 인사 가이드 보러가기')}</section>`:`<section class="editorial-cta"><h2>오늘의 작은 순간부터 남겨보세요</h2>${a.id==='hospital'?link('hospital','병원 기록 남기기'):a.id==='check'?link('checklist','체크리스트 확인하기'):link('record','우리의 기록으로 가기')}</section>`}<div class="editorial-bottom">${link('news','카드뉴스 목록으로 돌아가기 ›','text-btn')}</div></article></div>`}
function guide(){header('마지막 인사 가이드',{back:'prepare'});return `<div class="guide-page content-narrow"><h1 class="lead">우리에게 맞는 방법을<br>차근차근 알아봐요</h1><p class="subtitle">국내 반려견·반려묘의 사후 처리 안내</p><section class="guide-intro"><div><h2>장례와 사후 처리는<br>같은 뜻이 아니에요.</h2><p>상황과 원하는 절차에 따라<br>선택할 수 있어요.</p></div>${img('editorial-farewell.png','추모함')}</section><h2 class="guide-question">어디에서 떠났나요?</h2><section class="guide-paths"><p>병원에서 → 병원 위탁 또는 인도 후 다른 경로</p><p>집 등 병원 밖에서 → 장묘시설 / 지자체 안내</p><small>장례를 원한다면 허가 장묘시설부터 확인해요.</small></section><div class="guide-methods">${D.methods.map((m,i)=>`<section class="guide-method"><h2>0${i+1}　${m.title}</h2><small>${m.sub}</small><p>${m.text}<br>${m.note}</p></section>`).join('')}</div><section class="guide-caution"><h3>화단이나 산에 묻어도 될까요?</h3><p>허가된 처리시설 밖의 임의 매립·소각은 금지돼요.<br>익숙한 방식이어도 먼저 확인해 주세요.</p></section>${link('options','내 근처 장묘시설 찾아보기')}${link('checklist','장례 체크리스트로 준비하기 ›','text-btn')}${source}</div>`}
function checklist(){header('장례 체크리스트',{back:'prepare'});return `<div class="checklist-page content-narrow"><h1 class="lead">천천히, 하나씩<br>준비해도 괜찮아요</h1><p class="subtitle">허가 장묘시설 이용 기준 · 다른 방법은 가이드에서</p>${img('funeral-preparation.png','수건과 이동 가방 등 준비물','preparation-art')}<p class="checklist-progress-label">${state.checks.length} / 6 단계 확인했어요</p><div class="progress"><span style="width:${state.checks.length/6*100}%"></span></div><div class="stack check-grid">${D.checklist.map(([title,desc],i)=>`<div class="check-card ${state.checks.includes(i)?'checked':''}"><input type="checkbox" data-check="${i}" id="check-${i}" ${state.checks.includes(i)?'checked':''}><div><label for="check-${i}"><h3>${String(i+1).padStart(2,'0')}　${title}</h3></label><p>${desc}</p></div>${i===1?link('checklist/supplies',icon('chevron'),'check-detail'):''}</div>`).join('')}</div><div class="sticky-action">${link('options','이어서 준비하기')}</div><p class="checklist-help">체크를 누르면 완료 · 다시 누르면 해제</p></div>`}
function supplies(){header('준비물 확인',{back:'checklist'});return `<div class="content-narrow supplies-page"><p class="supply-step">STEP 02 / 06</p><h1 class="lead">필요한 물건을<br>함께 준비해요</h1>${img('funeral-preparation.png','준비물','preparation-art')}<p class="supply-intro">이동 전 병원·장묘시설에 필요한 물품을 물어봐요.</p><div class="stack">${['깨끗한 수건이나 담요','시설에서 안내한 이동 도구','필요한 확인 서류와 예약 정보'].map((t,i)=>`<label class="field check-row"><input type="checkbox" data-supply="${i}" ${read('supplies',[]).includes(i)?'checked':''}>${t}</label>`).join('')}</div><p class="source">직접 처치하기보다 병원·시설의 안내를 따라주세요.</p>${action('supplies-done','준비했어요 · 다음 단계')}</div>`}
function options(){header('내 근처 장례식장',{back:'prepare'});return `<form id="options-form" class="content-narrow options-page"><h1 class="lead">어떤 곳을 찾고 계신가요?</h1><p class="subtitle">원하는 조건을 골라주세요. 나중에 바꿀 수 있어요.</p><h2>정렬 기준</h2><div class="option-list">${['가까운 순','비용 낮은 순','후기 많은 순'].map((s,i)=>`<label><strong>${s}</strong><input type="radio" name="sort" value="${s}" ${state.filter.sort===s?'checked':''}></label>`).join('')}</div><section class="budget-section"><h2>예산</h2><p id="budget-label">0원 — ${money(state.filter.budget)}</p><div class="budget-track"><span></span><input class="budget" type="range" id="budget" min="0" max="1000000" step="50000" value="${state.filter.budget}" aria-label="최대 예산"></div><small>기본 비용 기준 · 추가 비용은 시설에 확인해요.</small></section><h2>필요한 서비스</h2><p class="options-hint">여러 개 선택할 수 있어요</p><div class="service-options">${['전 과정 참관 가능','24시간 장례·상담','픽업·운구 서비스','메모리얼 스톤 제작','단독 추모실','봉안당 보유','기본 유골함 제공'].map(t=>`<label><input type="checkbox" name="service" value="${t}" ${state.filter.services.includes(t)?'checked':''}><span>${({'전 과정 참관 가능':'전 과정 참관','24시간 장례·상담':'24시간 상담','픽업·운구 서비스':'픽업·운구','단독 추모실':'개별 추모실','봉안당 보유':'봉안시설 보유','기본 유골함 제공':'기본 유골함 포함'})[t]||t}</span></label>`).join('')}</div><div class="sticky-action"><button class="btn" type="submit">이 조건으로 지도 보기</button></div></form>`}
function optionsIntro(){modal(`<div class="intro-heading"><h2>찾기 전에<br>먼저 알아봐요!</h2><p>아이를 보내는 방법을 알고 선택해요.</p></div><section class="intro-card"><h3>이런 점이 좋아요</h3>${img('popup-thumbs-up.png','','intro-art')}<ul><li>장례 절차를 안내받을 수 있어요.</li><li>화장 후 유골 인계를 상담할 수 있어요.</li><li>추모실·봉안 등 선택지를 비교할 수 있어요.</li><li>마련된 공간에서 마지막 인사를 나눠요.</li></ul></section><section class="intro-card lavender"><h3>미리 확인해 주세요</h3>${img('popup-checklist.png','','intro-art')}<ul><li>동물장묘업 허가 여부를 확인해요.</li><li>체중·서비스에 따라 비용이 달라질 수 있어요.</li><li>시설 위치와 이동·운구 방법을 확인해요.</li><li>추가 비용과 포함 상품을 예약 전에 물어봐요.</li><li>봉안·스톤 등 제공 서비스는 업체마다 달라요.</li></ul></section><a href="#/guide" class="intro-guide">다른 처리 방법이 궁금하다면  합법 방법 보기 ›</a>${action('intro-done','이해했어요')}`);$('#dialog').className='facility-intro-dialog';}

function map(){header('내 근처 장례식장',{back:'options'});$('#header').insertAdjacentHTML('beforeend',action('venue-menu',icon('more'),'icon-btn venue-more','aria-label="시설 추가 메뉴" aria-expanded="false" aria-controls="venue-menu"'));return `<div class="map-page"><div class="map-view"><div id="live-map" aria-label="드래그로 이동하고 확대할 수 있는 마포구 지도"></div><p class="map-load-error" hidden>지도를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 새로고침해 주세요.</p><a class="map-search" href="#/options"><span>지도 탐색 · 서울 마포구</span><span class="map-search-symbol" aria-hidden="true"></span></a><div class="chips map-filters"><a class="chip active" href="#/options">${state.filter.sort}</a><a class="chip" href="#/options">${state.filter.budget===1000000?'100만원':money(state.filter.budget)} 이하</a><a class="chip" href="#/options">필터${state.filter.services.length?' · '+state.filter.services.length:''}</a></div><div class="map-tools">${action('zoom-in','+','','aria-label="지도 확대"')}${action('zoom-out','−','','aria-label="지도 축소"')}</div><div class="map-footer">${action('map-reset','마포구로 돌아가기','map-research')}<a class="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a><section class="map-bottom"><h2>01 곁 반려동물 장례식장</h2><p class="map-meta">허가 여부 확인 필요 · 위치는 시연용 예시</p><h3>기본 비용은 시설에 확인해 주세요</h3><p class="map-service">개별 추모실 · 운구 상담 · 추가 비용 별도 확인</p>${link('facility','시설 상세 보기')}</section></div></div></div>`}
function gallery(files,review=false){return `<div class="facility-gallery ${review?'review-gallery':''}">${files.map((file,i)=>action('lightbox',img(file,`시설 사진 ${i+1}`),'',`data-file="${file}"`)).join('')}</div>`}
function facility(){header('시설 상세',{back:'map'});$('#header').insertAdjacentHTML('beforeend',action('venue-menu',icon('more'),'icon-btn venue-more','aria-label="시설 추가 메뉴" aria-expanded="false" aria-controls="venue-menu"'));return `<div class="content-wide facility-page"><section class="venue-intro"><p class="eyebrow">아이와의 마지막 인사를 함께</p><h1 class="venue-heading">곁 반려동물 장례식장</h1><p class="subtitle">소중한 시간을, 아이의 속도에 맞춰요.</p><div class="button-row venue-actions">${link('map','길찾기','btn secondary')}${action('share','공유','btn secondary')}${action('favorite-venue','관심 시설','btn secondary',`aria-label="관심 시설" aria-pressed="${read('venueSaved',false)}"`)}</div></section><div class="venue-gallery">${gallery(D.photos.facility)}<small>시설 사진</small></div><div class="tabs editorial-tabs facility-tabs" aria-label="시설 상세 구역">${['시설 정보','이용 안내','사진 리뷰'].map((t,i)=>action('facility-tab',t,i===0?'active':'',`data-index="${i}"`)).join('')}</div><section class="facility-section" id="facility-0"><h2>시설을 알아봐요</h2><dl class="info-table"><div><dt>주소</dt><dd>시설의 실제 주소 확인이 필요해요.</dd></div><div><dt>상담 시간</dt><dd>평일 09:00 ~ 18:00 <small>(예시)</small></dd></div><div><dt>전화번호</dt><dd>연락처 연결 예정</dd></div><div><dt>허가 정보</dt><dd>동물장묘업 허가 정보 확인</dd></div></dl></section><section class="facility-section" id="facility-1"><h2>이용 안내</h2><h3>장례 서비스</h3><div class="chips"><span class="chip">개별 추모실</span><span class="chip">장례 상담</span></div><small>제공 서비스는 시설 확인 후 안내돼요.</small><h3>비용은 상담으로 확인해주세요</h3><p>아이의 체중과 선택한 서비스에 따라<br>달라질 수 있어요. 포함 항목과 추가 비용을<br>상담 시 함께 확인해 주세요.</p></section><section class="facility-section" id="facility-2"><h2>함께한 보호자 이야기</h2><small>화면 구성을 위한 시설·리뷰 예시입니다.</small><article class="review-card"><div class="review-heading"><h3>떡비 집사</h3><small>방문 후기 · 6일 전</small></div><p>차분하게 설명해 주셔서<br>마지막 인사를 준비할 수 있었어요.</p>${gallery(D.photos.review1,true)}</article><article class="review-card"><div class="review-heading"><h3>하동이의 발닦개</h3><small>방문 후기 · 11월 10일</small></div><p>가족끼리 충분히 인사할 수 있는<br>시간이 있어 좋았어요.</p>${gallery(D.photos.review2,true)}</article></section><section class="venue-bottom"><h3>준비가 되셨을 때, 함께할게요.</h3><p class="muted">먼저 상담하고 천천히 결정하셔도 괜찮아요.</p><div class="button-row">${action('consult','상담하기','btn secondary')}${action('reserve','예약하기')}</div></section></div>`}
function wearing() {
  // Keep all three Figma layers in the cat's coordinate system as the stage scales.
  return `<svg class="product-art wear-preview" viewBox="0 0 174 249" width="174" height="249"
      role="img" aria-label="목걸이를 착용한 보리">
    <svg width="174" height="249" overflow="hidden">
      <image href="${A}bori-simplified.png" x="-7.87" width="181.88" height="249" preserveAspectRatio="none"/>
    </svg>
    <image href="${A}pendant-chain.svg" x="46" y="87" width="84" height="34"/>
    <image href="${A}pendant-3d.png" x="71" y="104" width="32" height="42"/>
  </svg>`;
}
function productPhotos(id){const p=D.products.find(p=>p.id===id)||D.products[0];header('실제 제품사진 보기',{back:'goods/'+p.id});return `<section class="product-photos-page"><div class="real-product-photo-slot">사진 준비 중</div><p>실제 제품사진이 등록되면 이곳에서 볼 수 있어요.</p></section>`}
function roomEnergyRing(){const t=(state.energy/100)*Math.PI*2-Math.PI/2;return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="room-ring-tone" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#eef6ff"/></linearGradient></defs><circle cx="50" cy="50" r="47" fill="none" stroke="#c3c1ca" stroke-width="2"/><circle class="room-energy-fill" cx="50" cy="50" r="47" fill="none" stroke="url(#room-ring-tone)" stroke-width="4" pathLength="100" stroke-dasharray="${state.energy} 100" transform="rotate(-90 50 50)" stroke-linecap="round"/><circle class="room-ring-marker" cx="${50+47*Math.cos(t)}" cy="${50+47*Math.sin(t)}" r="3" fill="#aed3fe" stroke="white" stroke-width="1.5"/></svg>`}
function goods(id){const p=D.products.find(x=>x.id===id)||D.products[0];state.angle=0;header('Memorial Goods',{back:'prepare'});$('#header').insertAdjacentHTML('beforeend',action('toggle-product',icon('heart'),'icon-btn goods-heart',`data-value="${p.id}" aria-label="${read('products',[]).includes(p.id)?'관심 물품 저장 취소':'관심 물품 저장'}" aria-pressed="${read('products',[]).includes(p.id)}"`));return `<div class="content-wide"><h1 class="lead">${p.id==='pendant'?'보리에게 착용해 보세요':'추억을 담은 굿즈를 살펴보세요'}</h1><div class="product-layout"><div><div class="product-stage dots">${p.id==='pendant'?wearing():img(p.asset,p.title,'product-art')}<div class="turn-controls">${action('product-photos','실제 제품사진 보기','product-photo-button',`data-value="${p.id}"`)}</div></div><h3 class="section-space">굿즈를 골라보세요</h3><div class="scroll-fade"><div class="product-carousel">${D.products.map(q=>`<a href="#/goods/${q.id}" class="product-card ${p.id===q.id?'active':''}" ${p.id===q.id?'aria-current="true"':''}>${img(q.icon||q.asset)}${q.name}</a>`).join('')}</div></div></div><div class="product-info"><h2 class="product-title">${p.title}</h2><p class="product-attribute muted">${p.attribute}${p.id==='pendant'?` <span>│</span> ${p.detail}`:''}</p><div class="price-row"><del>${money(p.price)}</del><strong>${money(p.price*.6)}</strong><span class="discount">40%</span></div><p class="product-description">${p.id==='pendant'?'반려동물의 털을 이용하여<br>반려동물을 영원히 기억할 수 있는<br>목걸이를 만드는 셀프 DIY 목걸이 키트':p.description}</p><div class="sticky-action">${action('purchase','이 굿즈 실제로 받아보기','btn',`data-value="${p.id}"`)}</div><small class="product-disclaimer">가상 미리보기이며 실제 상품과 차이가 있을 수 있어요.</small>${p.id!=='pendant'?`<small class="product-detail-note">${p.detail}</small>`:''}</div></div></div>`}
function placeholder(tab){const title={together:'Together',my:'My'}[tab];header(title,{root:true});return `<div class="content-narrow empty">${img('bori-simplified.png','보리')}<h2>곧, 더 많은 순간을 함께해요</h2><p class="subtitle">${title} 탭은 다음 시나리오에서 이어질 예정이에요.</p>${link('home','보리의 방으로')}</div>`}
function favorites(){header('관심시설',{back:'facility'});return `<div class="content-narrow favorites-page"><h1>마음에 둔 곳을 모아봤어요</h1><p class="subtitle">준비가 되면, 천천히 다시 살펴보세요.</p>${read('venueSaved',false)?`<a href="#/facility" class="favorite-card">${img(D.photos.facility[0],'곁 반려동물 장례식장')}<div><span>관심시설 01</span><h2>곁 반려동물 장례식장</h2><p>개별 추모실 · 장례 상담</p><strong>시설 상세 보기 ›</strong></div></a>`:`<div class="empty">아직 등록한 관심시설이 없어요.<br>마음에 드는 시설을 저장해 보세요.</div>${link('options','내 근처 장례식장 찾기')}`}</div>`}
const routes={favorites,home,room:boriRoom,prepare,hospital,record:recordHome,news,guide,checklist,options,map,facility,together,my:()=>{header('My',{root:true});return `<div class="content-narrow empty">${img('bori-simplified.png','보리')}<h2>나의 반려 캐릭터</h2>${link('scenario-02','반려 캐릭터 만들기')}${link('scenario-02/room',safe(read('scenario-02',{}).name || '두부')+'의 방')}</div>`}};
function render(){disposeGoodsReviews?.();disposeGoodsReviews=null;liveMap?.remove();liveMap=null;const previousScreen=document.body.dataset.screen;clearTimeout(petExpressionTimer);petExpressionTimer=null;room3DToken++;room3D?.dispose();room3D=null;if($('#dialog').open)closeModal();const r=route(),[name,id]=r.split('/');const root=['home','prepare','record','together','my'].includes(name);const recordDetail=name==='record'&&Boolean(id);document.body.classList.toggle('gnb-view',root&&!recordDetail);document.body.classList.toggle('detail',!root||recordDetail);document.body.dataset.screen=recordDetail?'record-detail':name;nav(root?name:name==='room'?'home':['hospital'].includes(name)?'record':'prepare');if(name==='scenario-02'){header('반려 캐릭터 만들기',{back:'my'});window.petScenario.open(id,{go,toast,quickDialog,render});return}window.petScenario.leave();let html;if(name==='article')html=article(id);else if(name==='goods')html=goods(id);else if(name==='product-photos')html=productPhotos(id);else if(recordDetail)html=({timeline,albums:albumPage,'memory-cards':memoryPage,import:importPage}[id]||recordHome)();else if(r==='checklist/supplies')html=supplies();else html=(routes[name]||home)();$('#main').innerHTML=html;document.title=`${$('#header h1').textContent} · 곁`;window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0));bindPage();
if (name === 'options') {
  const enteringFromGuide = previousScreen === 'guide' || previousScreen === 'prepare';
  if (enteringFromGuide || !sessionStorage.getItem('gyeot:intro:v2')) optionsIntro();
}
if(name==='goods'){$('.product-card.active')?.scrollIntoView({block:'nearest',inline:'center'});window.scrollTo(0,0)} }
function bindHomeRipple(){
  const home=document.querySelector('[data-screen="home"] .home-layout');
  if(!home)return;
  const room=home.querySelector('.room');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  home.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||!motion.matches)return;
    const rect=room.getBoundingClientRect();
    const offset=(value,start,size)=>Math.max(-1,Math.min(1,(value-start)/size*2-1));
    room.style.setProperty('--ripple-x',offset(event.clientX,rect.left,rect.width)*23+'px');
    room.style.setProperty('--ripple-y',offset(event.clientY,rect.top,rect.height)*15+'px');
  },{passive:true});
  home.addEventListener('pointerleave',()=>{
    room.style.removeProperty('--ripple-x');
    room.style.removeProperty('--ripple-y');
  });
}
function bindPage(){bindHomeRipple();bindGoodsReviews();bindMemoryDrag();if($('#live-map'))liveMap=window.mountVenueMap?.($('#live-map'));const modelHost=$('.bori-model');if(modelHost){const token=room3DToken;import('./bori-3d.js?v=room-hearts').then(m=>m.mountBori(modelHost)).then(view=>{if(token!==room3DToken)view.dispose();else room3D=view;}).catch(()=>{modelHost.dataset.mode='fallback';});}const form=$('#hospital-form');if(form){form.addEventListener('submit',e=>{e.preventDefault();confirmSave()});$('#memo').addEventListener('input',collectForm);$('#hospital-choice').addEventListener('change',collectForm);$('#photo-upload').addEventListener('change',e=>uploadPhotos(e.target.files));$('#hospital-search').addEventListener('input',e=>{const q=e.target.value.trim();$('#search-results').innerHTML=q?`<button type="button" data-action="search-disease" data-value="${safe(q)}">${icon('plus')} “${safe(q)}” 병명으로 추가</button><button type="button" data-action="search-hospital" data-value="${safe(q)}">${icon('hospital')} “${safe(q)}” 병원으로 선택</button>`:''})}const of=$('#options-form');if(of){$('#budget').addEventListener('input',e=>$('#budget-label').textContent='0원 — '+money(+e.target.value));of.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(of);state.filter={sort:fd.get('sort'),budget:+$('#budget').value,services:fd.getAll('service')};write('filter',state.filter);go('map')})}document.querySelectorAll('[data-check]').forEach(c=>c.addEventListener('change',()=>{const i=+c.dataset.check;state.checks=c.checked?[...new Set([...state.checks,i])]:state.checks.filter(x=>x!==i);write('checks',state.checks);const y=scrollY;render();window.scrollTo(0,y)}));document.querySelectorAll('[data-supply]').forEach(c=>c.addEventListener('change',()=>{let v=read('supplies',[]),i=+c.dataset.supply;write('supplies',c.checked?[...new Set([...v,i])]:v.filter(x=>x!==i))}));}
async function uploadPhotos(files){const selected=[...files].slice(0,6-state.form.photos.length);if(!selected.length){toast('사진은 최대 6장까지 첨부할 수 있어요.');return}for(const file of selected){if(!file.type.startsWith('image/'))continue;try{const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale;canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);state.form.photos.push(canvas.toDataURL('image/jpeg',.75));bitmap.close()}catch{toast('이 사진은 읽을 수 없어요. JPG 또는 PNG를 선택해 주세요.')}}if($('#photos'))$('#photos').innerHTML=photoPreviews()}
function addDisease(t){if(!state.form.diseases.includes(t))state.form.diseases.push(t);$('#disease-chips').innerHTML=diseaseChips()}
function quickDialog(kind){state.quickKind=kind;modal(`<h2>${{memo:'오늘의 메모',photo:'사진 모으기',sound:'소리 채집'}[kind]}</h2><div class="dialog-fields"><label>제목<input type="text" id="quick-title" placeholder="어떤 순간을 남길까요?"></label><label>기억할 이야기<textarea class="field" id="quick-text" placeholder="오늘의 이야기를 적어주세요."></textarea></label>${kind!=='memo'?`<label>${kind==='sound'?'녹음 파일':'사진'} 첨부<input type="file" id="quick-file" accept="${kind==='sound'?'audio/*':'image/*'}"></label>`:''}</div><small>${kind==='sound'?'기기에 있는 녹음 파일을 첨부해요.':''}</small>${action('quick-save','기록 남기기')}`)}
function together(){header('Together',{root:true});return `<div class="together-layout"><section class="panel walk-panel"><div class="hub-heading"><h2>Walk Again</h2>${action('quick-memo',icon('plus'),'sky-circle','aria-label="산책 기록 추가"')}</div><p class="walk-address">서울시 송파구 동남로 193 - 1.2km</p><div class="walk-preview">${img('together-walk@3x.webp','보리와 함께 걷던 송파 산책길','walk-map')}<i aria-hidden="true"></i>${action('quick-memo','내 위치에서 시작하기','walk-start')}</div></section><section class="panel special-panel"><div class="hub-heading"><h2>Special Day</h2>${action('special-day',icon('more'),'sky-circle','aria-label="특별한 날 설정"')}</div><div class="special-content">${action('special-day',`<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="72" fill="none" stroke="#dce6ef" stroke-width="2"/><circle cx="80" cy="80" r="72" fill="none" stroke="#aed3fe" stroke-width="4" stroke-dasharray="375 453" stroke-linecap="round" transform="rotate(65 80 80)"/><circle cx="110" cy="145" r="5" fill="#eaf5ff" stroke="#aed3fe" stroke-width="2"/></svg><span>다음<br>생일까지</span><strong>D-${birthdayDays()}</strong>`,'birthday-ring','aria-label="생일 설정"')}${action('special-day',`${img('together-memory@3x.webp','보리의 기념일 사진')}<span>기일<br>의식</span>${img('together-share.svg','','anniversary-share')}`,'anniversary-photo','aria-label="기일 알림 설정"')}</div></section><section class="panel letters-panel"><div><h2>Letters</h2><p>보리에게 지금 편지쓰러 가기</p></div>${action('letter',`<span>12</span><strong>NOV</strong>${icon('chevron')}`,'letter-date','aria-label="보리에게 편지 쓰기"')}</section>${familyMemories()}</div>`}
function birthdayDays(){const value=read('birthday','');if(!value)return 48;const now=new Date(),d=new Date(value+'T00:00:00'),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());d.setFullYear(now.getFullYear());if(d<today)d.setFullYear(d.getFullYear()+1);return Math.ceil((d-today)/86400000)}
function recordHome(){
 header('Record',{root:true});
 const filter=state.recordFilter||'전체';
 const records=state.records.slice().reverse().filter(r=>filter==='전체'||recordCategory(r)===filter).slice(0,3);
 const row=(title,info,thumb)=>link('record/timeline','<span class="record-hub-thumb">'+thumb+'</span><span><strong>'+safe(title)+'</strong><small>'+safe(info)+'</small></span>','record-hub-row');
 let rows=records.map(r=>row(r.title||r.hospital||'보리의 하루',r.kind+' · '+new Date(r.created).toLocaleDateString('ko-KR'),r.photos?.[0]?'<img src="'+safe(r.photos[0])+'" alt="기록 사진">':icon(r.kind==='병원 기록'?'hospital':'memo'))).join('');
 if(!state.records.length&&['전체','일상'].includes(filter)){
  rows=row('햇살 아래서 꾸벅꾸벅','일상 · 사진 3장 · 오후 2:30','')+row('보리의 골골송','일상 · 소리 00:18 · 오전 11:20','').repeat(2);
 }
 const chip=(handler,label,extra='')=>action(handler,label,'record-hub-chip',extra);
 const heading=(title,button)=>'<div class="record-hub-heading"><h2>'+title+'</h2>'+button+'</div>';
 return `<div class="record-hub">
  <section class="record-intro"><h3>보리의 순간을 모아요</h3><p>사진부터 소리, 사진 없는 기억까지</p><small>우리만의 아카이브</small>${img('record-archive-figma.png','')}</section>
  <section class="record-hub-timeline">${heading('Timeline',link('record/timeline','전체 보기','record-hub-link'))}
   <div class="record-hub-chips">${['전체','일상','병원','특별한 날'].map(t=>chip('record-filter',t,'data-value="'+t+'" aria-pressed="'+(t===filter)+'"')).join('')}</div>
   <p class="record-hub-date">${state.records.length?new Date().toLocaleDateString('ko-KR'):'2026. 11. 25　·　오늘'}</p>
   <div class="record-hub-list">${rows||'<p>아직 이 분류의 기록이 없어요.</p>'}</div>
   ${action('record-add','＋','record-hub-control add-record','aria-label="새 기록 추가"')}
  </section>
  <section>${heading('Albums',link('record/albums','<span aria-hidden="true">›</span><span class="sr-only">앨범 전체 보기</span>','record-hub-control'))}
   <div class="record-hub-chips">${['날짜별','장소별','애착 물건'].map(t=>chip('albums',t,'data-value="'+t+'"')).join('')}${chip('albums','소리 앨범','data-value="소리 앨범"')}</div>
  </section>
  <section class="record-hub-memory">${heading('Memory Cards',link('record/memory-cards','<span aria-hidden="true">＋</span><span class="sr-only">기억 카드 열기</span>','record-hub-control'))}
   <h3>사진이 없어도, 기억은 남아요</h3><p>처음 만난 날의 표정이나 작은 습관을<br>짧은 이야기로 간직해 보세요.</p>
  </section>
  <section>${heading('Import',link('record/import','<span aria-hidden="true">›</span><span class="sr-only">사진 가져오기 열기</span>','record-hub-control'))}
   <h3>이전 사진도 함께 모아보세요</h3>
   <div class="record-hub-chips">${importChips.map(t=>chip('open-import',t,'data-value="'+t+'"')).join('')}</div>
   <div class="record-hub-progress" aria-label="클라우드 연결 진행률 표시 예시"><div class="record-hub-gauge"><svg viewBox="0 0 96 60" aria-hidden="true"><path d="M4 52a44 44 0 0 1 88 0" fill="none" stroke="#dce6ef" stroke-width="4"/><path d="M4 52a44 44 0 0 1 88 0" fill="none" stroke="#aed3fe" stroke-width="4" pathLength="100" stroke-dasharray="74 100" stroke-linecap="round"/></svg><strong>74%</strong></div><div><h3>이만큼 사진을 받았어요</h3><p>클라우드 연결 시 %로 연결 정도를 확인해요</p></div></div>
  </section></div>`;
}
function boriRoom(){header('보리’S Room',{back:'home'});return `<div class="bori-room-page"><p class="bori-room-subtitle">햇살 아래 낮잠 · 골골송을 좋아해요</p><section class="bori-stage" aria-label="보리의 3D 방"><img class="room-interior" src="assets/dubu-room-3d.png" alt="창문과 방석이 있는 포근한 방"><div class="bori-model" tabindex="0" role="button" aria-label="보리 3D 모델 불러오는 중"><img class="room-cat" src="assets/bori-simplified.png" alt="방석 위의 보리"></div><div class="room-energy">${roomEnergyRing()}<span>Today's<br>Energy</span><strong id="room-energy-number">${state.energy}</strong></div>${action('room-tools-toggle','<svg width="21" height="19" viewBox="0 0 21 19" aria-hidden="true"><path d="M0 0H21V8.5a10.5 10.5 0 0 1-21 0Z" fill="#eef6ff" fill-opacity=".7"/><path class="room-toggle-chevron" d="m6 7 4.5 5L15 7" fill="none" stroke="#7a7684" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>','room-tools-toggle','aria-expanded="false" aria-controls="room-tools" aria-label="수정과 굿즈 펼치기"')}<div class="room-tools collapsed" id="room-tools" inert aria-hidden="true">${action('edit-pet',icon('edit'),'round-action','aria-label="보리 수정"')}<a href="#/goods/pendant" class="round-action" aria-label="메모리얼 굿즈">${icon('gift')}</a></div>${action('room-sway',img('room-rotate-360.svg',''),'room-rotate','aria-label="보리의 정면과 양옆 보기" title="보리를 드래그해서 돌려보세요"')}<div id="room-toy-slot"></div></section><div class="bori-room-info"><div><h3>보리가 방에 들어왔어요</h3><p>보리를 톡 누르면 모습이 바뀌어요</p></div><div class="round-actions">${action('room-toy',icon('toy')+'<span>애착물건</span>','round-action','aria-pressed="false"')}${action('room-pet',icon('pet')+'<span>쓰다듬기</span>','round-action')}</div></div><h2 class="room-quick-title">Quick Record</h2><div class="room-quick-actions">${[['quick-memo','daily-record-3d.png','오늘 기록'],['quick-photo','record-archive.png','사진 모으기'],['quick-sound','sound-wave-3d-thin.png','소리 채집']].map(([a,f,t])=>action(a,img(f,'')+`<span>${t}</span>`,'')).join('')}</div></div>`}
const handlers={
 'room-tools-toggle':e=>{const open=e.getAttribute('aria-expanded')!=='true';e.setAttribute('aria-expanded',String(open));e.setAttribute('aria-label',open?'수정과 굿즈 접기':'수정과 굿즈 펼치기');const menu=$('#room-tools');menu.classList.toggle('collapsed',!open);menu.inert=!open;menu.setAttribute('aria-hidden',String(!open));},
 'room-pet':()=>{advancePetEnergy();$('#room-energy-number').textContent=state.energy;$('.room-energy svg').outerHTML=roomEnergyRing();showPetHeart($('.bori-stage'));if($('.bori-model')?.dataset.mode==='3d')room3D?.pet();else showHappyBori()},
 'room-sway':()=>{if($('.bori-model')?.dataset.mode==='3d'){room3D?.turn();toast('보리를 좌우로 드래그해서 돌려보세요.')}else toast('3D 모델을 불러오는 중이에요. 잠시 후 다시 눌러주세요.')},
 'room-toy':e=>{const on=e.getAttribute('aria-pressed')!=='true';e.setAttribute('aria-pressed',String(on));$('#room-toy-slot').innerHTML=on?img('bori-mouse-toy.png','보리의 회색 생쥐 장난감','room-toy'):''},
 'record-filter':e=>{state.recordFilter=e.dataset.value;const y=scrollY;render();scrollTo(0,y)},
 'record-add':()=>modal(`<h2>어떤 순간을 남길까요?</h2><div class="menu-list">${action('quick-photo','사진','')}${action('quick-sound','소리','')}${action('quick-memo','메모','')}${link('hospital','병원 기록','')}</div>`),
 albums:e=>{state.albumFilter=e.dataset.value||albumChips[0];go('record/albums')},
 'album-filter':e=>{state.albumFilter=e.dataset.value;render()},
 'open-import':e=>{state.importFilter=e.dataset.value;go('record/import')},
 'import-filter':e=>{state.importFilter=e.dataset.value;render()},
 'family-import':()=>modal(`<h2>가족의 사진도 함께 모아요</h2><p>가족에게 받은 사진을 기기에 저장한 뒤 추가해 주세요.</p>${action('quick-photo','받은 사진 추가하기')}`),
 'special-day':()=>modal(`<h2>특별한 날</h2><div class="dialog-fields"><label>보리의 생일<input type="date" id="birthday-date" value="${safe(read('birthday',''))}"></label><label>기억할 날<input type="date" id="memorial-date" value="${safe(read('memorialDate',''))}"></label></div>${action('save-special','날짜 저장하기')}`),
 'save-special':()=>{if(write('birthday',$('#birthday-date').value)&&write('memorialDate',$('#memorial-date').value)){closeModal();render();toast('특별한 날을 저장했어요.')}},
 letter:()=>modal(`<h2>보리에게 보내는 편지</h2><textarea class="field" id="letter-text" placeholder="보리야, 오늘은…"></textarea>${action('save-letter','편지 간직하기')}`),
 'save-letter':()=>{const memo=$('#letter-text').value.trim();if(!memo){toast('편지에 이야기를 적어주세요.');return}const records=[...state.records,{id:Date.now(),created:new Date().toISOString(),kind:'편지',title:'보리에게 보내는 편지',memo}];if(write('records',records)){state.records=records;closeModal();const y=scrollY;render();scrollTo(0,y);toast('Record와 가족의 기억에 편지를 간직했어요.')}},
 'edit-record':e=>{const r=state.records.find(x=>String(x.id)===e.dataset.value);state.form={...JSON.parse(JSON.stringify(r)),savedId:r.id};go('hospital')},
 'delete-record':e=>modal(`<h2>이 기록을 삭제할까요?</h2><p>이 기기에 저장된 기록이 삭제돼요.</p><div class="button-row">${action('close','취소','btn secondary')}${action('delete-record-confirm','삭제','btn',`data-value="${e.dataset.value}"`)}</div>`),
 'delete-record-confirm':e=>{const next=state.records.filter(x=>String(x.id)!==e.dataset.value);if(write('records',next)){state.records=next;closeModal();render();toast('기록을 삭제했어요.')}},
 close:closeModal,notifications:()=>modal(`<h2>알림</h2><div class="panel"><h3>오늘도 보리와 함께해요</h3><p>지금은 앱 안에서 소식을 확인할 수 있어요. 실제 푸시 알림은 서비스 연결 후 제공됩니다.</p></div>${action('close','확인했어요')}`),
 'room-menu':e=>{const m=$('#room-menu');m.hidden=!m.hidden;e.setAttribute('aria-expanded',String(!m.hidden));m.innerHTML=action('edit-pet',icon('edit')+'수정','round-action')+`<a href="#/goods/pendant" class="round-action">${icon('gift')}굿즈</a>`},
 'edit-pet':()=>go('scenario-02/adjust'),
 pet:()=>{advancePetEnergy();$('#energy').textContent=state.energy;$('.energy-progress').setAttribute('stroke-dasharray',state.energy+' 100');$('.energy-arc').setAttribute('aria-label','오늘의 에너지 '+state.energy+'퍼센트');const theta=Math.PI*state.energy/100;$('.energy-marker-position').setAttribute('transform',`translate(${143-143*Math.cos(theta)-1.5} ${143-143*Math.sin(theta)+.15})`);showHappyBori();const pet=$('.pet');pet.classList.remove('petted');void pet.offsetWidth;pet.classList.add('petted');showPetHeart($('.room'))},
 toy:e=>{state.toy=!state.toy;e.setAttribute('aria-pressed',String(state.toy));$('#toy-slot').innerHTML=state.toy?img('bori-mouse-toy.png','보리의 회색 생쥐 장난감','toy home-mouse-toy'):''},
 memory:()=>modal(`<h2>1년 전 오늘</h2><figure>${img('memory.jpeg','턱을 쓰다듬자 눈을 감은 보리')}<figcaption>보리가 가만히 눈을 감던 순간</figcaption></figure>${action('quick-memo','오늘의 기억 남기기')}`,'memory-dialog'),
 'quick-memo':()=>quickDialog('memo'),'quick-photo':()=>quickDialog('photo'),'quick-sound':()=>quickDialog('sound'),
 'quick-save':async()=>{const title=$('#quick-title').value.trim(),memo=$('#quick-text').value.trim(),file=$('#quick-file')?.files[0];if(!title&&!memo&&!file){toast('남길 이야기나 파일을 추가해 주세요.');return}const r={id:Date.now(),created:new Date().toISOString(),kind:{memo:'메모',photo:'사진',sound:'소리'}[state.quickKind],title,memo};if(file){if(file.size>3*1024*1024){toast('파일은 3MB 이하로 선택해 주세요.');return}const data=await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.onerror=reject;fr.readAsDataURL(file)});if(state.quickKind==='sound')r.audio=data;else r.photos=[data]}const records=[...state.records,r];if(write('records',records)){state.records=records;closeModal();go(route().startsWith('record/')?route():'record');toast('오늘의 순간을 기록했어요.')}},
 disease:e=>{const v=e.dataset.value;state.form.diseases=state.form.diseases.includes(v)?state.form.diseases.filter(x=>x!==v):[...state.form.diseases,v];$('#disease-chips').innerHTML=diseaseChips()},
 'custom-disease':()=>modal(`<h2>병명 직접 입력</h2><input id="custom-disease" type="text" placeholder="예: 정기 검진" maxlength="40"><div class="section-space">${action('add-disease','추가하기')}</div>`),
 'add-disease':()=>{const v=$('#custom-disease').value.trim();if(!v)return;addDisease(v);closeModal()},
 'search-disease':e=>{addDisease(e.dataset.value);$('#hospital-search').value='';$('#search-results').innerHTML=''},
 'search-hospital':e=>{state.form.hospital=e.dataset.value;$('#hospital-name').textContent=e.dataset.value;$('#hospital-choice').checked=true;$('#hospital-search').value='';$('#search-results').innerHTML=''},
 medicine:medicineDialog,'medicine-done':()=>{Object.assign(state.form,{until:$('#med-until').value,times:state.medDraft.times,meal:state.medDraft.meal,minutes:state.medDraft.minutes});$('#med-summary').innerHTML=medicineSummary();closeModal()},
 'remove-photo':e=>{state.form.photos.splice(+e.dataset.index,1);$('#photos').innerHTML=photoPreviews()},
 'record-menu':()=>{collectForm();modal(`<h2>기록 메뉴</h2><div class="menu-list">${action('draft','임시저장','')}${action('load-history','과거 내역 불러오기','')}${action('load-draft','임시저장 불러오기','')}</div>`)},
 draft:()=>{if(write('draft',collectForm())){closeModal();toast('임시저장했어요.')}},
 'load-draft':()=>{const d=read('draft',null);if(!d){toast('임시저장한 기록이 없어요.');return}state.form=d;closeModal();render();toast('임시저장한 기록을 불러왔어요.')},
 'load-history':()=>{const list=state.records.filter(r=>r.kind==='병원 기록');modal(`<h2>과거 내역 불러오기</h2><div class="menu-list">${list.length?list.slice().reverse().map(r=>action('load-record',`${safe(r.hospital||'병원 기록')} · ${new Date(r.created).toLocaleDateString('ko-KR')}`,'',`data-value="${r.id}"`)).join(''):'<p>아직 저장한 병원 기록이 없어요.</p>'}</div>`)},
 'load-record':e=>{const r=state.records.find(x=>String(x.id)===e.dataset.value);state.form=JSON.parse(JSON.stringify(r));delete state.form.savedId;closeModal();render()},
 'save-record':()=>{const r={...JSON.parse(JSON.stringify(state.form)),id:state.form.savedId||Date.now(),kind:'병원 기록',created:new Date().toISOString()};const records=state.records.some(x=>x.id===r.id)?state.records.map(x=>x.id===r.id?r:x):[...state.records,r];if(!write('records',records))return;state.records=records;localStorage.removeItem('gyeot:draft');modal(`<div class="hospital-popup saved"><h2>이대로 저장되었어요!</h2>${img('popup-saved-check.png','','hospital-saved-art')}${link('record/timeline','병원 기록을 타임라인에 남겼어요. ›','saved-timeline')}<div class="button-row">${action('close','수정하기','btn secondary')}${link('home','홈으로 돌아가기')}</div></div>`,'hospital-record-dialog');state.form.savedId=r.id},
 'news-tab':e=>{state.newsTab=e.dataset.value;const y=scrollY;render();scrollTo(0,y)},bookmark:e=>{const id=e.dataset.value;state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];write('saved',state.saved);e.setAttribute('aria-pressed',String(state.saved.includes(id)));toast(state.saved.includes(id)?'글을 저장했어요.':'저장한 글에서 해제했어요.')},
 'supplies-done':()=>{state.checks=[...new Set([...state.checks,1])];write('checks',state.checks);go('checklist')},
 'intro-done':()=>{sessionStorage.setItem('gyeot:intro:v2','1');closeModal()},
 'map-pin':()=>{document.querySelector('.map-bottom').scrollIntoView({behavior:'smooth',block:'center'})},
 'zoom-in':()=>liveMap?.zoomIn(),'zoom-out':()=>liveMap?.zoomOut(),'map-reset':()=>liveMap?.setView([37.55481,126.92403],15),
 'facility-tab':e=>{document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b===e));$('#facility-'+e.dataset.index).scrollIntoView({behavior:'smooth',block:'start'})},
 lightbox:e=>modal(`${img(e.dataset.file,'시설 사진')}<p class="hint">디자인 참고용 시설 사진</p>`),share:async()=>{try{if(navigator.share)await navigator.share({title:'곁 · 시설 상세 미리보기',url:location.href});else{await navigator.clipboard.writeText(location.href);toast('화면 링크를 복사했어요.')}}catch{toast('공유가 취소되었거나 지원되지 않아요.')}},
 'venue-menu':e=>{const old=$('#venue-menu');if(old){old.remove();e.setAttribute('aria-expanded','false')}else{$('#header').insertAdjacentHTML('beforeend',`<div id="venue-menu" class="venue-menu">${link('favorites','관심시설 모아보기 ›','')}</div>`);e.setAttribute('aria-expanded','true')}},
 'favorite-venue':e=>{const v=!read('venueSaved',false);write('venueSaved',v);e.setAttribute('aria-pressed',String(v));if(v){modal(`<div class="favorite-success"><h2>관심시설로 등록되었어요!</h2><p>곁 반려동물 장례식장을<br>관심시설에서 다시 확인할 수 있어요.</p><div class="favorite-check">${img('popup-saved-check.png','저장 완료')}</div>${link('favorites','관심시설 보러가기 ›','favorite-link')}${action('close','확인')}</div>`);$('#dialog').className='favorite-dialog';}else toast('관심 시설을 해제했어요.')},
 consult:()=>modal(`<h2>상담 전에 확인해요</h2><p>실제 시설 연락처가 연결되면 바로 상담할 수 있어요. 지금은 상담할 질문을 메모해 둘 수 있어요.</p><textarea id="consult-note" class="field" placeholder="기본 비용, 추가 비용, 이동 방법…">${safe(read('consultNote',''))}</textarea>${action('save-consult','상담 메모 저장')}`),
 'save-consult':()=>{if(write('consultNote',$('#consult-note').value)){closeModal();toast('상담 메모를 저장했어요.')}},reserve:()=>modal(`<h2>방문 희망 일정을 남겨요</h2><p>실제 예약은 접수되지 않아요. 시설 연결 전, 희망 일정만 이 기기에 저장해요.</p><div class="dialog-fields"><label>희망 날짜<input type="date" id="reserve-date" min="${new Date().toLocaleDateString('en-CA')}" required></label><label>희망 시간<input type="time" id="reserve-time" value="10:00"></label></div>${action('save-reserve','희망 일정 저장')}`),
 'save-reserve':()=>{if(!$('#reserve-date').value){toast('희망 날짜를 선택해 주세요.');return}if(write('reservationPlan',{date:$('#reserve-date').value,time:$('#reserve-time').value})){closeModal();toast('희망 일정을 저장했어요. 실제 예약은 접수되지 않았어요.')}},
 'product-photos':e=>go('product-photos/'+e.dataset.value),
 'toggle-product':e=>{const id=e.dataset.value,list=read('products',[]),saved=list.includes(id);if(write('products',saved?list.filter(x=>x!==id):[...list,id])){e.setAttribute('aria-pressed',String(!saved));e.setAttribute('aria-label',saved?'관심 물품 저장':'관심 물품 저장 취소');toast(saved?'관심 물품에서 해제했어요.':'관심 물품으로 저장했어요.')}},
 'turn-left':()=>turn(-10),'turn-right':()=>turn(10),purchase:e=>modal(`<h2>추억을 곁에 간직해요</h2><p>아직 판매처가 연결되지 않았어요. 마음에 드는 굿즈를 저장해 둘 수 있어요.</p>${action('save-product','관심 굿즈로 저장','btn',`data-value="${e.dataset.value}"`)}`),
 'save-product':e=>{const list=read('products',[]);if(write('products',[...new Set([...list,e.dataset.value])])){closeModal();toast('관심 굿즈로 저장했어요.')}},
 quiz:()=>modal(`<h2>오늘의 작은 퀴즈</h2>${img('quiz-3d.png','','modal-art')}<p>장례식장을 선택할 때, 동물장묘업 허가 여부를 확인해야 할까요?</p><div class="button-row">${action('quiz-answer','네, 확인해요','btn','data-value="yes"')}${action('quiz-answer','아니요','btn secondary','data-value="no"')}</div>`),
 'quiz-answer':e=>modal(`<h2>${e.dataset.value==='yes'?'정답이에요!':'함께 알아봐요'}</h2><p>장묘업 허가 여부와 실제 시설 주소, 비용과 인계 방법을 확인해 주세요.</p>${link('guide','가이드에서 자세히 보기')}`)
};
function turn(n){state.angle=Math.max(-25,Math.min(25,state.angle+n));$('.product-art').style.setProperty('--angle',state.angle+'deg')}
document.addEventListener('keydown',e=>{const el=e.target.closest('[data-wheel]');if(el&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const next=e.key==='ArrowUp'?el.previousElementSibling:el.nextElementSibling;if(next){next.focus();selectWheel(next)}}});
document.addEventListener('click',e=>{if(e.target.closest('.skip')){e.preventDefault();$('#main').focus();return}const wheel=e.target.closest('[data-wheel]');if(wheel){selectWheel(wheel);return}const b=e.target.closest('[data-action]');if(b)handlers[b.dataset.action]?.(b)});
$('#dialog').addEventListener('click',e=>{if(e.target===$('#dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
window.addEventListener('hashchange',render);window.addEventListener('beforeunload',()=>{if(route()==='hospital'){collectForm();if(state.form.memo||state.form.photos.length)write('draft',state.form)}});
window.petScenario.initializeHistory();
if(!route().startsWith('scenario-02')&&!sessionStorage.getItem('gyeot:visited')){const splash=document.createElement('div');splash.className='splash';splash.setAttribute('aria-hidden','true');splash.innerHTML='<span>gyeot</span>';document.body.append(splash);setTimeout(()=>splash.remove(),1600);sessionStorage.setItem('gyeot:visited','1')}
render();

function familyMemories(){const notes=[...state.records.filter(r=>r.kind==='편지').reverse().map(r=>({author:'나 · 남긴 편지',message:r.memo,reply:'이 기기에 간직한 기억'})),{author:'나 · 오늘',message:'보리 덕분에 평범한 산책도\n늘 특별한 하루가 되었어.',reply:'엄마  나도 그 길이 자꾸 생각나.'},{author:'엄마 · 어제',message:'현관 앞에서 우리를 기다리던\n보리의 작은 발소리가 그리워.',reply:'동생  꼬리를 세우고 달려오던 모습도.'}];return `<section class="family-memories" aria-label="가족 추모 공간"><div class="family-intro"><h2>Our Memories</h2><h3>가족이 함께 기억하는 보리</h3><div class="family-portraits" aria-hidden="true">${[0,1,2].map(i=>img('gnb-family-'+i+'@4x.png')).join('')}</div><p class="family-subtitle">서로의 기억을 모아, 오래도록 곁에.</p>${action('family-import','가족 초대','family-invite')}</div><div class="memory-label"><strong>가족의 기억</strong><span>전체 ${notes.length}</span></div><div class="memory-carousel" tabindex="0" aria-label="가족의 기억, 좌우로 넘겨보세요">${notes.map(n=>`<article class="memory-card"><strong>${safe(n.author)}</strong><p>${safe(n.message)}</p><small>${safe(n.reply)}</small></article>`).join('')}</div>${action('letter','보리에게 고마움 편지 남기기','btn memory-write')}</section>`}
function bindMemoryDrag(){const el=$('.memory-carousel');if(!el)return;let origin=null;el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;origin={x:e.clientX,left:el.scrollLeft};el.setPointerCapture(e.pointerId);el.classList.add('dragging')});el.addEventListener('pointermove',e=>{if(origin)el.scrollLeft=origin.left+origin.x-e.clientX});const stop=()=>{origin=null;el.classList.remove('dragging')};el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);el.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();el.scrollBy({left:(e.key==='ArrowRight'?1:-1)*330,behavior:'smooth'})}})}

})();
