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
  let version=0, timer, observer, current, frame, overlay;
  const draftKey='gyeot:scenario-02';
  let draft={name:'',species:'Dog',photos:[1,4],habits:['꼬리 흔들기','간식 기다리기'],strength:50,energy:88};
  try {Object.assign(draft, JSON.parse(localStorage.getItem(draftKey)||'{}'))} catch {}
  const uploads=[], callbacks=new WeakMap();
  let referenceUrl='';
  const artworkLoads = new Map();
  async function loadArtwork(root) {
    const tasks = [];
    for (const node of root.querySelectorAll('[style*="url("],img[src]')) {
      const urls = node.tagName === 'IMG' ? [node.src] :
        Array.from(node.style.backgroundImage.matchAll(/url\(["']?([^)"']+)/g), m => m[1]);
      const url = urls[devicePixelRatio > 1 && urls.length > 1 ? 1 : 0];
      if (!url) continue;
      if (!artworkLoads.has(url)) {
        const image = new Image();
        image.src = url;
        artworkLoads.set(url, image.decode().catch(() => artworkLoads.delete(url)));
      }
      tasks.push(artworkLoads.get(url));
    }
    await Promise.all(tasks);
  }
  function applyName(root) {
    if (!draft.name) return;
    const name = draft.name;
    const last = Array.from(name).at(-1).codePointAt(0);
    const finalConsonant = last >= 0xac00 && last <= 0xd7a3 ? (last-0xac00)%28 !== 0 : null;
    const particles = {는:['은','는'],가:['이','가'],를:['을','를'],와:['과','와']};
    function personalize(text) {
      return text.replace(/(?:김두부|두부|보리)(는|가|를|와)?/g, (_,suffix) =>
        name + (suffix && finalConsonant !== null ? particles[suffix][finalConsonant ? 0 : 1] : suffix || ''));
    }
    for (const span of root.querySelectorAll('.s-text > span')) {
      if (!/김두부|두부|보리/.test(span.textContent)) continue;
      span.textContent = personalize(span.textContent);
      span.title = span.textContent;
      span.parentElement.classList.add('s-named');
    }
    root.querySelectorAll('[aria-label]').forEach(node => {
      node.setAttribute('aria-label',personalize(node.getAttribute('aria-label')));
    });
  }
  function persist(){try{localStorage.setItem(draftKey,JSON.stringify(draft))}catch{}}
  // Each choice within one screen occupies one browser-history entry.
  const sameStep = {
    'species-selected':'species', 'companion-selected':'companion',
    recipient:'recipients', 'backup-selected':'backup', progress:'importing', imported:'importing',
    candidate:'candidates', tail:'adjust', original:'strength', 'compare-after':'compare',
    'habits-selected':'habits', 'room-toy':'room'
  };
  // For direct links, provide a route back even when there is no prior in-app visit.
  const parentStep = {
    name:'start', gender:'name', species:'gender', companion:'species', source:'companion',
    album:'source', invite:'album', envelope:'invite', recipients:'envelope', invited:'recipients',
    backup:'invited', cloud:'backup', importing:'cloud', photos:'source', candidates:'photos',
    adjust:'candidates', studio:'adjust', reference:'studio', attached:'reference',
    strength:'attached', compare:'adjust', 'ear-details':'compare', 'face-details':'compare',
    saved:'compare', habits:'compare', room:'habits'
  };
  const step = screen => sameStep[screen] || screen;
  const address = screen => '#/scenario-02/' + screen;
  let renderApp;

  function initializeHistory(){
    if(!/^#\/?scenario-02(?:[/?]|$)/.test(location.hash))return;
    const navigation=performance.getEntriesByType('navigation')[0];
    if(navigation?.type==='reload'){
      history.replaceState({petScreen:'start',petParent:null},'',address('start'));
    }
  }
  function ensureHistory(screen){
    if(history.state?.petScreen===screen)return;
    const path=[screen];
    while(parentStep[step(path[0])])path.unshift(parentStep[step(path[0])]);
    path.forEach((name,index)=>{
      const state={petScreen:name,petParent:path[index-1]||null};
      if(name==='start' && path.length>1)state.splashSeen=true;
      if(index===0)history.replaceState(state,'',address(name));
      else history.pushState(state,'',address(name));
    });
  }
  function back(){
    if(!history.state?.petParent)return;
    clearTimeout(timer);
    history.back();
  }
  function navigate(name){
    if(name===current)return;
    clearTimeout(timer);
    const entry=history.state;
    if(entry?.petParent===name){back();return}
    const replace=step(name)===step(current);
    const state={petScreen:name,petParent:replace?entry?.petParent:current};
    if(replace)history.replaceState(state,'',address(name));
    else history.pushState(state,'',address(name));
    renderApp();
  }
  function installBack(){
    // Reuse Scenario 01's actual navigation link, including its icon and accessible name.
    const control=document.querySelector('#header a[aria-label="뒤로가기"]').cloneNode(true);
    control.classList.add('s-back');
    control.href=address(history.state.petParent);
    control.onclick=e=>{e.preventDefault();e.stopPropagation();back()};
    for(const name of ['뒤로가기','뒤로','이전 화면','icon/back','WF/Icon/chevron-left']){
      const old=layer(name);if(old)old.hidden=true;
    }
    if(current.startsWith('room'))frame.querySelector(':scope > [data-layer="Group 33804"]').hidden=true;
    (overlay?.parentElement||frame).append(control);
  }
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
      const job=fetch('scenario-02/'+id+'.html?v=art-fit-1').then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).catch(e=>{cache.delete(id);throw e});
      cache.set(id,job);
    }
    return cache.get(id);
  }
  function leave(){
    ++version;clearTimeout(timer);observer?.disconnect();overlay=null}
  async function open(slug,app){
    if(app)({go,toast,quickDialog,render:renderApp}=app);
    leave();const token=version;
    current=Object.hasOwn(screens,slug)?slug:'start';
    ensureHistory(current);
    const main=document.getElementById('main');
    const previousStage=main.querySelector('.s-stage');if(previousStage)previousStage.inert=true;
    const stage=document.createElement('div');stage.className='s-stage';stage.dataset.route=current;stage.setAttribute('aria-label','반려 캐릭터 만들기');
    try{
      const isOverlay=overlays.includes(current);
      const baseKey = current==='species-selected' && draft.species!=='Dog' ? 'species' : current;
      const [base,extra]=await Promise.all([fragment(isOverlay?screens.compare:screens[baseKey]),isOverlay?fragment(screens[current]):'']);
      if(token!==version)return;
      stage.innerHTML=base;
      if(extra)stage.insertAdjacentHTML('beforeend',extra);
      await loadArtwork(stage);
      if(token!==version)return;
      if(extra)stage.lastElementChild.remove();
      main.replaceChildren(stage);frame=stage.firstElementChild;
      if(extra){const shade=document.createElement('div');shade.className='s-sheet-mask'+(current==='saved'?' s-confirm':'');shade.innerHTML=extra;
        Array.from(frame.children).forEach(n=>n.inert=true);frame.append(shade);shade.firstElementChild.setAttribute('role','dialog');shade.firstElementChild.setAttribute('aria-modal','true');
        shade.firstElementChild.style.pointerEvents='auto';shade.onclick=e=>{if(e.target===shade)back()};overlay=shade.firstElementChild;}
      const shareSheet=layer('초대장 공유 바텀시트');
      if(shareSheet && !previousStage?.querySelector('[data-layer="초대장 공유 바텀시트"]')){
        shareSheet.classList.add('s-sheet-enter');
        layer('배경 딤 · 탭하여 닫기').classList.add('s-dim-enter');
      }
      if(overlay && current!=='saved') overlay.classList.add('s-sheet-enter');
      const rescale=()=>{frame.style.zoom=String(stage.clientWidth/390)};
      rescale();observer=new ResizeObserver(rescale);observer.observe(stage);
      stage.addEventListener('click',handleClick);
      stage.addEventListener('keydown',event=>{if(event.target.matches('input,button,textarea,[role=slider]'))return;if(['Enter',' '].includes(event.key)&&event.target.closest('[role=button]')){event.preventDefault();event.target.click()}});
      setup();
      document.title=(current.startsWith('room')?(draft.name||'두부')+'의 방':'반려 캐릭터 만들기')+' · 곁';
      if(isOverlay){overlay.tabIndex=-1;overlay.focus({preventScroll:true})}
      window.scrollTo(0,0);
    }catch(error){if(token!==version)return;main.replaceChildren(stage);const btn=document.createElement('button');btn.className='btn';btn.textContent='화면 다시 불러오기';btn.onclick=()=>open(current);stage.append(btn)}
  }
  function handleClick(e){
    const el=e.target.closest('[role=button]');if(!el||el.getAttribute('aria-disabled')==='true')return;
    if(callbacks.has(el)){callbacks.get(el)();return}
    const save=el.closest('[data-layer="이 모습으로 저장하기"]');
    if(save && ['compare','compare-after'].includes(current)){navigate('saved');return}
    const next=slugs[el.dataset.target];if(next)navigate(next);
  }
  function setupPhotoSources(){
    const selected=new Set(draft.photoSources || []);
    const next=layer('WF/Button');
    const choices=[
      ['local','내 앨범에서 불러오기'],
      ['cloud','이전 폰 · 클라우드 연결'],
      ['family','가족 초대하고 사진 받기']
    ];
    layer('Group 33801')?.remove();
    layer('Rectangle 76')?.remove();
    const controls=choices.map(([key,label])=>{
      const card=layer(label).closest('[data-layer="Option"]');
      const check=card.firstElementChild;
      check.replaceChildren();
      Object.assign(check.style,{display:'grid',placeItems:'center',background:'white',borderRadius:'50%',color:'#45414e',fontSize:'15px',fontWeight:'700'});
      pick(card,label,()=>{
        if(selected.has(key))selected.delete(key);else selected.add(key);
        draft.photoSources=[...selected];persist();refresh();
      });
      return {key,card,check};
    });
    function refresh(){
      for(const {key,card,check} of controls){
        const on=selected.has(key);
        card.setAttribute('aria-pressed',String(on));
        card.style.backgroundColor=on?'#aed3fe':'#fff';
        card.style.boxShadow='inset 0 0 0 1px '+(on?'#aed3fe':'#c4c4c4');
        check.style.boxShadow=on?'none':'inset 0 0 0 1.5px #dce5ef';
        check.textContent=on?'✓':'';
      }
      next.setAttribute('aria-disabled',String(!selected.size));
      next.style.opacity=selected.size?'1':'.45';
    }
    pick(next,'다음',()=>{
      if(selected.size)navigate(selected.has('family')?'invite':selected.has('cloud')?'backup':'photos');
    });
    refresh();
  }
  function startImportProgress(){
    const label=byId('33749');
    const track=byId('33750');
    const fill=byId('33751');
    let percent=0;
    function advance(){
      percent++;
      setText(label,'사진을 '+percent+'% 가져왔어요\n'+(percent===100?'불러오기가 완료됐어요':'조금만 더 기다려주세요'));
      track.setAttribute('aria-valuenow',String(percent));
      fill.style.width=percent+'%';
      timer=percent===100 ? setTimeout(()=>navigate('imported'),450) : setTimeout(advance,35);
    }
    timer=setTimeout(advance,150);
  }
  function setup(){
    const root=overlay||frame;
    applyName(frame);
    if(current==='start'){
      if(!history.state.splashSeen){
        history.replaceState({...history.state,splashSeen:true},'');
        timer=setTimeout(()=>navigate('name'),3400);
      }
      return;
    }
    if(current !== 'name') installBack();
    if(['importing','progress'].includes(current)){
      frame.removeAttribute('role');frame.removeAttribute('tabindex');frame.removeAttribute('data-target');
      if(current==='importing'&&draft.provider)frame.querySelectorAll('.s-text>span').forEach(s=>s.textContent=s.textContent.replace('네이버',draft.provider));
      if(current==='progress') startImportProgress();
      else timer=setTimeout(()=>navigate('progress'),1700);
      return
    }
    if(current==='name'){
      const field=layer('Teks Field');field.removeAttribute('role');field.removeAttribute('tabindex');field.removeAttribute('data-target');
      layer('Frame 2010',field).hidden=true;
      const form=document.createElement('form');
      form.id='pet-name-form';form.className='s-name';
      form.innerHTML='<input aria-label="반려동물 이름" autocomplete="off" enterkeyhint="next" required>';
      const input=form.elements[0];
      input.value=history.state.enteredPetName||'';
      const next=document.createElement('button');
      next.type='submit';next.setAttribute('form',form.id);next.className='s-name-next';next.textContent='다음';
      const update=()=>{next.hidden=!input.value.trim()};
      input.addEventListener('input',update);update();
      form.onsubmit=e=>{
        e.preventDefault();
        const name=input.value.trim();
        if(!name){input.focus();return}
        history.replaceState({...history.state,enteredPetName:name},'');
        draft.name=name;draft.visitedPhotoStudio=false;persist();navigate('gender');
      };
      field.append(form);frame.append(next);return
    }
    if(current==='gender' || current.startsWith('species')){
      const gender=current==='gender';
      // Arc start and end angles follow the rotated ellipse layers in the GUI.
      const choices=gender ? [
        ['He',37,15,345],['She',38,15,345]
      ] : [
        ['Dog',37,21,340],['Cat',42,21,340],['Ham',47,23,338],
        ['Rabbit',48,21,317],['Bird',53,23,338],['Etc.',54,21,340]
      ];
      let next;
      if(gender){
        next=hot(frame,25,746,340,52,'다음',()=>navigate('species'));
        next.textContent='다음';
        Object.assign(next.style,{borderRadius:'24px',background:'#aed3fe',fontSize:'16px',fontWeight:'700',color:'#45414e'});
      }
      const controls=choices.map(([name,ellipse,start,end],i)=>{
        const ring=layer('Ellipse '+ellipse);
        ring.style.maskImage='conic-gradient(from 90deg, transparent '+start+'deg, black '+(start+0.4)+'deg '+(end-0.4)+'deg, transparent '+end+'deg)';
        const label=layer(name);
        label.removeAttribute('role');label.removeAttribute('tabindex');label.removeAttribute('data-target');
        const x=gender?44+i*152:60+(i%2)*168;
        const y=gender?383:251+Math.floor(i/2)*161;
        const button=hot(frame,x,y,gender?136:104,gender?138:118,name,()=>{
          if(gender){draft.gender=name;persist();refresh();return}
          draft.species=name;persist();
          if(current==='species')navigate('species-selected');else open(current);
        });
        return {name,ring,button};
      });
      function refresh(){
        for(const {name,ring,button} of controls){
          const selected=gender?draft.gender===name:current==='species-selected'&&draft.species===name;
          button.setAttribute('aria-pressed',String(selected));
          ring.style.boxShadow=selected?'inset 0 0 0 2px #80b8fa':'';
        }
        if(next)next.hidden=!draft.gender;
      }
      refresh();return
    }
    if(current.startsWith('companion')){
      layers('Option').forEach(node=>pick(node,node.textContent,()=>{draft.companion=node.textContent;persist();if(current==='companion')navigate('companion-selected');else layers('Option').forEach(n=>mark(n,n===node))}));return
    }
    if(current==='source'||current==='album'){setupPhotoSources();return}
    if(current==='invited'&&Array.isArray(draft.photoSources)){
      pick(layer('WF/Button'),'확인',()=>navigate(draft.photoSources.includes('cloud')?'backup':'photos'));return
    }
    if(current==='invite')pick(byId('28452'),'초대장 열기',()=>navigate('envelope'));
    if(current==='envelope')pick(byId('29469'),'초대장 보내기',()=>navigate('recipients'));
    if(['recipients','recipient'].includes(current)){setupShare();return}
    if(current==='cloud'){
      const names=['구글','네이버','카카오'];
      const options=names.map(name=>layer(name+' 연결'));
      const connect=layer('선택한 클라우드 연결하기');
      function selectProvider(name){
        connect.setAttribute('aria-disabled',String(!name));
        connect.style.opacity=name?'1':'.45';
        draft.provider=name;
        options.forEach((node,i)=>node.setAttribute('aria-pressed',String(names[i]===name)));
        persist();
      }
      options.forEach((node,i)=>{
        node.classList.add('s-provider');
        pick(node,names[i],()=>selectProvider(names[i]));
      });
      selectProvider('');
      pick(connect,'연결하기',()=>{if(!draft.provider)return;toast('예시 사진으로 가져오기 과정을 체험해요.');navigate('importing')});return
    }
    if(current==='photos'){setupGallery();return}
    if(['candidate','candidates'].includes(current)){
      const original = current==='candidates';
      pick(layer('Ellipse 45'),original?'돌려서 보기':'정면으로 보기',()=>navigate(original?'candidate':'candidates'));
      const main = Array.from(frame.children).find(n=>n.dataset.artwork && parseFloat(n.style.width)>160);
      pick(main,'다른 모습 보기',()=>navigate(original?'candidate':'candidates'));
      const thumbs=Array.from(frame.children).filter(n=>n.dataset.artwork && parseFloat(n.style.width)<100);
      thumbs.forEach((node,index)=>pick(node,'캐릭터 후보 '+(index+1),()=>{
        const route=index===0?'candidates':'candidate';
        if(current!==route)navigate(route);
        else if(main)main.style.backgroundImage=node.style.backgroundImage;
      }));
    }
    if(['adjust','tail'].includes(current)){setupAdjustment();return}
    if(current==='studio'){
      draft.visitedPhotoStudio=true;persist();
      ['귀','얼굴','꼬리'].forEach(part=>pick(layer(part+' 사진'),part+' 사진 선택',()=>{draft.part=part;persist();navigate('reference')}));
      pick(layer('귀 사진으로 시작'),'귀 사진으로 시작하기',()=>{draft.part='귀';persist();navigate('reference')});return
    }
    if(['reference','attached','strength','original'].includes(current)){
      setupReference();return
    }
    if(['compare','compare-after'].includes(current)){setupComparison();return}
    if(overlay){
      pick(layer('이 부분 다시 보정하기',overlay),'이 부분 다시 보정하기',()=>navigate('adjust'));
      pick(layer('확인했어요',overlay),'확인했어요',back);
      pick(layer('보리 다시 보기',overlay),'저장한 모습 확인',()=>{draft.saved=true;persist();navigate('habits')});return
    }
    if(current.startsWith('habits')){setupHabits();return}
    if(current.startsWith('room'))setupRoom();
  }
  function setupGallery(){
    const photos=layers('Photo'),slots=Array.from(layer('Slots').children);
    const chosen=draft.photos.filter(i=>i<photos.length+uploads.length);draft.photos=chosen;
    const emptySlot = slots[2].cloneNode(true);
    function draw(){
      const items=[...photos,...layer('Gallery').querySelectorAll('.s-added')];
      items.forEach((el,i)=>{
        el.querySelectorAll('.s-photo-badge').forEach(b=>b.remove());layers('WF/StepBadge',el).forEach(b=>b.hidden=true);
        const pos=chosen.indexOf(i);mark(el,pos>=0);
        if(pos>=0){const badge=document.createElement('b');badge.className='s-photo-badge';badge.textContent=pos+1;el.append(badge)}
        pick(el,'사진 '+(i+1),()=>{if(pos>=0)chosen.splice(pos,1);else if(chosen.length<3)chosen.push(i);else{toast('사진은 세 장까지 고를 수 있어요.');return}persist();draw()})
      });
      slots.forEach((s,i)=>{
        s.querySelectorAll('.s-slotpic').forEach(el=>el.remove());Array.from(s.children).forEach(n=>n.hidden=true);
        const tile=items[chosen[i]];
        if(tile){
          const preview=document.createElement('div');preview.className='s-slotpic';
          const source=tile.querySelector('.s-crop img, :scope > img');
          if(source){const img=new Image();img.alt='';img.src=source.currentSrc||source.src;preview.append(img)}
          s.append(preview);pick(s,'선택한 사진 빼기',()=>{chosen.splice(i,1);persist();draw()});
        }else {s.removeAttribute('role');s.removeAttribute('tabindex');s.removeAttribute('aria-label');
          const empty=document.createElement('div');empty.className='s-slotpic';empty.style.inset='0';
          for(const child of emptySlot.children)empty.append(child.cloneNode(true));
          empty.querySelectorAll('[data-id]').forEach(el=>el.removeAttribute('data-id'));
          setText(empty,['정면','옆모습','전신'][i]);s.append(empty)}
      });
    }
    const gallery=layer('Gallery');
    function addPhoto(url,i){
      const tile=document.createElement('div');tile.className='s-added';tile.style.cssText='position:absolute;width:110px;height:110px;border-radius:12px;overflow:hidden;left:'+((photos.length+i)%3*116)+'px;top:'+Math.floor((photos.length+i)/3)*116+'px';
      const img=new Image();img.src=url;img.style.cssText='width:100%;height:100%;object-fit:contain';tile.append(img);gallery.append(tile)
    }
    uploads.forEach(addPhoto);
    const upload=document.createElement('button');upload.className='s-upload';upload.textContent='내 사진 추가';upload.onclick=()=>chooseFile(true,files=>{
      for(const f of files){const url=URL.createObjectURL(f);addPhoto(url,uploads.length);uploads.push(url)}
      draw();gallery.scrollTop=gallery.scrollHeight
    });frame.append(upload);
    pick(layer('WF/Button'),'다음',()=>chosen.length===3?navigate('candidates'):toast('정면·옆모습·전신 사진 세 장을 골라주세요.'));draw()
  }
  function setupShare(){
    const recipients=layers('Share / 받는 사람');
    const nameOf=node=>layer('가족',node).textContent.trim();
    const send=layer('선택한 사람에게 초대장 보내기');
    function updateSelection(){
      recipients.forEach(node=>node.setAttribute('aria-pressed',String(current==='recipient'&&nameOf(node)===draft.recipient)));
      if(!send)return;
      const label=draft.recipient+'에게 초대장 보내기';
      setText(send,label);
      pick(send,label,()=>navigate('invited'));
    }
    recipients.forEach(node=>pick(node,nameOf(node),()=>{
      draft.recipient=nameOf(node);persist();
      if(current==='recipients')navigate('recipient');
      else updateSelection();
    }));
    if(current==='recipient'&&!recipients.some(node=>nameOf(node)===draft.recipient))draft.recipient=nameOf(recipients[0]);
    const inner=send?.querySelector('[data-target]');
    if(inner)for(const attr of ['role','tabindex','data-target','aria-label'])inner.removeAttribute(attr);
    updateSelection();
    const search=layer('이름 또는 연락처 검색');if(search){const input=document.createElement('input');input.className='s-search';input.placeholder='이름 또는 연락처 검색';input.setAttribute('aria-label',input.placeholder);input.oninput=()=>recipients.forEach(n=>n.hidden=!n.textContent.includes(input.value.trim()));search.append(input)}
    ['링크 복사','카카오톡','메시지','더보기'].forEach(label=>{const textNode=layer(label);if(textNode)pick(textNode.parentElement,label,()=>shareInvite(label==='링크 복사'))});
  }
  async function shareInvite(copy=false){
    const url=new URL(location.href);url.hash='/scenario-02/photos';
    try{
      if(!copy&&navigator.share){await navigator.share({title:'곁 · 가족 초대장',text:'함께한 사진을 골라봐요.',url:url.href})}
      else {await navigator.clipboard.writeText(url.href);toast('초대 링크를 복사했어요. 가족에게 보내주세요.')}
    }catch(e){if(e.name!=='AbortError')toast('공유할 수 없어요. 브라우저의 공유 기능을 이용해 주세요.')}
  }
  function setupAdjustment(){
    const tabs=Array.from(layer('보정할 부위').children);
    tabs.forEach(tab=>pick(tab,tab.textContent,()=>{
      if(tab.dataset.layer==='귀'||tab.dataset.layer==='꼬리'){navigate(tab.dataset.layer==='귀'?'adjust':'tail');return}
      draft.part=tab.dataset.layer==='얼굴 무늬'?'얼굴':tab.dataset.layer;persist();navigate('reference')
    }));
    const group=layer('귀 모양');
    for(const attr of ['role','tabindex','data-target','aria-label'])group.removeAttribute(attr);
    const options=Array.from(group.children);
    const tail=current==='tail';
    const previews=Array.from(frame.querySelectorAll(':scope > [data-layer$="귀 미리보기"] > [data-artwork]'));
    const pet=byId(tail?'36438':'35577');
    if(draft.visitedPhotoStudio&&!tail)pet.style.backgroundImage='url(scenario-02/art/6377509aa8bf.webp)';
    let detail;
    if(!tail){
      detail=document.createElement('div');detail.className='s-ear-detail';detail.hidden=true;
      layer('보리 미리보기').append(detail);
    }
    function preview(index){
      options.forEach((node,i)=>{
        node.setAttribute('aria-pressed',String(i===index));
        node.classList.add('s-shape-choice');
      });
      if(tail){
        const choice=previews[index];
        pet.style.backgroundImage=draft.visitedPhotoStudio
          ? 'url(scenario-02/art/'+choice.dataset.artwork+'-refined.webp?v=right-ear)'
          : choice.style.backgroundImage;
      }
      else{
        detail.hidden=false;
        detail.style.backgroundImage=previews[index].style.backgroundImage;
        detail.setAttribute('role','img');detail.setAttribute('aria-label',options[index].textContent.trim()+' 미리보기');
      }
    }
    options.forEach((node,i)=>pick(node,node.textContent,()=>{
      draft[current]=i;persist();preview(i);
    }));
    preview(options[draft[current]]?draft[current]:0);
    pick(layer('Ellipse 45'),tail?'정면으로 보기':'돌려서 보기',()=>navigate(tail?'adjust':'tail'));
  }
  // Draw the registered ear frames over a stationary portrait so the face never doubles.
  function prepareEarPreview(picture,initial){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=584;
    Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',pointerEvents:'none'});
    const ctx=canvas.getContext('2d');
    let amount=initial,ready=false;
    const portrait=new Image(),ears=new Image();
    portrait.src='scenario-02/art/6377509aa8bf.webp';
    ears.src='scenario-02/art/right-ear-motion.webp';
    function draw(value){
      amount=value;
      if(!ready)return;
      ctx.clearRect(0,0,584,584);
      ctx.drawImage(portrait,0,0,584,584);
      ctx.clearRect(296,0,156,140);
      const frameIndex=Math.round(value/5);
      ctx.drawImage(ears,frameIndex*156,0,156,140,296,0,156,140);
    }
    Promise.all([portrait.decode(),ears.decode()]).then(()=>{
      if(!picture.isConnected||!ctx)return;
      ready=true;draw(amount);
      picture.style.backgroundImage='none';
      picture.append(canvas);
      picture.parentElement.querySelector('[data-artwork="f15c2d59cce9"]')?.setAttribute('hidden','');
    }).catch(()=>{});
    return draw;
  }
  function setupReference(){
    const part=draft.part||'귀';
    if(part!=='귀')frame.querySelectorAll('.s-text>span').forEach(s=>s.textContent=s.textContent.replace(/귀가/g,part+' 부위가').replace(/귀/g,part));
    const changePhoto=()=>chooseFile(false,files=>{if(referenceUrl)URL.revokeObjectURL(referenceUrl);referenceUrl=URL.createObjectURL(files[0]);if(current==='reference')navigate('attached');else open('attached')});
    if(current==='reference'){
      const sample=layer('사진 선택 예시');
      if(part==='귀')sample.classList.add('s-ear-sample');
      const selectExample=()=>{if(referenceUrl)URL.revokeObjectURL(referenceUrl);referenceUrl='';navigate('attached')};
      pick(sample,'예시 사진 선택',selectExample);
      pick(layer('예시 사진 선택'),'이 사진 붙이기',selectExample);
      return
    }
    if(current==='attached'){
      pick(byId('43862'),'사진 바꾸기',()=>navigate('reference'));pick(layer('원본 비교 누르기'),'사진 추가하기',changePhoto);
      const photo=layer('붙인 귀 사진');
      if(referenceUrl||part==='귀'){
        const image=new Image();image.src=referenceUrl||'scenario-02/art/folded-pomeranian-ear.jpeg';image.alt=referenceUrl?part+' 참고 사진':'귀 끝이 앞으로 접힌 포메라니안';
        photo.classList.add('s-attached-photo');photo.replaceChildren(image);
      }return
    }
    const range=document.createElement('input');range.type='range';range.className='s-adjust';range.min='0';range.max='100';range.value=draft.strength;range.setAttribute('aria-label','사진 반영 정도');frame.append(range);
    pick(layer('보정 저장'),'이 모습으로 적용',()=>{draft.visitedPhotoStudio=true;persist();navigate('tail')});
    const fill=layer('변화량 50%'),knob=layer('변화량 손잡이');
    const paintTrack=()=>{const width=322*Number(range.value)/100;fill.style.width=width+'px';knob.style.transform='translate('+(22+width)+'px,575px)'};
    const picture=Array.from(layer('3D 보리 무대').children).findLast(el=>el.style.background.includes('webp'));
    const originalArt='url(scenario-02/art/f15c2d59cce9.webp)';
    const earPreview=part==='귀'&&picture?prepareEarPreview(picture,Number(range.value)):null;
    let before;if(picture&&!earPreview){before=picture.cloneNode(false);before.removeAttribute('data-id');before.style.backgroundImage=originalArt;picture.before(before)}
    function strength(){paintTrack();if(earPreview)earPreview(Number(range.value));else if(picture)picture.style.opacity=current==='original'?0:Number(range.value)/100}
    range.oninput=()=>{draft.strength=Number(range.value);strength();persist()};strength();
    const hold=layer('원본 비교 누르기');pick(hold,'꾹 눌러 원본 보기',()=>{});
    const show=()=>{if(earPreview)earPreview(0);else if(picture)picture.style.opacity=0};const hide=()=>strength();
    hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);show()};hold.onpointerup=hold.onpointercancel=hide;
    hold.onkeydown=e=>{if(e.key===' '||e.key==='Enter')show()};hold.onkeyup=hide;hold.onblur=hide;
  }
  function setupComparison(){
    pick(layer('다시 보정하기'),'다시 보정하기',()=>navigate('adjust'));
    const card=layer('밀어서 전후 비교'),handle=layer('비교 손잡이'),mask=layer('보정 전 가림막'),line=layer('비교 경계선');
    let x=current==='compare'?171:28;
    function draw(next){
      x=Math.max(1,Math.min(341,next));mask.style.width=x+'px';line.style.transform='translate('+(x-1)+'px,0)';
      handle.style.transform='translate('+(x-22)+'px,128px)';handle.setAttribute('aria-valuenow',String(Math.round(x/342*100)))
    }
    handle.setAttribute('role','slider');handle.setAttribute('aria-label','보정 전후 비교');handle.setAttribute('aria-valuemin','0');handle.setAttribute('aria-valuemax','100');handle.tabIndex=0;handle.style.touchAction='none';
    const move=e=>{const rect=card.getBoundingClientRect();draw((e.clientX-rect.left)*342/rect.width)};
    let startX,dragged=false;
    handle.onpointerdown=e=>{startX=e.clientX;dragged=false;handle.setPointerCapture(e.pointerId)};
    handle.onpointerup=e=>{if(!dragged)navigate(current==='compare'?'compare-after':'compare')};
    handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-startX)>2){dragged=true;move(e)}};
    handle.onkeydown=e=>{if(e.key==='Enter'){navigate(current==='compare'?'compare-after':'compare');return}if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();draw(e.key==='Home'?1:e.key==='End'?341:x+(e.key==='ArrowLeft'?-12:12))}};draw(x);
  }
  function setupHabits(){
    const nodes=layers('WF/Chip');const refresh=()=>{nodes.forEach(n=>{const on=draft.habits.includes(n.textContent.trim());mark(n,on);n.style.background=on?'#cfe5ff':'#f5f7fa'});
      const caption=layer('꼬리 흔들기 · 간식 기다리기');setText(caption,draft.habits.join(' · '))};
    nodes.forEach(n=>pick(n,n.textContent,()=>{const label=n.textContent.trim();draft.habits=draft.habits.includes(label)?draft.habits.filter(h=>h!==label):[...draft.habits,label];persist();
      if(current==='habits')navigate('habits-selected');else refresh()}));refresh();
  }
  function setupRoom(){
    const stage=layer('두부의 3D 방 · 미리보기'),petAction=layer('Frame 33743');
    const arc=layer('에너지 88% · sky');
    arc.innerHTML='<svg width="96" height="96" viewBox="-3 -3 102 102" aria-hidden="true">'+
      '<circle cx="48" cy="48" r="46" fill="none" stroke="#c2bfc9" stroke-width="2"/>'+
      '<circle class="energy-progress" cx="48" cy="48" r="46" fill="none" stroke="white" stroke-width="3" pathLength="100" transform="rotate(-90 48 48)"/>'+
      '<circle class="energy-tip" r="3.25" fill="#aed3fe" stroke="white" stroke-width="1.5"/></svg>';
    const progress=arc.querySelector('.energy-progress'),tip=arc.querySelector('.energy-tip');
    function energyRing(){
      const fraction=Math.max(0,Math.min(1,draft.energy/100));
      progress.setAttribute('stroke-dasharray',(fraction*100)+' 100');
      const angle=2*Math.PI*fraction;
      tip.setAttribute('cx',48+46*Math.sin(angle));
      tip.setAttribute('cy',48-46*Math.cos(angle));
    }
    energyRing();
    function pet(){
      draft.energy=draft.energy>=100?80:Math.min(100,draft.energy+4);persist();energyRing();setText(layer('에너지 수치'),String(draft.energy));
      const heart=document.createElement('b');heart.className='s-heart';heart.textContent='♥';stage.append(heart);setTimeout(()=>heart.remove(),950)
    }
    setText(layer('에너지 수치'),String(draft.energy));pick(petAction,'쓰다듬기',pet);
    const subtitle=layer('꼬리 흔들기 · 간식 기다리기를 좋아해요');if(draft.habits.length)setText(subtitle,draft.habits.join(' · ')+'를 좋아해요');else setText(subtitle,(draft.name||'두부')+' · 방에서 기다리고 있어요');
    const quick=layer('Quick actions');
    [['오늘 기록','memo'],['사진 모으기','photo'],['소리 채집','sound']].forEach(([n,k])=>pick(layer(n,quick),n,()=>quickDialog(k)));
    const gnb=layer('GNB · 54번 동일 · Home');
    [['함께','together'],['기록','record'],['홈','home'],['준비','prepare'],['마이','my']].forEach(([n,k])=>pick(layer(n,gnb),n,()=>go(k)));
    frame.classList.add('s-room');
    const layout=[
      ['두부의 방 · 헤더','heading'],['두부의 3D 방 · 미리보기','stage'],['방 상호작용','welcome'],
      ['두부를 쓰다듬으면 반응해요','hint'],['Quick Record','record-heading'],['Quick actions','actions'],
      ['GNB · 54번 동일 · Home','tabs'],[current==='room'?'Group 33816':'Frame 33746','toy'],['Frame 33743','pet']
    ];
    for(const [name,area] of layout){
      const section=layer(name);section.classList.add('s-room-section');section.style.gridArea=area;
    }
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
  return {open,leave,initializeHistory};
})();
