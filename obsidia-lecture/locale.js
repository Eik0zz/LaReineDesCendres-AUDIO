'use strict';
(() => {
 const words = new Map(Object.entries({
  'Obsidia · La Reine des Cendres':'Obsidia · The Queen of Ashes',
  'Aller au bouton de lecture':'Skip to the reading button',
  'LA REINE':'THE QUEEN',
  'DES CENDRES':'OF ASHES',
  'L’Arène':'The Arena',
  'PARTIE I':'PART I',
  'AN 2654':'YEAR 2654',
  'La Reine':'The Queen',
  'des Cendres':'of Ashes',
  'Commencer':'Begin',
  'Jouer':'Play',
  'Le prologue':'The Prologue',
  'Lire le prologue':'Read the prologue',
  'Voir l’image en grand':'View full image',
  '« Entre. La première mélodie t’attend au seuil d’Obsidia. Les suivantes te trouveront en chemin. »':'“Come in. The first melody awaits you at Obsidia’s threshold. The others will find you along the way.”',
  'Eiko, reine d’Obsidia':'Eiko, Queen of Obsidia',
  'OUVERTURE':'OPENING',
  'BANDE-SON':'SOUNDTRACK',
  'Le titre ne s’est pas chargé.':'This track couldn’t load.',
  'Ouvrir le lecteur d’origine':'Open the original player',
  'ÉPISODE I':'EPISODE I',
  'ÉPISODE II':'EPISODE II',
  'ÉPISODE III':'EPISODE III',
  'ÉPISODE IV':'EPISODE IV',
  'La reine':'The Queen',
  'Celui qui arrivait de loin':'The One Who Came from Afar',
  'Les ombres d’Obsidia':'The Shadows of Obsidia',
  'La reine et l’étranger':'The Queen and the Stranger',
  'Le palais d’Obsidienne':'The Obsidian Palace',
  'La Porte des Sables':'The Sand Gate',
  'Les jardins du palais':'The Palace Gardens',
  'La cour du palais':'The Palace Courtyard',
  'Carte nocturne d’Obsidia':'Obsidia by Night: A Map',
  'EN COURS':'NOW PLAYING',
  'ARCHIVES DE LECTURE':'READING ARCHIVE',
  'Choisir un épisode':'Choose an episode',
  'LE RÉCIT CONTINUE':'THE STORY CONTINUES',
  'Partie II':'Part II',
  'Les Fissures du silence':'Cracks in the Silence',
  'Lire la Partie II':'Read Part II (in French)',
  'Playlist complète':'Full playlist',
  'L’Arène des Cendres':'L’Arène des Cendres'
 }));
 const labels = new Map(Object.entries({
  'Partie I, Obsidia. Édition de lecture illustrée et musicale de La Reine des Cendres, par Eik0z.':'Part I: Obsidia. An illustrated edition of The Queen of Ashes by Eik0z, with a soundtrack.',
  'Navigation principale':'Main navigation',
  'Nox et Void surplombent Obsidia. La lune domine le palais et les néons éclairent la cité.':'Nox and Void look out over Obsidia. The moon hangs above the palace and neon lights illuminate the city.',
  'Nox et Void face à Obsidia, de nuit.':'Nox and Void overlooking Obsidia at night.',
  '+16. Explicit Content : dépression, langage grossier et peur psychologique.':'Ages 16 and up. Explicit content: depression, strong language and psychological horror.',
  'Message de la reine d’Obsidia':'A message from the Queen of Obsidia',
  'Suivre la lecture':'Reading controls',
  'Taille du texte':'Text size',
  'Réduire le texte':'Decrease text size',
  'Agrandir le texte':'Increase text size',
  'Lecture en boucle':'Loop track',
  'Eiko dans la salle du trône, entre ses deux gardiens.':'Eiko in the throne room between her two guardians.',
  'Aren s’entretient avec la garde à la Porte des Sables.':'Aren speaks with the guard at the Sand Gate.',
  'Eiko et Carol discutent assises au bord du bassin.':'Eiko and Carol sit talking by the pool.',
  'Eiko fait face à Aren dans la cour du palais. Carol et les gardiens sont derrière eux.':'Eiko faces Aren in the palace courtyard. Carol and the guardians stand behind them.',
  'Carte nocturne illustrée de la cité circulaire d’Obsidia.':'An illustrated nighttime map of the circular city of Obsidia.',
  'Lecteur de suivi':'Floating music player',
  'Eiko et Carol écoutent la musique, au milieu des néons.':'Eiko and Carol listen to music amid the neon lights.',
  'Musique en cours':'Current track',
  'Mettre en pause':'Pause',
  'Revenir au lecteur':'Return to the player',
  'Volume de la musique':'Music volume',
  'Arrêter la musique':'Stop music',
  'Sommaire de la Partie I':'Part I contents',
  'Couverture de La Reine des Cendres.':'Cover of The Queen of Ashes.',
  'Liens d’Eik0z':'Eik0z’s links',
  'Agrandissement de l’illustration':'Expanded illustration',
  'Fermer':'Close'
 }));
 const playbackLabels = {
  fr:{pause:'Mettre en pause',play:'Lire',resume:'Reprendre la musique',error:'INDISPONIBLE',playing:'EN COURS',paused:'EN PAUSE'},
  en:{pause:'Pause',play:'Play',resume:'Resume music',error:'UNAVAILABLE',playing:'NOW PLAYING',paused:'PAUSED'}
 };
 function translateAttribute(key,value){
  if(key==='data-chapter')return words.get(value);
  if(labels.has(value))return labels.get(value);
  for(const [from,to] of [['Lecteur : ','Player: '],['Lire ','Play '],['Position dans ','Position in ']]){
   if(value.startsWith(from))return to+value.slice(from.length);
  }
  const enlargement='Agrandir : ';
  if(value.startsWith(enlargement))return 'Enlarge: '+(words.get(value.slice(enlargement.length))||value.slice(enlargement.length));
 }
 window.OBSIDIA_LOCALE = {
  playback:()=>playbackLabels[document.documentElement.lang === 'en' ? 'en' : 'fr'],
  start({beforeChange,afterChange}){
   const el = document.getElementById('language-switch');
   const root = document.documentElement;
   const source = window.OBSIDIA_STORY_EN;
   const paragraphs = [...document.querySelectorAll('p[data-original]')];
   if(!el || !Array.isArray(source) || source.length !== paragraphs.length || !paragraphs.length
      || !paragraphs.every((_,i) => typeof source[i] === 'string' && source[i].trim())) return;
   words.set('On disait que le monde était mort deux fois.',source[0]);

   const strings = [];
   const attrs = [];
   const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
    acceptNode(node){
     return node.parentElement?.closest('[data-original],script,style,svg,noscript,template,#language-switch') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }
   });
   for(let node = walker.nextNode(); node; node = walker.nextNode()){
    const raw = node.nodeValue;
    const match = raw.match(/^(\s*)(\S(?:[\s\S]*?\S)?)(\s*)$/u);
    const en = match && words.get(match[2]);
    if(en)strings.push([node,raw,match[1]+en+match[3]]);
   }
   for(const node of document.querySelectorAll('[aria-label],[alt],[title],meta[name="description"],[data-chapter]')){
    if(node === el)continue;
    for(const key of ['aria-label','alt','title','content','data-chapter']){
     const raw = node.getAttribute(key);
     if(raw===null)continue;
     const en = translateAttribute(key,raw);
     if(en)attrs.push([node,key,raw,en]);
    }
   }
   const story = paragraphs.map((p,i)=>{
    const node = p.firstElementChild?.matches('em') ? p.firstElementChild : p;
    return [node,node.textContent,source[i]];
   });
   const syncSwitch = ()=>{
    const french = root.lang!=='en';
    el.setAttribute('aria-label',french?'Lire en anglais':'Read in French');
    for(const span of el.querySelectorAll('[data-language]'))span.toggleAttribute('data-active',span.dataset.language===root.lang);
   };
   const anchors = [...document.querySelectorAll('.hero-inner,.royal-note,.chapter-title,.cue,p[data-original],.story-art,#sommaire,.outro,.site-footer')];
   function anchorReadingPosition(){
    const y=scrollY;
    if(y<8)return null;
    const line=document.querySelector('.header').getBoundingClientRect().bottom+18;
    let chosen=null;
    for(const node of anchors){
     const box=node.getBoundingClientRect();
     if(!box.height || box.bottom<=line)continue;
     chosen={node,offset:box.top-line,fraction:box.top<line?(line-box.top)/box.height:null};
     break;
    }
    return chosen;
   }
   function restoreReadingPosition(anchor){
    if(!anchor)return;
    const box=anchor.node.getBoundingClientRect();
    const line=document.querySelector('.header').getBoundingClientRect().bottom+18;
    const offset=anchor.fraction===null?anchor.offset:-anchor.fraction*box.height;
    window.scrollBy({top:box.top-line-offset,behavior:'instant'});
   }
   let languageRevision=0;
   function apply(language, preserve){
    const revision=++languageRevision;
    const anchor=preserve?anchorReadingPosition():null;
    if(anchor)root.setAttribute('data-obsidia-localizing','');
    beforeChange();
    root.lang=language;
    const en = language==='en';
    for(const [node,fr,translated] of strings)node.nodeValue=en?translated:fr;
    for(const [node,key,fr,translated] of attrs)node.setAttribute(key,en?translated:fr);
    for(const [node,fr,translated] of story)node.textContent=en?translated:fr;
    syncSwitch();
    restoreReadingPosition(anchor);
    if(!anchor){afterChange();return;}
    requestAnimationFrame(()=>{
     if(revision!==languageRevision)return;
     restoreReadingPosition(anchor);
     afterChange();
     root.removeAttribute('data-obsidia-localizing');
    });
   }
   el.hidden=false;
   syncSwitch();
   let last=null;
   try{last=localStorage.getItem('obsidia.reader.language');}catch{}
   if(last==='en') apply('en',false);
   el.addEventListener('click',()=>{
    const language=root.lang==='en'?'fr':'en';
    apply(language,true);
    try{localStorage.setItem('obsidia.reader.language',language);}catch{}
   });
  }
 };
})();
