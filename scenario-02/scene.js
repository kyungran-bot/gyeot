/* The screen fragments retain the original Figma text, artwork, and component bounds. */
window.petScenario = (() => {
  const screens = {
    start:33731, name:32620, gender:32625, species:33641, 'species-selected':33686,
    companion:27278, 'companion-selected':27312, source:27348, album:27388,
    invite:27431, envelope:28455, recipients:51170, recipient:52237, invited:29472,
    backup:48102, 'backup-selected':49128, cloud:50154, importing:31518, progress:33740, imported:30496,
    photos:32545, candidates:24668, candidate:25974, adjust:34759, tail:35614, studio:40618,
    reference:41832, attached:42870, strength:43876, original:44881, compare:36471, 'compare-after':38533,
    'ear-details':40593, 'face-details':45887, saved:40611, habits:45903, 'habits-selected':46932,
    room:47961, 'room-toy':48025
  };
  const slugs = Object.fromEntries(Object.entries(screens).map(([key,id])=>[id,key]));
  const overlays = ['ear-details','face-details','saved'];
  const cache = new Map();
  let go,toast,quickDialog;
  let version=0, timer, observer, current, frame, overlay, roomScroll;
  const draftKey='gyeot:scenario-02';
  let draft={name:'',species:'Dog',photos:[1,4],habits:['꼬리 흔들기','간식 기다리기'],strength:50,energy:88};
  try {Object.assign(draft, JSON.parse(localStorage.getItem(draftKey)||'{}'))} catch {}
  const uploads=[], callbacks=new WeakMap();
  let referenceUrl='';
  function persist(){try{localStorage.setItem(draftKey,JSON.stringify(draft))}catch{}}
  function goScreen(name){go('scenario-02/'+name)}
  function back(fallback='my'){
    if(history.state?.petPrevious){history.back();return}
    if(screens[fallback])goScreen(fallback);else go(fallback);
  }
  function navigate(name){if(name===current)return;goScreen(name)}
  function pick(node,label,fn){
    if(!node)return;
    node.setAttribute('role','button');node.tabIndex=0;node.setAttribute('aria-label',label);callbacks.set(node,fn);
  }
  const selector=name=>'[data-layer="'+CSS.escape(name)+'"]';
  const layer=(name,root=frame)=>root.querySelector(selector(name));
  const layers=(name,root=frame)=>Array.from(root.querySelectorAll(selector(name)));
  const byId=id=>frame.querySelector('[data-id="'+id+'"]');
  function setText(node,value){const span=node?.matches('.s-text')?node.firstElementChild:node?.querySelector('.s-text>span');if(span)span.textContent=value}
  function hot(root,x,y,w,h,label,fn){
    const button=document.createElement('button');button.className='s-hotspot';button.type='button';
    Object.assign(button.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    button.setAttribute('aria-label',label);button.onclick=event=>{event.stopPropagation();fn()};root.append(button);return button;
  }
  function mark(node,on){node.classList.add('s-option');node.setAttribute('aria-pressed',String(on))}
  function chooseFile(multiple,done){
    const input=document.createElement('input');input.type='file';input.accept='image/*';input.multiple=multiple;
    input.onchange=()=>{const images=Array.from(input.files).filter(f=>f.type.startsWith('image/'));if(images.length)done(images)};
    input.click();
  }
  async function fragment(id){
    if(!cache.has(id)){
      const job=fetch('scenario-02/'+id+'.html').then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).catch(e=>{cache.delete(id);throw e});
      cache.set(id,job);
    }
    return cache.get(id);
  }
  function leave(){
    if(roomScroll){window.removeEventListener('scroll',roomScroll);window.removeEventListener('resize',roomScroll);roomScroll=null}
    ++version;clearTimeout(timer);observer?.disconnect();overlay=null}
  async function open(slug,app){
    if(app)({go,toast,quickDialog}=app);
    const previous=current,wasInside=!!document.querySelector('.s-stage');
    leave();const token=version;
    current=Object.hasOwn(screens,slug)?slug:'start';
    if(wasInside && previous!==current && !history.state?.petPrevious)history.replaceState({petPrevious:previous},'');
    const main=document.getElementById('main');
    const stage=document.createElement('div');stage.className='s-stage';stage.setAttribute('aria-label','반려 캐릭터 만들기');
    try{
      const isOverlay=overlays.includes(current);
      const [base,extra]=await Promise.all([fragment(isOverlay?screens.compare:screens[current]),isOverlay?fragment(screens[current]):'']);
      if(token!==version)return;
      stage.innerHTML=base;main.replaceChildren(stage);frame=stage.firstElementChild;
      if(extra){const shade=document.createElement('div');shade.className='s-sheet-mask'+(current==='saved'?' s-confirm':'');shade.innerHTML=extra;
        Array.from(frame.children).forEach(n=>n.inert=true);frame.append(shade);shade.firstElementChild.setAttribute('role','dialog');shade.firstElementChild.setAttribute('aria-modal','true');
        shade.firstElementChild.style.pointerEvents='auto';shade.onclick=e=>{if(e.target===shade)navigate('compare')};overlay=shade.firstElementChild;}
      const rescale=()=>{frame.style.zoom=String(stage.clientWidth/390)};
      rescale();observer=new ResizeObserver(rescale);observer.observe(stage);
      stage.addEventListener('click',handleClick);
      stage.addEventListener('keydown',event=>{if(event.target.matches('input,button,textarea,[role=slider]'))return;if(['Enter',' '].includes(event.key)&&event.target.closest('[role=button]')){event.preventDefault();event.target.click()}});
      setup();
      document.title=(current.startsWith('room')?(draft.name||'두부')+'의 방':'반려 캐릭터 만들기')+' · 곁';
      if(isOverlay)overlay.querySelector('[role=button]')?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }catch(error){if(token!==version)return;main.replaceChildren(stage);const btn=document.createElement('button');btn.className='btn';btn.textContent='화면 다시 불러오기';btn.onclick=()=>open(current);stage.append(btn)}
  }
  function handleClick(e){
    const el=e.target.closest('[role=button]');if(!el||el.getAttribute('aria-disabled')==='true')return;
    if(callbacks.has(el)){callbacks.get(el)();return}
    const next=slugs[el.dataset.target];if(next)navigate(next);
  }
  function setup(){
    const root=overlay||frame;
    if(draft.name && draft.name!=='두부' && draft.name!=='김두부')root.querySelectorAll('.s-text>span').forEach(span=>{span.textContent=span.textContent.replace(/김두부|두부|보리/g,()=>draft.name)});
    const backs={name:'my',gender:'name',species:'gender',photos:'source',candidates:'photos',candidate:'photos',adjust:'candidates',tail:'candidate',compare:'adjust','compare-after':'adjust',habits:'compare','habits-selected':'compare',room:'my','room-toy':'my'};
    ['이전 화면','icon/back','WF/Icon/chevron-left'].forEach(n=>pick(layer(n),'뒤로',()=>back(backs[current]||'my')));
    if(current==='start'){timer=setTimeout(()=>{if(current==='start')navigate('name')},1400);return}
    if(['importing','progress'].includes(current)){
      frame.removeAttribute('role');frame.removeAttribute('tabindex');frame.removeAttribute('data-target');
      if(current==='importing'&&draft.provider)frame.querySelectorAll('.s-text>span').forEach(s=>s.textContent=s.textContent.replace('네이버',draft.provider));
      timer=setTimeout(()=>navigate(current==='importing'?'progress':'imported'),1700);return
    }
    if(current==='name'){
      const field=layer('Teks Field');field.removeAttribute('role');field.removeAttribute('tabindex');field.removeAttribute('data-target');
      layer('Frame 2010',field).hidden=true;
      const form=document.createElement('form');form.className='s-name';form.innerHTML='<input aria-label="반려동물 이름" maxlength="16" placeholder="이름을 입력해주세요." required><button aria-label="다음" type="submit">→</button>';
      form.elements[0].value=draft.name;form.onsubmit=e=>{e.preventDefault();const name=form.elements[0].value.trim();if(!name){form.elements[0].focus();return}draft.name=name;persist();navigate('gender')};field.append(form);return
    }
    if(current==='gender'){
      ['He','She'].forEach((s,i)=>hot(frame,38+i*150,322,144,145,s,()=>{draft.gender=s;persist();navigate('species')}));return
    }
    if(current.startsWith('species')){
      ['Dog','Cat','Ham','Rabbit','Bird','Etc.'].forEach((s,i)=>{
        const b=hot(frame,55+(i%2)*167,173+Math.floor(i/2)*161,112,116,s,()=>{if(s!=='Dog'){toast('이 시나리오는 강아지 두부와 함께해요.');return}draft.species=s;persist();if(current==='species')navigate('species-selected');else open(current)});
        if(current==='species-selected'&&s===draft.species)mark(b,true);
      });return
    }
    if(current.startsWith('companion')){
      layers('Option').forEach(node=>pick(node,node.textContent,()=>{draft.companion=node.textContent;persist();if(current==='companion')navigate('companion-selected');else layers('Option').forEach(n=>mark(n,n===node))}));return
    }
    if(current==='invite'){const envelope=Array.from(frame.children).find(n=>n.style.background.includes('webp'));pick(envelope,'초대장 열기',()=>navigate('envelope'))}
    if(['recipients','recipient'].includes(current)){setupShare();return}
    if(current==='cloud'){
      const names=['구글','네이버','카카오'];const options=names.map(n=>layer(n+' 연결'));
      options.forEach((node,i)=>pick(node,names[i],()=>{draft.provider=names[i];persist();options.forEach((el,j)=>mark(el,i===j))}));
      pick(layer('선택한 클라우드 연결하기'),'연결하기',()=>{draft.provider||='네이버';persist();toast('예시 사진으로 가져오기 과정을 체험해요.');navigate('importing')});return
    }
    if(current==='photos'){setupGallery();return}
    if(['candidate','candidates'].includes(current)){
      Array.from(frame.children).filter(n=>n.style.background.includes('webp')).forEach(n=>pick(n,'캐릭터 후보 선택',()=>navigate(current==='candidate'?'candidates':'candidate')));
    }
    if(['adjust','tail'].includes(current)){setupAdjustment();return}
    if(current==='studio'){
      ['귀','얼굴','꼬리'].forEach(part=>pick(layer(part+' 사진'),part+' 사진 선택',()=>{draft.part=part;persist();navigate('reference')}));
      pick(layer('귀 사진으로 시작'),'귀 사진으로 시작하기',()=>{draft.part='귀';persist();navigate('reference')});return
    }
    if(['reference','attached','strength','original'].includes(current)){
      setupReference();return
    }
    if(['compare','compare-after'].includes(current)){setupComparison();return}
    if(overlay){
      pick(layer('이 부분 다시 보정하기',overlay),'이 부분 다시 보정하기',()=>navigate('adjust'));
      pick(layer('확인했어요',overlay),'확인했어요',()=>navigate('compare'));
      pick(layer('보리 다시 보기',overlay),'저장한 모습 확인',()=>{draft.saved=true;persist();navigate('habits')});return
    }
    if(current.startsWith('habits')){setupHabits();return}
    if(current.startsWith('room'))setupRoom();
  }
  function setupGallery(){
    const photos=layers('Photo'),slots=Array.from(layer('Slots').children);
    const chosen=draft.photos.filter(i=>i<photos.length+uploads.length);draft.photos=chosen;
    function draw(){
      const items=[...photos,...layer('Gallery').querySelectorAll('.s-added')];
      items.forEach((el,i)=>{
        el.querySelectorAll('.s-photo-badge').forEach(b=>b.remove());layers('WF/StepBadge',el).forEach(b=>b.hidden=true);
        const pos=chosen.indexOf(i);mark(el,pos>=0);
        if(pos>=0){const badge=document.createElement('b');badge.className='s-photo-badge';badge.textContent=pos+1;el.append(badge)}
        pick(el,'사진 '+(i+1),()=>{if(pos>=0)chosen.splice(pos,1);else if(chosen.length<3)chosen.push(i);else{toast('사진은 세 장까지 고를 수 있어요.');return}persist();draw()})
      });
      slots.forEach((s,i)=>{
        s.querySelector('.s-slotpic')?.remove();Array.from(s.children).forEach(n=>n.hidden=true);
        const tile=items[chosen[i]];
        if(tile){
          const preview=document.createElement('div');preview.className='s-slotpic';
          const art=tile.querySelector('.s-crop')||Array.from(tile.querySelectorAll('.s-layer')).findLast(el=>el.style.background.includes('webp'));
          if(art){preview.innerHTML=art.outerHTML;const child=preview.firstElementChild;child.style.inset='0';child.style.transform='none';child.style.width=child.style.height='100%'}
          else if(tile.firstElementChild)preview.append(tile.firstElementChild.cloneNode(true));
          s.append(preview);pick(s,'선택한 사진 빼기',()=>{chosen.splice(i,1);persist();draw()});
        }else {s.removeAttribute('role');s.removeAttribute('tabindex');const label=document.createElement('span');label.className='s-slotpic';label.textContent=['정면','옆모습','전신'][i];label.style.cssText='display:grid;place-items:center;color:#86818e;font-size:13px';s.append(label)}
      });
    }
    const gallery=layer('Gallery');
    function addPhoto(url,i){
      const tile=document.createElement('div');tile.className='s-added';tile.style.cssText='position:absolute;width:110px;height:110px;border-radius:12px;overflow:hidden;left:'+((photos.length+i)%3*116)+'px;top:'+Math.floor((photos.length+i)/3)*116+'px';
      const img=new Image();img.src=url;img.style.cssText='width:100%;height:100%;object-fit:cover';tile.append(img);gallery.append(tile)
    }
    uploads.forEach(addPhoto);
    const upload=document.createElement('button');upload.className='s-upload';upload.textContent='내 사진 추가';upload.onclick=()=>chooseFile(true,files=>{
      for(const f of files){const url=URL.createObjectURL(f);addPhoto(url,uploads.length);uploads.push(url)}
      draw();gallery.scrollTop=gallery.scrollHeight
    });frame.append(upload);
    pick(layer('WF/Button'),'다음',()=>chosen.length===3?navigate('candidates'):toast('정면·옆모습·전신 사진 세 장을 골라주세요.'));draw()
  }
  function setupShare(){
    const recipients=layers('Share / 받는 사람');const select=el=>{draft.recipient=el.textContent.trim();persist();if(current==='recipients')navigate('recipient');else{recipients.forEach(n=>mark(n,n===el));setText(layer('선택한 사람에게 초대장 보내기'),draft.recipient+'에게 초대장 보내기')}};
    recipients.forEach(el=>pick(el,el.textContent,()=>select(el)));
    const search=layer('이름 또는 연락처 검색');if(search){const input=document.createElement('input');input.className='s-search';input.placeholder='이름 또는 연락처 검색';input.setAttribute('aria-label',input.placeholder);input.oninput=()=>recipients.forEach(n=>n.hidden=!n.textContent.includes(input.value.trim()));search.append(input)}
    const send=layer('선택한 사람에게 초대장 보내기');
    if(send){setText(send,(draft.recipient||'엄마')+'에게 초대장 보내기');pick(send,send.textContent,()=>shareInvite(true))}
    ['링크 복사','카카오톡','메시지','더보기'].forEach(label=>{const textNode=layer(label);if(textNode)pick(textNode.parentElement,label,()=>shareInvite(false,label==='링크 복사'))});
  }
  async function shareInvite(complete,copy=false){
    const url=new URL(location.href);url.hash='/scenario-02/photos';
    try{
      if(!copy&&navigator.share){await navigator.share({title:'곁 · 가족 초대장',text:'함께한 사진을 골라봐요.',url:url.href})}
      else {await navigator.clipboard.writeText(url.href);toast('초대 링크를 복사했어요. 가족에게 보내주세요.')}
      if(complete)navigate('invited')
    }catch(e){if(e.name!=='AbortError')toast('공유할 수 없어요. 브라우저의 공유 기능을 이용해 주세요.')}
  }
  function setupAdjustment(){
    const tabs=Array.from(layer('보정할 부위').children);
    tabs.forEach(tab=>pick(tab,tab.textContent,()=>{
      if(tab.dataset.layer==='귀'||tab.dataset.layer==='꼬리'){navigate(tab.dataset.layer==='귀'?'adjust':'tail');return}
      draft.part=tab.dataset.layer==='얼굴 무늬'?'얼굴':tab.dataset.layer;persist();navigate('reference')
    }));
    const options=Array.from(layer('귀 모양').children);
    options.forEach((node,i)=>pick(node,node.textContent,()=>{draft[current]=i;persist();options.forEach((n,k)=>mark(n,k===i));
      const pet=layer(current==='adjust'?'1번 화면의 보리 원본':'풍성한 꼬리 포메라니안');if(pet&&current==='adjust')pet.style.backgroundImage='url(scenario-02/art/'+(i===2?'6377509aa8bf':'f15c2d59cce9')+'.webp)'}));
    if(Number.isInteger(draft[current]))mark(options[draft[current]],true);
  }
  function setupReference(){
    const part=draft.part||'귀';
    if(part!=='귀')frame.querySelectorAll('.s-text>span').forEach(s=>s.textContent=s.textContent.replace(/귀가/g,part+' 부위가').replace(/귀/g,part));
    const changePhoto=()=>chooseFile(false,files=>{if(referenceUrl)URL.revokeObjectURL(referenceUrl);referenceUrl=URL.createObjectURL(files[0]);if(current==='reference')navigate('attached');else open('attached')});
    if(current==='reference'){pick(layer('사진 선택 예시'),'내 사진 선택',changePhoto);return}
    if(current==='attached'){
      pick(byId('43862'),'사진 바꾸기',changePhoto);pick(layer('원본 비교 누르기'),'사진 추가하기',changePhoto);
      const photo=layer('붙인 귀 사진');if(referenceUrl&&photo){photo.style.background='center/cover url('+referenceUrl+')';photo.replaceChildren()}return
    }
    const range=document.createElement('input');range.type='range';range.className='s-adjust';range.min='0';range.max='100';range.value=draft.strength;range.setAttribute('aria-label','사진 반영 정도');frame.append(range);
    ['변화량 트랙','변화량 50%','변화량 손잡이'].forEach(n=>{if(layer(n))layer(n).hidden=true});
    const picture=Array.from(layer('3D 보리 무대').children).findLast(el=>el.style.background.includes('webp'));
    const originalArt='url(scenario-02/art/f15c2d59cce9.webp)';
    let before;if(picture){before=picture.cloneNode(false);before.removeAttribute('data-id');before.style.backgroundImage=originalArt;picture.before(before)}
    function strength(){draft.strength=Number(range.value);if(picture)picture.style.opacity=draft.strength/100;persist()}
    range.oninput=strength;strength();
    const hold=layer('원본 비교 누르기');pick(hold,'꾹 눌러 원본 보기',()=>{});
    const show=()=>{if(picture)picture.style.opacity=0};const hide=()=>strength();
    hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);show()};hold.onpointerup=hold.onpointercancel=hide;
    hold.onkeydown=e=>{if(e.key===' '||e.key==='Enter')show()};hold.onkeyup=hide;hold.onblur=hide;
  }
  function setupComparison(){
    pick(layer('다시 보정하기'),'다시 보정하기',()=>navigate('adjust'));
    const card=layer('밀어서 전후 비교'),handle=layer('비교 손잡이'),mask=layer('보정 전 가림막'),line=layer('비교 경계선');
    let x=current==='compare'?171:64;
    function draw(next){
      x=Math.max(1,Math.min(341,next));mask.style.width=x+'px';line.style.transform='translate('+x+'px,0)';
      handle.style.transform='translate('+(x-22)+'px,128px)';handle.setAttribute('aria-valuenow',String(Math.round(x/342*100)))
    }
    handle.setAttribute('role','slider');handle.setAttribute('aria-label','보정 전후 비교');handle.setAttribute('aria-valuemin','0');handle.setAttribute('aria-valuemax','100');handle.tabIndex=0;handle.style.touchAction='none';
    const move=e=>{const rect=card.getBoundingClientRect();draw((e.clientX-rect.left)*342/rect.width)};
    handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);move(e)};
    handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))move(e)};
    handle.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();draw(e.key==='Home'?1:e.key==='End'?341:x+(e.key==='ArrowLeft'?-12:12))}};draw(x);
  }
  function setupHabits(){
    const nodes=layers('WF/Chip');const refresh=()=>{nodes.forEach(n=>{const on=draft.habits.includes(n.textContent.trim());mark(n,on);n.style.background=on?'#cfe5ff':'#f5f7fa'});
      const caption=layer('꼬리 흔들기 · 간식 기다리기');setText(caption,draft.habits.join(' · '))};
    nodes.forEach(n=>pick(n,n.textContent,()=>{const label=n.textContent.trim();draft.habits=draft.habits.includes(label)?draft.habits.filter(h=>h!==label):[...draft.habits,label];persist();
      if(current==='habits')navigate('habits-selected');else refresh()}));refresh();
  }
  function setupRoom(){
    const stage=layer('두부의 3D 방 · 미리보기'),petAction=layer('Frame 33743');
    function pet(){
      draft.energy=draft.energy>=100?80:Math.min(100,draft.energy+4);persist();setText(layer('에너지 수치'),String(draft.energy));
      const heart=document.createElement('b');heart.className='s-heart';heart.textContent='♥';stage.append(heart);setTimeout(()=>heart.remove(),950)
    }
    setText(layer('에너지 수치'),String(draft.energy));pick(petAction,'쓰다듬기',pet);
    const subtitle=layer('꼬리 흔들기 · 간식 기다리기를 좋아해요');if(draft.habits.length)setText(subtitle,draft.habits.join(' · ')+'를 좋아해요');else setText(subtitle,'두부가 방에서 기다리고 있어요');
    pick(layer('Group 33804'),'뒤로',()=>go('home'));
    const quick=layer('Quick actions');
    [['오늘 기록','memo'],['사진 모으기','photo'],['소리 채집','sound']].forEach(([n,k])=>pick(layer(n,quick),n,()=>quickDialog(k)));
    const gnb=layer('GNB · 54번 동일 · Home');
    [['함께','together'],['기록','record'],['홈','home'],['준비','prepare'],['마이','my']].forEach(([n,k])=>pick(layer(n,gnb),n,()=>go(k)));
    frame.style.height='937px';
    roomScroll=()=>{
      const bounds=frame.getBoundingClientRect(),scale=bounds.width/390;
      const top=Math.min(839,Math.max(0,(innerHeight-bounds.top)/scale-98));
      gnb.style.transform='translate(15px,'+top+'px)';
    };
    gnb.style.backdropFilter='blur(14px)';roomScroll();
    window.addEventListener('scroll',roomScroll,{passive:true});window.addEventListener('resize',roomScroll);
    if(current==='room-toy'){
      const item=new Image();item.alt='애착물건';item.src='assets/bori-mouse-toy.png';
      item.style.cssText='position:absolute;width:65px;left:218px;top:321px;pointer-events:none';stage.append(item);
      pick(layer('Frame 33746'),'애착물건 치우기',()=>navigate('room'));
      const tools=layers('드롭다운 · 굿즈',stage);
      pick(tools[0],'메모리얼 굿즈',()=>go('goods/pendant'));pick(tools[1],'모습 다듬기',()=>navigate('adjust'))
    }
    const control=layer('원본 비교 누르기',stage);
    if(control)pick(control,control.textContent.trim()||'보정 화면으로',()=>navigate('strength'));
  }
  return {open,leave};
})();
