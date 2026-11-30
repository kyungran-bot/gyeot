/* Screen content and assets are separate from routing so future scenarios can be added independently. */
window.GYEOT_DATA = {
 products: [
 {id:'pendant',name:'털 목걸이',title:'메모리얼 털 목걸이 DIY 키트',asset:'pendant-3d.png',price:29000,attribute:'실버 · 원형 · 이름 각인',description:'반려동물의 털을 이용하여 아이를 오래 기억할 수 있는 셀프 DIY 목걸이 키트예요.',detail:'총 소요 시간 15분 내외'},
 {id:'frame',name:'사진 액자',title:'메모리얼 사진 액자',asset:'memorial-swivel-photo-frame.png',icon:'record-memory-3d-color.png',price:39000,attribute:'우드 프레임 · 회전형 · 사진 보관',description:'가장 사랑하는 표정과 작은 추억을 함께 담아요. 따뜻한 나무 프레임 안에 아이의 사진과 기념 키링을 간직할 수 있어요.',detail:'사진과 소품은 별도로 준비해 주세요.'},
 {id:'paw',name:'발자국 기념패',title:'메모리얼 발자국 기념패',asset:'paw-print-clay-set.png',icon:'pawplaque-3d.png',price:49000,attribute:'클레이 키트 · 발자국 각인',description:'작은 발자국을 오래도록 곁에 간직해요. 클레이와 기념패로 아이만의 흔적을 남길 수 있어요.',detail:'사용 방법과 건조 시간은 제품 안내를 확인해 주세요.'},
 {id:'stone',name:'메모리얼 스톤',title:'메모리얼 스톤',asset:'memorial-stone-box.png',icon:'memorial-stone-icon.png',price:290000,attribute:'메모리얼 스톤 · 전용 보관함',description:'부패가 되지 않고, 가정 보관이 가능합니다. 아이의 흔적을 스톤에 담아 곁에 간직해요. 습기와 직사광선을 피하고, 제작 업체의 보관 안내에 따라 관리해 주세요.',detail:'스톤의 특성과 관리 방법은 제작 방식에 따라 달라요.'}
 ],
 articles:[
 {id:'farewell',title:'우리 아이와의 마지막 인사, 어떤 방법이 가능할까요?',tag:'장례 가이드',date:'2026.11.26',asset:'card-news-farewell.png'},
 {id:'sound',title:'사진에 담기지 않는 순간, 소리 채집으로 남겨요',tag:'곁 이용 팁 · 소리',date:'2026.11.24',asset:'sound-wave-3d-thin.png',body:'골골거리는 소리, 잠결의 작은 숨소리. 사진만으로 담기 어려운 순간도 소중한 기록이 돼요. 홈의 Quick Record에서 소리를 선택하고, 기억하고 싶은 순간에 짧은 메모를 더해보세요.'},
 {id:'hospital',title:'진료 후 잊기 쉬운 이야기, 병원 기록으로 모아요',tag:'곁 이용 팁 · 병원 기록',date:'2026.11.22',asset:'daily-record-3d.png',body:'홈의 Quick Record에서 병원을 눌러보세요. 병명과 병원을 선택하고, 선생님 말씀과 복약 일정을 함께 적을 수 있어요. 저장한 내용은 Record 타임라인에서 다시 확인해요.'},
 {id:'pace',title:'기록을 남기는 속도는 달라도 괜찮아요',tag:'인터뷰에서',date:'2026.11.20',asset:'card-news-memory-hero.png',body:'모든 순간을 완벽하게 기록하지 않아도 괜찮아요. 오늘 떠오른 기억 하나, 좋아했던 물건 하나부터 천천히 남겨보세요. 아이와 함께한 시간을 돌아보는 속도는 저마다 다를 수 있어요.'},
 {id:'check',title:'장례식장 선택 전 확인할 네 가지',tag:'장례 가이드 · 준비 체크',date:'2026.11.18',asset:'checklist-3d.png',body:'허가 정보와 실제 시설 주소, 기본 비용과 추가 비용, 아이의 이동 방법, 유골 인계 방식을 확인해요. 상담할 내용을 미리 적어두면 차분하게 비교할 수 있어요.'},
 {id:'photo',title:'흩어진 사진을 한곳에, 앨범으로 다시 만나요',tag:'곁 이용 팁 · 사진 모으기',date:'2026.11.16',asset:'record-memory-3d-color.png',body:'일상 속 사진을 한곳에 모아보세요. 사진에 짧은 기억을 더하면, 나중에 다시 꺼내볼 수 있는 우리만의 이야기가 돼요.'}
 ],
 methods:[
 {title:'허가받은 동물장묘시설',sub:'장례·추모 절차를 원하는 경우',text:'아이 인도 → 장례·화장 등 → 유골 인계',note:'허가번호, 실제 시설, 총비용, 인계 방식을 확인해요. 업체별 제공 방식과 추가 상품은 달라요.'},
 {title:'동물병원에 처리 위탁',sub:'동물병원에서 사망한 경우',text:'병원과 상담 → 의료폐기물 처리 절차로 위탁',note:'별도의 장례 서비스와 구분해 주세요. 장묘시설을 원하면 인도받을 수 있는지 확인해요.'},
 {title:'생활폐기물 배출',sub:'지자체 조례에 따라 가능한 경로',text:'관할 지자체 확인 → 지정된 방법으로 배출',note:'종량제 봉투 등 구체적인 배출 방법을 확인해요. 장례·화장·유골 인계 서비스와는 달라요.'}
 ],
 checklist:[
 ['아이의 상태를 확인해요','사망 여부가 확실하지 않다면 먼저 동물병원에 연락해요.'],
 ['필요한 준비물을 챙겨요','깨끗한 수건, 이동용 가방, 필요한 서류를 준비해요.'],
 ['허가 시설과 비용을 확인해요','허가 정보, 기본·추가 비용과 포함 항목을 확인해요.'],
 ['예약과 이동 방법을 정해요','방문 시간과 아이의 이동 방법을 시설과 상의해요.'],
 ['마지막 인사와 인계를 확인해요','증명서·영수증과 유골 인계 방법을 확인해요.'],
 ['남은 행정 절차를 정리해요','등록된 반려견은 사망 후 30일 안에 말소신고를 해요.']
 ],
 photos:{facility:['31ae94132214b951c0d761696b66a0ebebeab5ed.png','b010f6f2c6d6d93373fc47005d027b1e2618e0ad.png'],review1:['b38bde0856aa8cd383cae9ce64be61f885bc8a06.png','e47136434ae3c7f7b3ed9dc3e9fc1cad06210c0b.png'],review2:['55dbba7879d442fd660d84828de86c1e3c372746.png','b010f6f2c6d6d93373fc47005d027b1e2618e0ad.png','54574d712b4c9c774b6707ff5600d7426e4dbc8a.png']}
};

// GUI / Scenario 01: editorial assets and line breaks from 417:81533.
Object.assign(window.GYEOT_DATA,{editorialMethods:[
 {title:'허가받은 동물장묘시설',body:'아이를 인도해 장례와 화장 등을 맡기는 방법이에요.<br>추모 절차를 원하는 경우 시설의 서비스와 비용을<br>확인해요. 병원에서 떠난 경우에도 인도받아<br>장묘시설을 이용할 수 있어요.'},
 {title:'동물병원에 처리 위탁',body:'동물병원에서 떠난 경우, 의료폐기물 처리 절차에<br>따라 병원에 맡길 수 있어요. 별도의 장례 서비스와는<br>다르므로 처리 방식과 아이의 인도 여부를<br>병원에 먼저 확인해 주세요.'},
 {title:'생활폐기물로 배출',body:'지자체 조례에 따라 종량제 봉투 등으로 배출하는<br>방법이에요. 장례·추모 절차와는 구분돼요.<br>배출 방법은 관할 지자체에 확인하고,<br>화단이나 산에 임의로 묻는 것은 피해야 해요.'}
]});
[
 ['우리 아이와의 마지막 인사,<br>어떤 방법이 가능할까요?','editorial-farewell.png'],
 ['사진에 담기지 않는 순간,<br>소리 채집으로 남겨요','editorial-sound.png'],
 ['진료 후 잊기 쉬운 이야기,<br>병원 기록으로 모아요','editorial-record.png'],
 ['기록을 남기는 속도는<br>달라도 괜찮아요','editorial-memory.png'],
 ['장례식장 선택 전<br>확인할 네 가지','editorial-farewell.png'],
 ['흩어진 사진을 한곳에,<br>앨범으로 다시 만나요','editorial-memory.png']
].forEach(([listTitle,asset],i)=>Object.assign(window.GYEOT_DATA.articles[i],{listTitle,asset}));
