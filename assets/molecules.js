/* Scroll changes the shape. Time drives the ribbon, contraction and inner particles. */
(() => {
  const section = document.querySelector("#motion-study");
  if (!section) return;
  const canvas = section.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const structure = JSON.parse(document.querySelector("#structure-coordinates").textContent);
  const atoms = structure.atoms;
  const cadImage=section.querySelector(".simulator-still");
  const machine = JSON.parse(document.querySelector("#machine-coordinates").textContent);
  const simulatorChapter = section.querySelector(".machine-formation");
  const showcase = section.querySelector(".project-zoom");
  const contact = document.querySelector("#contact");
  const projectImages = showcase.querySelector(".project-images");
  const pages = section.querySelector(".motion-pages");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pin = section.querySelector(".motion-pin");
  const intro = section.querySelector(".opening");
  const recap = section.querySelector(".experience-recap");
  const compactLayout = window.matchMedia("(max-width: 700px)");
  const passages = Array.from(recap.querySelectorAll(".recap-stack > *"));
  const [hook, challenge, build, biotech, engineering] = recap.querySelectorAll(".recap-opening p");
  for (const passage of recap.querySelectorAll(".recap-stack p")) {
    // Keep the emphasis elements and the spaces between words intact.
    const walker = document.createTreeWalker(passage, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const words = [];
    for (const node of nodes) {
      const parts = node.data.split(/(\s+)/).map(part => {
        if (!part.trim()) return part;
        const span = document.createElement("span");
        span.textContent = part;
        span.className = "recap-word";
        words.push(span);
        return span;
      });
      node.replaceWith(...parts);
    }
    words.forEach((word, i) => {
      const rank = (i % 2 ? words.length : 0) + i;
      word.style.setProperty("--delay", rank / (2 * words.length));
    });
  }
  // All reading distances are fractions of the viewport, never timeouts.
  const afterHook = .25, beforeBuild = .30, dnaPause = .12, dnaSpace = .75 + dnaPause;
  const engineeringStart = .30 + dnaPause, engineeringFade = .2625;
  const helixReady = (engineeringStart + engineeringFade) / dnaSpace;
  const extraSpace = afterHook + beforeBuild + dnaSpace;
  recap.style.setProperty("--reading-space", extraSpace * 100 + "svh");
  recap.classList.add("is-animated");

  const gatherStart = .015;
  const unzipStart = .34, assemblySpeed = 1.12;
  const peelStart = t => unzipStart + (1-t)*.155;
  const releaseLag = .078, releaseSpread = .065;
  const flightDuration = .09;
  const rotationStart = .74, rotationEnd = .98;
  const titleStart = (rotationStart + rotationEnd) / 2;
  // Keep the biotech fade on its original cue. Give the last particles a
  // moment to settle before revealing the protein paragraph.
  const biotechEnd = peelStart(.5) + releaseLag + flightDuration / 2;
  const lastArrival = peelStart(0) + releaseLag + releaseSpread + flightDuration;
  const proteinReady = unzipStart + (lastArrival - unzipStart) / assemblySpeed;
  const proteinTextStart = proteinReady + .018;
  const stages = [
    {start:gatherStart, end:peelStart(1), fadeAt:peelStart(1)},
    {start:peelStart(1), end:biotechEnd, fadeAt:biotechEnd},
    {start:proteinTextStart, end:titleStart, fadeAt:titleStart},
    {start:titleStart, end:1, fadeAt:1}
  ];
  const buildStart = .39, buildRate = 6, fadeLength = .035;
  const intoOpening = local => stages[0].start + local * (stages[0].end - stages[0].start);
  const hookFade = .27, challengeStart = .42;
  const hookEnd = intoOpening(buildStart * hookFade);
  const hookProgress = p => (p - gatherStart) / (hookEnd - gatherStart);
  // Keep the ribbon through the challenge. Form the walls with the build.
  const buildCue = intoOpening(buildStart);
  const pairReady = buildStart + 2 / buildRate;
  const wallsReady = intoOpening(pairReady);
  const dnaCue = stages[1].start;
  function storyProgress(offset, total) {
    const duration = Math.max(1, total - extraSpace * h);
    let p = offset / duration;
    const added = beforeBuild * h / duration;
    // Stretch only the gap between the opening line and the UC Davis paragraph.
    const leadLength = buildCue - gatherStart + added;
    const gapStart = gatherStart + hookFade * leadLength;
    const gapLength = (challengeStart - hookFade) * leadLength;
    const pause = afterHook * h / duration;
    p -= pause * Math.max(0, Math.min(1, (p - gapStart) / (gapLength + pause)));
    p -= added * Math.max(0, Math.min(1, (p - gatherStart) / leadLength));
    // Scroll starts winding the completed walls immediately. Reveal LC-MS as
    // the Davis text clears and finish the helix before any strands peel apart.
    const dnaDuration = dnaSpace * h / duration;
    const twist = ease(wallsReady, dnaCue + helixReady * dnaDuration, p);
    const dna = Math.max(0, Math.min(1, (p - dnaCue) / dnaDuration));
    if (dna > 0) p = dna < 1 ? dnaCue : p - dnaDuration;
    return {p:Math.max(0, Math.min(1, p)), dna, twist};
  }
  function setStyle(element, property, value) {
    const next = String(value);
    if (element.style.getPropertyValue(property) !== next) element.style.setProperty(property, next);
  }
  function reveal(element, fraction) {
    setStyle(element, "--arrival", Math.max(0, Math.min(2, fraction * 2)));
  }
  function updatePassages(p, dna) {
    passages.forEach((passage, i) => {
      const {start, end, fadeAt} = stages[i];
      const local = (p - start) / (end - start);
      if (i === 0) {
        // One beat for the opening line, then the lab story underneath it.
        const lead = local / buildStart;
        reveal(hook, hookProgress(p));
        reveal(challenge, (lead - challengeStart) / .36);
        reveal(build, (local - buildStart) / (pairReady - buildStart));
      } else if (i === 1) {
        // Keep the word fades at their original speed and pause between them.
        const travel = dna * dnaSpace;
        reveal(biotech, travel / .22);
        reveal(engineering, (travel - engineeringStart) / engineeringFade);
      } else {
        reveal(passage, local * 1.75);
      }
      const fade = ease(fadeAt-fadeLength,fadeAt,p);
      setStyle(passage, "--presence", p < start ? 0 : 1 - fade);
    });
  }
  const tau = 2 * Math.PI;
  function ease(a,b,x) {
    const u = Math.max(0,Math.min(1,(x-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function mix(a,b,t) {return a+(b-a)*t;}
  const center = [0,0,0];
  atoms.forEach(a=>center.forEach((_,j)=>{center[j]+=a[j+3]/atoms.length;}));
  const xyz = atoms.map(a=>center.map((c,j)=>a[3+j]-c));
  const extent = Math.max(...xyz.map(v=>Math.hypot(...v)));
  const model = xyz.map(v=>v.map(coord=>coord/extent));
  let seed=8273;
  function rand() {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  // Several tiny points describe each atom. The centre point stays on the deposited coordinate.
  const site = model[structure.bindingAtom];
  // Face the bonded sulfur toward the viewer at the end of the half-turn.
  const initialAngle = Math.atan2(site[2],site[0]) - Math.PI/4 - Math.PI;
  const ligand = structure.ligand.map(v=>v.map((coord,j)=>(coord-center[j])/extent));
  const dots=[];
  for(let i=0;i<atoms.length;i++) {
    for(let j=0;j<3;j++) {
      const ring=rand()*tau, lateral=rand()*2-1, radial=Math.sqrt(1-lateral*lateral);
      const s=j===0?0:.023+rand()*.016;
      const helixIndex=(i*251)%atoms.length;
      const dx=s*radial*Math.cos(ring), dy=s*lateral, dz=s*radial*Math.sin(ring);
      // The resting protein is divided in its assembly view. Each strand supplies its own half.
      const assemblyX=(model[i][0]+dx)*Math.cos(initialAngle)+(model[i][2]+dz)*Math.sin(initialAngle);
      const q=helixIndex/(atoms.length-1);
      const rung=j===2 && helixIndex%2===0;
      const row=Math.min(23,Math.floor(q*24));
      dots.push({atom:i, core:j===0, rung, q:rung?(row+.5)/24:q, railRadius:rung?q*24-row:1,
        strand:assemblyX<0?-1:1, seed:rand(),u:rand(),dx,dy,dz});
    }
  }
  // Each half of the original ribbon forms one wall, then one DNA strand.
  // Some of those very same particles occupy the base pairs between the rails.
  for(const side of [-1,1]){
    const strand=dots.filter(dot=>dot.strand===side).sort((a,b)=>a.q-b.q);
    const rows=18, columns=Math.ceil(strand.length/rows);
    strand.forEach((dot,index)=>{
      const u=(Math.floor(index/rows)+.35*rand())/columns;
      const v=((index%rows+.4*rand())/rows + (side>0?1:0))*.5;
      const angle=u*tau*1.13-.9;
      const width=.66+.37*Math.sin(angle*1.4+v);
      const radius=.68+.33*Math.cos(v*3.8+u*4);
      const depth=Math.sin(angle)*radius+(v-.5)*.32;
      const x=Math.cos(angle)*radius+Math.sin(angle*2.1+v*3.7)*.19;
      const y=(v-.5)*width+(u-.5)*1.15+.31*Math.sin(angle*1.6+v*2.5);
      dot.ribbon=[(x*.96+y*.30)*1.30,(y-x*.30)*1.24,depth];
      // Neighbouring folds follow each other through the breath.
      dot.bend=(u-.5)*3.6+(v-.5)*1.1;
      dot.wallT=u;
      dot.fiber=(index%rows)/(rows-1);
      dot.wallOffset=dot.fiber**1.6;
      dot.color=v>.62?(v>.86?"#ffe2bf":"#ffad81"):(depth>.18?"#dce8ff":"#82adff");
    });
  }
  // Reuse each particle's screen position. Retain the previous depth order
  // between frames so there is less to sort as the shapes move.
  const projected=dots.map((dot,index)=>{
    dot.screen={index,x:0,y:0,z:0,r:0,opacity:0,color:""};
    return dot.screen;
  });
  const backbone=dots.filter(d=>d.core && atoms[d.atom][2]).map(d=>d.screen);
  const byDepth=(a,b)=>a.z-b.z || a.index-b.index;
  // Pair nearby regions of the fully rotated protein with nearby regions of the CAD view.
  // Within each vertical strip the assignments run from top to bottom.
  function spatialOrder(points, getX, getY) {
    const byX=points.slice().sort((a,b)=>getX(a)-getX(b));
    const stripWidth=Math.ceil(points.length/24);
    const result=[];
    for(let i=0;i<byX.length;i+=stripWidth){
      result.push(...byX.slice(i,i+stripWidth).sort((a,b)=>getY(a)-getY(b)));
    }
    return result;
  }
  const endAngle=initialAngle+Math.PI;
  const endPose=dots.map(d=>{
    const [mx,my,mz]=model[d.atom];
    const x=mx+d.dx, z=mz+d.dz;
    const depth=(z*Math.cos(endAngle)-x*Math.sin(endAngle))*1.12;
    const perspective=1.95/(1.95-depth*.35);
    return {dot:d,x:(x*Math.cos(endAngle)+z*Math.sin(endAngle))*perspective,
      y:(-(my+d.dy)*.95+depth*.17)*perspective};
  });
  const positions=spatialOrder(machine.points,pt=>pt[0],pt=>pt[1]);
  spatialOrder(endPose,pt=>pt.x,pt=>pt.y).forEach(({dot},i)=>{
    const [x,y,tone]=positions[i];
    dot.machineX=(x-machine.width/2)/machine.width;
    dot.machineY=(y-machine.height/2)/machine.width;
    dot.tone=tone;
  });
  const metalLight=["#899fba","#c4d5e9","#f4eadc","#559beb","#8ed0ff","#c2edff"];
  const halos=metalLight.map(color=>{
    const sprite=document.createElement("canvas");
    sprite.width=sprite.height=40;
    const brush=sprite.getContext("2d");
    const light=brush.createRadialGradient(20,20,0,20,20,20);
    light.addColorStop(0,color);light.addColorStop(.32,color+"6b");light.addColorStop(1,color+"00");
    brush.fillStyle=light;brush.fillRect(0,0,40,40);
    return sprite;
  });
  // The perimeter texture is a separate, stationary backdrop.
  const specks=Array.from({length:54},(_,index)=>{
    const edge=rand()*.045, along=rand();
    const position=[[edge,along],[1-edge,along],[along,edge],[along,1-edge]][index%4];
    return {position,radius:.6+rand()*.65,opacity:.15+rand()*.22};
  });
  const atomColor={C:"#c2dfff",N:"#699bff",O:"#ffad83",S:"#ffda92"};
  // Paint the larger, nearer atoms as shaded spheres; distant points stay fine.
  const sphereSprites = new Map();
  function sphereSprite(color) {
    if(sphereSprites.has(color))return sphereSprites.get(color);
    const sprite=document.createElement("canvas");
    sprite.width=sprite.height=40;
    const brush=sprite.getContext("2d");
    const light=brush.createRadialGradient(13,11,1,20,20,20);
    light.addColorStop(0,"#ffffff");
    light.addColorStop(.27,color);
    light.addColorStop(.78,color);
    light.addColorStop(1,"#364065");
    brush.fillStyle=light;
    brush.beginPath();brush.arc(20,20,19.6,0,tau);brush.fill();
    sphereSprites.set(color,sprite);
    return sprite;
  }
  let w=0,h=0,pixelRatio=1,frame=0,previous=-1,lastP=-1,lastTwist=-1;
  const metalLayers = new Map();
  // The fine metal detail belongs to the settled model. Rasterize it once
  // per size, then blend it in underneath the moving particles.
  function metalLayer(source, width) {
    if (metalLayers.has(source)) return metalLayers.get(source);
    const height = width * source.height / source.width;
    const layer = document.createElement("canvas");
    const pad = 12;
    layer.width = Math.ceil((width + 2*pad)*pixelRatio);
    layer.height = Math.ceil((height + 2*pad)*pixelRatio);
    const brush = layer.getContext("2d");
    brush.setTransform(pixelRatio,0,0,pixelRatio,pad*pixelRatio,pad*pixelRatio);
    const step = width/source.width;
    brush.globalCompositeOperation = "lighter";
    brush.globalAlpha = .34;
    for (const [x,y,tone] of source.points) {
      const glow = (.60 + (tone%3)*.13 + (tone>=3 ? .14 : 0)) *
        Math.max(.86,Math.min(1.55,width/520)) * (tone>=3 ? 8 : 6);
      brush.drawImage(halos[tone],x*step-glow/2,y*step-glow/2,glow,glow);
    }
    brush.globalCompositeOperation = "source-over";
    brush.globalAlpha = .77;
    for (const [x,y,,...detail] of source.points) {
      for (let i=0; i<detail.length; i+=3) {
        const tone = detail[i+2];
        const side = Math.max(.72,step*(tone%3===0 ? 1.3 : 1.8));
        brush.fillStyle = metalLight[tone];
        brush.fillRect((x+detail[i])*step-side/2,(y+detail[i+1])*step-side/2,side,side);
      }
    }
    const cached = {layer, left:width/2+pad, top:height/2+pad};
    metalLayers.set(source,cached);
    return cached;
  }
  let lastStudyHeight=0, zoomDistance=0, galleryOffset=null;
  let contactOffset=null;
  function resize() {
    const rect=pin.getBoundingClientRect();
    // Full screen changes the length of the scroll sequence. Stay on the same beat.
    // Mobile toolbars resize the visual viewport mid-scroll. Reposition the
    // page only if the actual pinned layout changed, never during that gesture.
    if (contactOffset !== null && !reduced.matches && (w !== rect.width || h !== rect.height)) {
      // The ridge changes height with screen width. Keep the mountain edge in place.
      const top = contact.getBoundingClientRect().top - contactOffset * rect.height;
      if (Math.abs(top) >= .5) window.scrollBy({top, behavior:"instant"});
    } else if (h && rect.height !== h && !reduced.matches) {
      const top = section.getBoundingClientRect().top;
      const position = -top / h;
      if (galleryOffset !== null) {
        // Rotation can clamp scrollY before the resize event. Keep the last
        // rendered gallery position, including while a preview is open.
        const start = showcase.getBoundingClientRect().top;
        window.scrollBy({top:start + galleryOffset * rect.height, behavior:"instant"});
      } else if (position > 0 && position <= lastStudyHeight && !document.querySelector("dialog[open]")) {
        window.scrollBy({top:position * (rect.height - h), behavior:"instant"});
      }
    }
    const ratio=Math.min(window.devicePixelRatio||1,2);
    if (w!==rect.width || h!==rect.height || pixelRatio!==ratio) {
      w=Math.max(1,rect.width);h=Math.max(1,rect.height);pixelRatio=ratio;
      metalLayers.clear();
    }
    zoomDistance = Math.max(0,showcase.offsetHeight - h);
    lastStudyHeight = (pages.offsetHeight + zoomDistance) / h;
    previous=-1;request();
  }
  function request() {if(!frame) frame=requestAnimationFrame(draw);}
  let lastMotionFrame=0, wavePhase=.26, moleculePhase=0;
  let ribbonPhase=0, ribbonMotion=0;
  const mapReady=.54;
  function draw(now) {
    frame=0;
    const rect=section.getBoundingClientRect();
    // The extra camera move starts only after the original particle timeline.
    const travel = Math.max(1, pages.offsetHeight - h);
    const simulatorHeight = Math.max(1, simulatorChapter.offsetHeight);
    const proteinDistance = Math.max(1, travel - simulatorHeight);
    const start = Math.max(0, intro.offsetHeight - h * .35);
    const scrolled = Math.max(0, -rect.top);
    galleryOffset = !reduced.matches && scrolled >= travel ? (scrolled - travel) / h : null;
    contactOffset = galleryOffset !== null && scrolled >= travel + zoomDistance && contact
      ? contact.getBoundingClientRect().top / h : null;
    const distance = reduced.matches ? travel : Math.min(travel + zoomDistance, scrolled);
    const stationary=distance===previous;
    const idleMotion=lastMotionFrame && stationary;
    const nameFade = ease(.10, compactLayout.matches ? .30 : .43, scrolled / h);
    if (!idleMotion) {
      setStyle(intro, "--intro-opacity", 1 - nameFade);
    }
    const {p,dna,twist} = reduced.matches ? {p:1,dna:1,twist:1} : storyProgress(distance - start, proteinDistance - start);
    const breathe = nameFade === 1 && p < wallsReady;
    const returning = !reduced.matches && nameFade < 1 && ribbonMotion > 0;
    const waveActive = p > gatherStart && twist < 1;
    const cadProgress = reduced.matches ? 0 : Math.min(1,(distance-proteinDistance)/simulatorHeight);
    // Use viewport units so the original pullback keeps its pace.
    const zoom = Math.max(0,(distance-travel)/h);
    if (!stationary) {
      pin.classList.toggle("assembling", cadProgress>0);
      updateProjects(zoom);
    }
    const movement = reduced.matches ? 0 : ease(.32,.96,twist)*(1-ease(0,mapReady,cadProgress));
    if (!document.hidden && (breathe || returning || waveActive || movement > 0)) {
      request();
      const elapsed=now-lastMotionFrame;
      if (stationary && elapsed < 1000/30 - 1) return;
      // Scroll frames respond immediately. At rest only the animation clocks advance.
      if (lastMotionFrame) {
        const dt=Math.min(elapsed,80);
        // Ease into motion when the name clears and relax on the way back.
        if (breathe || returning) {
          ribbonPhase=(ribbonPhase+dt/5400)%1;
          ribbonMotion=Math.max(0,Math.min(nameFade,ribbonMotion+(breathe ? dt/520 : -dt/300)));
        } else ribbonMotion=0;
        if (waveActive && lastP>gatherStart && lastTwist<1) wavePhase=(wavePhase+dt/6800)%1;
        if (movement) moleculePhase=(moleculePhase+dt/7600)%1;
      }
      lastMotionFrame=now;
    } else {
      lastMotionFrame=0;
      if (reduced.matches) ribbonMotion=0;
      if (stationary) return;
    }
    if (!stationary) updatePassages(p,dna);
    // The name scrolls over a stationary ribbon.
    const samePose = previous >= 0 && previous <= proteinDistance && distance <= proteinDistance
      && !lastMotionFrame && p === lastP && twist === lastTwist;
    previous = distance;
    if (samePose) return;
    lastP = p; lastTwist = twist;
    // Resize and paint in the same animation frame, without a full canvas copy.
    const width = Math.round(w*pixelRatio), height = Math.round(h*pixelRatio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    render(cadProgress,p,twist,movement,stationary,zoom);
  }
  const pullback = zoom => ease(0,.97,zoom);
  function updateProjects(zoom) {
    const pictures = ease(.37,.86,zoom);
    setStyle(showcase,"--silver",ease(0,.58,zoom));
    setStyle(showcase,"--photo-opacity",pictures);
    setStyle(showcase,"--photo-zoom",1 + 1.5*(1-pullback(zoom)));
    // A hidden preview must not receive clicks or intercept keyboard navigation.
    const inactive = !reduced.matches && pictures < .5;
    if (projectImages.inert !== inactive) projectImages.inert = inactive;
  }
  function cadWidth() {
    return Math.min(w * (compactLayout.matches ? .88 : .49), h * (compactLayout.matches ? .66 : 1.18));
  }
  function render(cadProgress,p,twist,movement,stationary,zoom) {
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);ctx.clearRect(0,0,w,h);
    // Follow the simulator section in both directions. Each particle already
    // eases into position, so keep the shared progress linear.
    const machinePhase=Math.max(0,Math.min(1,cadProgress/mapReady));
    // Let the assembled particle map read before blending in the CAD render.
    const cadOpacity=cadImage.complete && cadImage.naturalWidth ? ease(.62,.94,cadProgress) : 0;
    const particleOpacity=1-cadOpacity;
    const compact=compactLayout.matches;
    const size=Math.min(w*(compact ? .30 : .198),h*(compact ? .163 : .325))*(1+.12*ease(.6,.93,p));
    let cx=w*(compact ? .5 : .735)+Math.sin(p*tau)*size*.075;
    let cy=h*(compact ? .295 : .5)-Math.sin(p*Math.PI)*size*.12;
    let machineWidth=cadWidth();
    if (cadProgress>0) {
      // The model stays in the middle as the project covers come into view.
      const center=ease(.04,.94,cadProgress);
      const portrait=w/h<=1.1;
      const full=Math.min(w*(portrait ? .86 : .72),h*.87);
      const overview=Math.min(w*(portrait ? .46 : .36),h*(portrait ? .40 : .43));
      cx=mix(cx,w*.5,center);
      cy=mix(cy,h*.5,center);
      machineWidth=mix(mix(machineWidth,full,ease(mapReady,1,cadProgress)),overview,pullback(zoom));
      setStyle(showcase,"--model-size",overview*1.08+"px");
      const disc=machineWidth*1.08/Math.min(w,h);
      setStyle(showcase,"--disc-pose",`translate3d(${cx-w/2}px,${cy-h/2}px,0) scale(${disc})`);
    }
    function paintSpecks() {
      ctx.fillStyle="#c7d8f5";
      for(const {position:[u,v],radius,opacity} of specks){
        ctx.globalAlpha=opacity;
        ctx.fillRect(u*w,v*h,radius,radius);
      }
      ctx.globalAlpha=1;
    }
    if (zoom<.58) paintSpecks();
    function paintSimulator(image,width,opacity) {
      const height=width*image.naturalHeight/image.naturalWidth;
      ctx.globalAlpha=opacity;
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(image,cx-width/2,cy-height/2,width,height);
      ctx.imageSmoothingQuality="low";
      ctx.globalAlpha=1;
    }
    if(cadOpacity===1){paintSimulator(cadImage,machineWidth,1);return;}
    const ribbonScale=Math.min(1,(w-cx-w*.024)/(size*1.7),cy/(size*1.65),(h-cy)/(size*1.65));
    const breath=ribbonPhase*tau, strength=ease(0,1,ribbonMotion);
    const expansion=.068*strength*Math.sin(breath);
    // Reserve room for the lowest fold above the text on shorter phones.
    const fullBreath=compact ? Math.min(ribbonScale,(h*.49-cy)/(size*1.43)) : ribbonScale;
    const breathingScale=mix(ribbonScale,fullBreath,strength);
    // Match the first word's opacity. The same wave continues into the walls.
    const shimmer=Math.max(0,Math.min(1,2*hookProgress(p)));
    const wave=wavePhase;
    const drift=.10*ease(gatherStart,buildCue,p);
    // Speed up only the unzipping and flight, leaving rotation and later cues alone.
    const assembly = unzipStart + (p - unzipStart) * assemblySpeed;
    const opening = t => ease(peelStart(t),peelStart(t)+.074,assembly);
    const winding = .52 + ease(.04,.32,p)*.72;
    const proteinRotation=initialAngle+ease(rotationStart,rotationEnd,p)*Math.PI;
    const rotX=Math.sin(proteinRotation),rotZ=Math.cos(proteinRotation);
    const branchWidth=Math.min(1,(w-cx-w*.025)/(size*1.58));
    const pointScale=Math.max(.82,Math.min(1.65,size/220));
    const metalScale=Math.max(.86,Math.min(1.55,machineWidth/520));
    const phase=moleculePhase*tau;
    const sinY=Math.sin(phase),cosY=Math.cos(phase);
    const sinX=Math.sin(phase*2),cosX=Math.cos(phase*2);
    for(const d of dots) {
      // Core dots anchor the rails, backbone and binding site. Only their
      // smaller neighbours move independently once the helix is complete.
      if(stationary && twist===1 && d.core)continue;
      const t=d.q;
      const peel=assembly>unzipStart ? opening(t) : 0;
      const live=d.core ? 0 : movement;
      const onStrand=live && assembly<lastArrival;
      const current=phase*2-t*tau*1.6;
      // Flow along a strand without moving either tip. Once a rung separates,
      // its dots follow the opened strand with the same continuous motion.
      const slide=onStrand ? live*Math.min(1,24*t,24*(1-t))*
        (.010*Math.sin(current+d.seed*1.4)+.004*Math.sin(phase+d.u*tau)) : 0;
      const along=t+slide*(d.rung ? peel : 1);
      const gather=mix(drift,1,ease(buildCue+t*.012,wallsReady-(1-t)*.012,p));
      // Wind the walls around the same vertical axis. Subtract a full turn
      // so the two ends twist in opposite directions into the original helix.
      const angle=(along*tau*2.35+winding-tau)*twist+(d.strand<0?Math.PI:0);
      let radial=.43*d.railRadius;
      let glint=0;
      if(onStrand && d.rung) {
        // A wave travels across each base pair, tapering to zero at the rails.
        const across=d.strand*d.railRadius;
        const wavelet=Math.sin(current+across*2.35);
        radial+=.075*live*d.strand*(1-across*across)*wavelet;
        glint=live*(.5+.5*wavelet)**4;
      }
      let depth=0, squeeze=0;
      if (gather>0 && twist<1) {
        // A moving constriction followed by relaxation, with a bulge just ahead.
        const offset=d.wallT-wave;
        const delta=offset-Math.round(offset);
        squeeze=Math.exp(-.5*(delta/.085)**2);
        const bulge=Math.exp(-.5*((delta-.17)/.105)**2);
        const wall=.395-.37*squeeze+.12*bulge;
        const spread=.155+.065*squeeze+.03*Math.sin(tau*(d.wallT*2-wave));
        radial=mix(wall+spread*d.wallOffset,radial,twist);
        depth=(d.fiber-.5)*.18*(1-twist);
      }
      const hx=Math.cos(angle)*radial+d.dx*.64*twist;
      const hz=Math.sin(angle)*radial+d.dz*.64*twist+depth;
      const branch=peel ? d.strand*(.46+1.03*along+.045*Math.sin(along*6))*branchWidth : 0;
      let x=mix(hx,branch,peel);
      let y=mix((d.wallT-.5)*2.12,(along-.5)*2.03+d.dy*.65,twist)+peel*(.38+.10*along);
      let z=hz*(1-peel*.78);
      if (gather<1) {
        const [rx,ry,rz]=d.ribbon;
        const pulse=shimmer*squeeze;
        // Roll and lift each fold in depth, then let the existing gather
        // blend the moving ribbon into the two contracting walls.
        const turn=.26*strength*Math.cos(breath-d.bend);
        const lift=.20*strength*Math.sin(breath-d.bend);
        const side=Math.sqrt(1-turn*turn), up=Math.sqrt(1-lift*lift);
        const depth=rz*side-rx*turn;
        const scale=breathingScale*(1+expansion+.024*pulse);
        glint=pulse*(1-gather)*(.35+.65*d.u);
        x=mix((rx*side+rz*turn)*scale,x,gather);
        y=mix((ry*up-depth*lift)*scale,y,gather);
        z=mix((depth*up+ry*lift)*scale,z,gather);
      }
      // Release lower rows while the upper helix is still zipped. Each trajectory
      // interpolates between two X coordinates on the same side of the midline.
      let flight=0;
      if (peel) {
        const release=peelStart(t)+releaseLag+d.seed*releaseSpread;
        flight=ease(release,release+flightDuration,assembly);
        const [mx,my,mz]=model[d.atom];
        let ax=mx+d.dx,ay=my+d.dy,az=mz+d.dz;
        if(live && flight) {
          // Turn each satellite's existing offset in 3D about its own atom.
          // The atom coordinates and the ligand stay on the scroll-driven pose.
          const dx=d.dx*cosY-d.dz*sinY*d.strand;
          const dz=d.dz*cosY+d.dx*sinY*d.strand;
          ax+=live*(dx-d.dx);
          ay+=live*(d.dy*cosX-dz*sinX-d.dy);
          az+=live*(dz*cosX+d.dy*sinX-d.dz);
        }
        const tx=(ax*rotZ+az*rotX)*1.12;
        const tz=(az*rotZ-ax*rotX)*1.12;
        const ty=(-ay*.95+tz*.17)*1.12;
        x=mix(x,tx,flight);
        y=mix(y,ty,flight)-Math.sin(Math.PI*flight)*(.12+d.u*.15);
        z=mix(z,tz,flight);
      }
      const scale=1/(1.95-z*.35)*1.95;
      let px=cx+x*size*scale,py=cy+y*size*scale;
      const settle=machinePhase>0 ? ease(d.seed*.10,.87+d.u*.13,machinePhase) : 0;
      if(machinePhase>0){
        const plume=Math.sin(Math.PI*settle)*machineWidth;
        px=mix(px,cx+d.machineX*machineWidth,settle)+Math.cos(d.u*tau)*plume*(.035+.09*d.seed);
        py=mix(py,cy+d.machineY*machineWidth,settle)-plume*(.045+.13*d.u)*Math.sin(d.seed*tau);
      }
      const point=d.screen;
      point.z=z; point.x=px; point.y=py;
      if(px< -5||px>w+5||py< -5||py>h+5){point.opacity=0;continue;}
      const color=flight>.84?atomColor[atoms[d.atom][0]]:d.color;
      const wallRadius=mix(.6+.38*d.seed,.76+.44*d.seed+.22*squeeze,gather);
      const particleRadius=d.core ? 1.44+.75*flight : .8;
      const radius=mix(wallRadius,particleRadius,twist)*(1+z*.51)*pointScale;
      const railOpacity=Math.max(.19,Math.min(1,(d.core ? .90 : .65)+z*.38));
      const wallOpacity=mix(.46+.4*d.seed,(.68+.32*d.seed)*(1-.58*d.fiber),gather);
      const opacity=mix(wallOpacity,railOpacity,twist);
      const tone=d.tone;
      const cadRadius=(.60+(tone%3)*.13+(tone>=3 ? .14 : 0))*metalScale;
      // Keep light passing down the split strands until each dot joins the protein.
      glint*=1-flight;
      point.r=mix(radius,cadRadius,settle)*(1+.35*glint);
      point.opacity=mix(mix(opacity,.90,settle),1,.75*glint);
      point.color=settle>d.seed?metalLight[tone]:color;
    }
    if(p>.735 && machinePhase<.35){
      ctx.strokeStyle="#c2d8ff";ctx.globalAlpha=.40*ease(.735,.81,p)*(1-ease(0,.35,machinePhase));ctx.lineWidth=Math.max(.7,size*.004);
      ctx.beginPath();let started=false;
      for(const {x,y,opacity} of backbone){
        if(!opacity){started=false;continue;}
        if(started)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        started=true;
      }
      ctx.stroke();
    }
    projected.sort(byDepth);
    function paintMetal(source,width,opacity) {
      if (opacity<=0) return;
      const base=cadWidth(), scale=width/base;
      const {layer,left,top}=metalLayer(source,base);
      ctx.globalAlpha=opacity;
      ctx.drawImage(layer,cx-left*scale,cy-top*scale,layer.width/pixelRatio*scale,layer.height/pixelRatio*scale);
    }
    paintMetal(machine,machineWidth,ease(.46,.98,machinePhase)*particleOpacity);
    for(const {x,y,r,opacity:a,color:c} of projected){
      if(!a)continue;
      ctx.fillStyle=c;ctx.globalAlpha=a*particleOpacity;
      if(r<1.25)ctx.fillRect(x-r*.75,y-r*.75,r*1.5,r*1.5);
      else if(r>2.15){const diameter=r*2.35;ctx.drawImage(sphereSprite(c),x-diameter/2,y-diameter/2,diameter,diameter);}
      else {ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();}
    }
    if(p>.755 && machinePhase<.25) {
      // Both endpoints use the same pose and projection as the protein particles.
      const approach=ease(.78,.956,p), visibility=ease(.755,.81,p)*(1-ease(0,.25,machinePhase));
      function project(v, offset=0) {
        const rx=(v[0]*rotZ+v[2]*rotX)*1.12;
        const rz=(v[2]*rotZ-v[0]*rotX)*1.12;
        const scale=1.95/(1.95-rz*.35);
        return [cx+(rx+offset*.74)*size*scale,cy+((-v[1]*.95+rz*.17)*1.12-offset*.48)*size*scale];
      }
      const points=ligand.map(v=>project(v,1-approach));
      ctx.globalAlpha=visibility;ctx.strokeStyle="#ff925a";ctx.lineWidth=Math.max(1.5,size*.009);
      ctx.beginPath();
      for(const [a,b] of structure.ligandEdges){ctx.moveTo(...points[a]);ctx.lineTo(...points[b]);}
      ctx.stroke();
      ctx.fillStyle="#ffd0a1";
      for(const point of points){ctx.beginPath();ctx.arc(...point,Math.max(1.6,size*.010),0,tau);ctx.fill();}
      const sulfur=project(site), carbon=points[structure.ligandContact];
      if(approach>.94) {
        ctx.strokeStyle="#fff0b2";ctx.lineWidth=Math.max(2,size*.014);ctx.beginPath();
        ctx.moveTo(...sulfur);ctx.lineTo(...carbon);ctx.stroke();
      }
      ctx.fillStyle="#ffca80";ctx.beginPath();ctx.arc(...sulfur,Math.max(3,size*.022),0,tau);ctx.fill();
      ctx.strokeStyle="#ffd3ac";ctx.lineWidth=1;ctx.globalAlpha=.82*visibility;ctx.beginPath();
      ctx.arc(...sulfur,Math.max(8,size*.058),0,tau);ctx.stroke();
    }
    ctx.globalAlpha=1;
    if(cadOpacity>0)paintSimulator(cadImage,machineWidth,cadOpacity);
  }
  cadImage.addEventListener("load",()=>{previous=-1;request();});
  section.classList.add("ready");
  window.addEventListener("scroll",request,{passive:true});
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{
    lastMotionFrame=0;
    if(!document.hidden)request();
  });
  reduced.addEventListener("change",resize);
  const observer=new ResizeObserver(resize);
  observer.observe(pin);
  observer.observe(section);
  resize();
})();
