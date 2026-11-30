// Geographic map, using browser-cached OpenStreetMap tiles. Facility pins are demo data.
window.mountVenueMap=function(host){
 if(!window.L){document.querySelector('.map-load-error').hidden=false;return null;}
 const map=L.map(host,{zoomControl:false,attributionControl:false,minZoom:3,maxZoom:19}).setView([37.55481,126.92403],15);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,keepBuffer:2}).addTo(map);
 let loaded=0;tiles.on('tileload',()=>{loaded++;document.querySelector('.map-load-error')?.setAttribute('hidden','');});
 tiles.on('tileerror',()=>{if(!loaded){const error=document.querySelector('.map-load-error');if(error)error.hidden=false;}});
 [[37.559,126.919],[37.560,126.927],[37.553,126.925]].forEach((point,i)=>{
  L.marker(point,{icon:L.divIcon({className:'venue-geographic-pin',html:'<span>'+(i+1)+'</span>',iconSize:[44,44],iconAnchor:[22,22]}),title:'시설 위치 예시 '+(i+1),alt:'시설 위치 예시 '+(i+1)}).addTo(map).bindTooltip('시설 위치 시연용 예시').on('click',()=>{document.querySelector('.map-bottom')?.scrollIntoView({behavior:'smooth',block:'nearest'});});
 });
 // Shown immediately at the scenario's Mapo reference point, not device GPS.
 L.marker([37.557,126.922],{icon:L.divIcon({className:'venue-my-location',html:'<span class="location-halo"><svg width="68" height="68" viewBox="-2 -2 68 68" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#aed3fe" fill-opacity="0.266667" stroke="#a9aaff" stroke-width="2" stroke-dasharray="5 5"/></svg><i class="location-glow"></i><i class="location-stem"></i><i class="location-core"></i></span><span class="location-label">내 위치</span>',iconSize:[64,88],iconAnchor:[32,32]}),interactive:false,zIndexOffset:500}).addTo(map);
 map.on('moveend zoomend',()=>{const c=map.getCenter();host.dataset.center=c.lat.toFixed(6)+','+c.lng.toFixed(6);host.dataset.zoom=String(map.getZoom());});
 host.dataset.center='37.554810,126.924030';host.dataset.zoom='15';
 return map;
};
