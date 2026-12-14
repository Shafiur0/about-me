// Both sculptures follow the same trefoil. Build and cache each mesh on its first use.
(() => {
  'use strict';
  const canvas = document.querySelector('#knot');
  const poster = document.querySelector('.poster');
  const stage = canvas.parentElement;
  const controls = document.querySelector('.art-controls');
  const pause = controls.querySelector('.motion');
  const hint = controls.querySelector('.spin-hint');
  const toggle = controls.querySelector('.switch-art');
  const photos = stage.querySelector('.photo-scene');
  const material = controls.querySelector('.switch-material');
  let sculpture = new URLSearchParams(location.search).get('art') === 'photo-knot';
  let film = true;
  let album, loading, gl, metalMesh, filmMesh;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)');
  const { sin, cos, PI, hypot } = Math;
  const TAU = 2 * PI;
  const add = (a,b) => a.map((x,i) => x + b[i]);
  const sub = (a,b) => a.map((x,i) => x - b[i]);
  const scale = (a,k) => a.map(x => x * k);
  const unit = a => scale(a, 1/hypot(...a));
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const path = t => [sin(t) + 2*sin(2*t), cos(t) - 2*cos(2*t), -1.14*sin(3*t)];

  function buildMesh(isFilm) {
    const rows = small.matches ? 288 : 432;
    const sides = isFilm ? 48 : (small.matches ? 72 : 112);
    const centers = Array.from({ length: rows }, (_,i) => path(i*TAU/rows));
    const positions = centers.map((center, i) => {
      const t = i*TAU/rows;
      const tangent = unit(sub(path(t+.001), path(t-.001)));
      const normal = unit(cross(tangent, [0,0,1]));
      const binormal = cross(tangent, normal);
      const twist = isFilm ? .29*sin(3*t+.8) : t + .33*sin(3*t) + .47;
      const u = add(scale(normal, cos(twist)), scale(binormal, sin(twist)));
      const v = cross(tangent, u);
      return Array.from({length:sides}, (_,j) => {
        const a = TAU*j/sides;
        if (isFilm) {
          // Flatten the faces of the ribbon, leaving rounded rails for the chrome.
          const r = (cos(a)**6 + sin(a)**6)**(-1/6);
          return add(center, add(scale(u,.88*r*cos(a)), scale(v,.41*r*sin(a))));
        }
        const radius = .795 / Math.pow(Math.abs(cos(a))**3.5 + Math.abs(sin(a))**3.5, 1/3.5);
        return add(center, add(scale(u, 1.05*radius*cos(a)), scale(v, .86*radius*sin(a))));
      });
    });
    const points = [];
    const triangles = [];
    for (let i = 0; i <= rows; i++) {
      const ring = positions[i%rows];
      const prev = positions[(i+rows-1)%rows];
      const next = positions[(i+1)%rows];
      for (let j = 0; j <= sides; j++) {
        const p = ring[j%sides];
        const n = unit(cross(sub(ring[(j+1)%sides], ring[(j+sides-1)%sides]), sub(next[j%sides],prev[j%sides])));
        // Integrate visibility along the other lobes to shade the crossings.
        let occlusion = 0;
        for (let k=0; k<rows; k+=rows/36) {
          const c = centers[k];
          const x = c[0]-p[0], y = c[1]-p[1], z = c[2]-p[2];
          const d2 = x*x + y*y + z*z;
          occlusion += Math.max(0, x*n[0]+y*n[1]+z*n[2]+.55) / (d2*d2+.2);
        }
        const angle = TAU*j/sides;
        const across = isFilm ? cos(angle) / (cos(angle)**6 + sin(angle)**6)**(1/6) : 0;
        points.push(...p, ...n, j/sides, Math.exp(-occlusion*.72), i/rows, across);
        if (i === rows || j === sides) continue;
        const a = i*(sides+1)+j, b = a+sides+1;
        triangles.push(a,a+1,b, b,a+1,b+1);
      }
    }
    return { vertices: new Float32Array(points), indices: new Uint16Array(triangles) };
  }

  const rotation = `
    uniform vec3 angles;
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c,s,-s,c); }
    vec3 rotate(vec3 p) {
      p.yz = rot(angles.x) * p.yz;
      p.xz = rot(angles.y) * p.xz;
      p.xy = rot(angles.z) * p.xy;
      return p;
    }
  `;
  const vertex = `
    attribute vec3 pos, normal;
    attribute vec4 surface;
    varying vec3 P, N;
    varying vec4 detail;
    ${rotation}
    void main() {
      P = rotate(pos);
      N = rotate(normal);
      detail = surface;
      gl_Position = vec4(P.xy / 4.14, -.16*P.z, 1.0-P.z/22.);
    }
  `;
  const fragment = `
    precision highp float;
    varying vec3 P, N;
    varying vec4 detail;
    #ifdef FILM
    ${rotation}
    uniform sampler2D album;
    uniform float travel, total;
    uniform bool picking;
    vec3 photograph(float id, vec2 uv) {
      float tile = mod(id,total);
      vec2 cell = vec2(mod(tile,8.),floor(tile/8.));
      return texture2D(album,(cell+clamp(uv,.015,.985))*.125).rgb;
    }
    #endif
    float band(float d, float w, float feather) {
      return 1. - smoothstep(w,w+feather,abs(d));
    }
    vec3 studio(vec3 r) {
      // Curved strip lights and two banks of softboxes reflected in the alloy.
      vec3 ice = vec3(.27,.88,1.);
      vec3 violet = vec3(.62,.29,1.);
      vec3 color = vec3(.024,.032,.072);
      float top = r.y + .19*r.x - .13*r.z;
      float side = r.x + .43*r.y - .18*r.z;
      float rim = r.z + .2*r.x;
      color += vec3(.41,.46,.62)*smoothstep(.08,.98,top);
      color += vec3(.68,.77,.91)*band(top-.6,.085,.14);
      color += vec3(.71,.78,.87)*band(top-.44,.014,.024);
      color += vec3(.26,.3,.46)*band(top-.2,.045,.17)*smoothstep(.2,1.,r.z);
      color += vec3(.36,.39,.52)*band(top+.63,.08,.13);
      color += vec3(.61,.7,.96)*band(top+.79,.019,.019);
      color += ice * band(side+.91,.12,.18);
      color += vec3(.03,.34,1.) * band(side+.7,.05,.2);
      color += violet * band(side-.89,.15,.21);
      color += vec3(.39,.18,.99)*band(side-.62,.028,.05);
      color += vec3(.5,.46,.75)*band(rim+.7,.05,.13);
      color += vec3(.29,.3,.47)*band(rim+.54,.012,.02);
      color += vec3(.72,.83,1.) * band(rim-.12,.018,.035)*smoothstep(-.3,.55,r.y);
      return color;
    }
    void main() {
      vec3 eye = normalize(vec3(0.,0.,22.)-P);
      vec3 n = normalize(N);
      float v = detail.x*4.;
      float u = fract(v)-.5;
      float g = abs(u);
      float fresnel = pow(1.-abs(dot(n,eye)),3.);
      vec3 r = reflect(-eye,n);
      vec3 light = mix(vec3(.04,.83,1.),vec3(.51,.20,1.),smoothstep(-2.2,2.,P.x-.5*P.y));
      vec3 base = studio(normalize(r + .085 * P));
      // Fine grooves along the sweep and a narrow recessed luminous filament.
      float ribs = band(g-.30,.07,.016);
      float groove = smoothstep(.56,.97,cos(91.106*v));
      base *= 1. - ribs*groove*.55;
      base *= .84+.16*cos(u*6.28);
      base += (.19 + .89*fresnel) * light * (.35 + .65*max(0.,-r.z));
      base += vec3(.43,.54,.96)*fresnel;
      base *= (.07+.93*pow(detail.y,1.28));
      base *= 1. - .8*band(u-.21,.014,.006);
      base += light * (band(u-.21,.004,.005)*1.52 + .21*band(u-.21,.01,.07));
      base += light * band(u+.4,.002,.005)*.42;
      #ifdef FILM
      // A closed loop has a fixed number of slots. Crossfade the frame that
      // passes under the central crossing so the whole album can feed through.
      const float slots = 17.;
      float frame = detail.z*slots + travel;
      float id = floor(frame);
      float center = id+.5-travel;
      if (center > 12.55) { center -= slots; id -= slots; }
      float blend = smoothstep(11.75,12.36,center);
      float x = fract(frame)-.5;
      float y = detail.w;
      float edge = abs(y);
      vec2 d = abs(vec2(x,.57*y))-vec2(.432,.395);
      float border = length(max(d,0.))+min(max(d.x,d.y),0.)-.04;
      if (picking) {
        float selected = mod(id+(blend>.5 ? -slots : 0.),total);
        gl_FragColor = vec4(border < .01 ? (selected+1.)/255. : 0.,0.,0.,1.);
        return;
      }
      vec3 trim = light + vec3(.36,.34,.38);
      vec3 strip = vec3(.014,.021,.058)+.12*base+.09*light;
      strip += trim*band(border-.009,.002,.008)*.6;
      strip += trim*band(edge-.89,.009,.011);
      strip += trim*band(edge-.829,.020,.01)*band(fract(frame*8.)-.5,.15,.06)*.73;
      base += light * .38 + vec3(.18,.26,.32)*band(edge-.954,.006,.014);
      base = mix(strip,base,smoothstep(.895,.921,edge));
      if (border < .007) {
        // Orient each frame with its own projected tangent so portraits remain
        // upright as the sculpture rotates, including on the reverse face.
        float t = center*6.2831853/slots;
        vec3 direction = normalize(vec3(cos(t)+4.*cos(2.*t),-sin(t)+4.*sin(2.*t),-3.42*cos(3.*t)));
        vec3 tangent = rotate(direction);
        vec2 axis = normalize(vec2(tangent.x,-tangent.y));
        vec2 uv = axis*x + vec2(-axis.y,axis.x)*y*.57*(detail.x>.5 ? 1. : -1.);
        uv = .5 + uv/max(1.,abs(axis.x)+abs(axis.y));
        // Compensate for the narrower inside edge of a turn in screen space.
        vec3 mid = rotate(vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-1.14*sin(3.*t)));
        vec3 radial = normalize(vec3(direction.y,-direction.x,0.));
        float twist = .29*sin(3.*t+.8);
        vec3 face = cross(direction,radial)*cos(twist)-radial*sin(twist);
        mid += rotate(face)*(detail.x>.5 ? -.41 : .41);
        vec2 projected = .5 + (P.xy-mid.xy)*vec2(1.,-1.)/(1.94+.52*abs(axis.x*axis.y));
        uv = mix(uv,projected,.81);
        uv.y -= .045;
        vec3 photo = photograph(id,uv);
        if (blend > 0.) photo = mix(photo,photograph(id-slots,uv),blend);
        photo *= (.39+.68*detail.y)*smoothstep(-6.,.95,P.z);
        photo += base*.10 + light*(.21*fresnel+.018) + .046*studio(r);
        base = mix(photo,base,smoothstep(-.006,.007,border));
      }
      #endif
      gl_FragColor = vec4(base,1.);
    }
  `;
  function renderer(gl, texture) {
    const program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, vertex);
    attach(gl.FRAGMENT_SHADER, texture ? '#define FILM\n'+fragment : fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const { vertices, indices } = buildMesh(!!texture);
    function buffer(target, data) {
      const object = gl.createBuffer();
      gl.bindBuffer(target, object);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return object;
    }
    const positionBuffer = buffer(gl.ARRAY_BUFFER,vertices);
    const indexBuffer = buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    const attributes = [['pos',0,3], ['normal',12,3], ['surface',24,4]].map(([name,offset,size]) =>
      [gl.getAttribLocation(program,name),offset,size]);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const angles = gl.getUniformLocation(program,'angles');
    const travel = gl.getUniformLocation(program,'travel');
    const picking = gl.getUniformLocation(program,'picking');
    // A one-pixel, single-sample target prevents MSAA from mixing the IDs
    // of two adjacent photos. Offset the viewport to the pointer on a tap.
    const target = texture && gl.createFramebuffer();
    if (texture) {
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      const color = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,color);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      const depth = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1,1);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(gl.getUniformLocation(program,'album'),0);
      gl.uniform1f(gl.getUniformLocation(program,'total'),album.length);
    }
    const count = indices.length;
    return (x,y,z,offset,pick) => {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER,positionBuffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
      for (const [location,byteOffset,size] of attributes) {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location,size,gl.FLOAT,false,40,byteOffset);
      }
      if (pick) gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.viewport(pick ? -pick.x : 0,pick ? -pick.y : 0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angles,x,y,z);
      if (texture) {
        gl.uniform1f(travel,offset);
        gl.uniform1i(picking,pick ? 1 : 0);
      }
      if (pick) gl.disable(gl.DITHER);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
      if (pick) {
        // Read just the tapped pixel, with the same depth test as the display.
        const pixel = new Uint8Array(4);
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.enable(gl.DITHER);
        return pixel[0]-1;
      }
    };
  }

  // When WebGL is disabled, project the same path onto a 2D canvas and
  // depth-sort round photo frames. The drag gestures and album still work.
  function canvasFilm(texture) {
    const pen = canvas.getContext('2d');
    const slots = 17;
    let frames = [];
    return (pitch,yaw,roll,offset,pick) => {
      if (pick) {
        const y = canvas.height-1-pick.y;
        return frames.findLast(p => hypot(p.x-pick.x,p.y-y) < p.r)?.id ?? -1;
      }
      const size = canvas.width;
      const rotate = (a,b,t) => [a*cos(t)-b*sin(t),a*sin(t)+b*cos(t)];
      function project(t) {
        let [x,y,z] = path(t);
        [y,z] = rotate(y,z,pitch);
        [x,z] = rotate(x,z,yaw);
        [x,y] = rotate(x,y,roll);
        const scale = size/(8.28*(1-z/22));
        return {x:size/2+x*scale, y:size/2-y*scale, z, r:scale*.81};
      }
      pen.clearRect(0,0,size,size);
      const rail = pen.createLinearGradient(0,0,size,size*.5);
      rail.addColorStop(0,'#56f5ff');
      rail.addColorStop(.5,'#8aaaff');
      rail.addColorStop(1,'#cd78ff');
      pen.strokeStyle = rail;
      pen.lineWidth = size*.017;
      pen.beginPath();
      for (let i=0;i<=144;i++) {
        const point = project(i*TAU/144);
        pen.lineTo(point.x,point.y);
      }
      pen.stroke();
      frames = Array.from({length:slots}, (_,i) => {
        const n = Math.ceil(offset-5.45)+i;
        return {...project((n+.5-offset)*TAU/slots), id:(n+album.length)%album.length};
      }).sort((a,b) => a.z-b.z);
      for (const {x,y,z,r,id} of frames) {
        pen.save();
        pen.beginPath();
        pen.arc(x,y,r,0,TAU);
        pen.lineWidth = size*.012;
        pen.stroke();
        pen.clip();
        pen.drawImage(texture,id%8*256,Math.floor(id/8)*256,256,256,x-r,y-r,r*2,r*2);
        pen.fillStyle = 'rgba(6,12,38,'+ Math.max(0,.14-.12*z)+')';
        pen.fill();
        pen.restore();
      }
    };
  }

  const stars = document.querySelector('#stars');
  const ctx = stars.getContext('2d');
  let particles = [];
  let time = 0;
  let width, height;
  function drawStars() {
    ctx.clearRect(0,0,width,height);
    for (const p of particles) {
      const x = p.x + sin(time*.13+p.phase)*11;
      const y = (p.y + height - time*p.speed%height)%height;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha * (.72+.28*sin(p.phase+time*.7));
      if (p.flare) {
        ctx.fillRect(x-4,y,9,.8);
        ctx.fillRect(x,y-4,.8,9);
      } else {
        ctx.beginPath();
        ctx.arc(x,y,p.r,0,TAU);
        ctx.fill();
      }
    }
  }
  let drawMesh;
  let pitch=0, yaw=0, drag;
  let paused=reduce.matches, visible=true, frame=0, last=0;
  function drawFilm(pick) {
    return filmMesh(.21+pitch+.35*sin(time*.27), -.27+yaw+.35*sin(time*.23),
      -.30+time*.065, (time*.46+.5)%album.length, pick);
  }
  function draw() {
    if (sculpture && drawMesh && film) drawFilm();
    else if (sculpture) drawMesh?.(.13 + pitch + .22*sin(time*.35), -.18 + yaw + .26*sin(time*.27), -.36 + time*.09);
    drawStars();
  }
  function loop(now) {
    const elapsed = now - last;
    if (elapsed >= (small.matches ? 32 : 23)) {
      if (!drag) time += Math.min(elapsed,70)*.001;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!paused && visible && !document.hidden && !document.querySelector('dialog[open]')) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
    pause.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
    pause.title = paused ? 'Resume animations' : 'Pause animations';
    pause.setAttribute('aria-label', pause.title);
    document.documentElement.classList.toggle('paused', paused);
  }
  function resize() {
    width = stars.offsetWidth;
    height = stars.offsetHeight;
    const dpr = Math.min(devicePixelRatio, 1.5);
    stars.width = width*dpr;
    stars.height = height*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    particles = Array.from({length: Math.min(290,Math.floor(width*height/4350))}, (_,i) => ({
      x: Math.random()*width, y: Math.random()*height, speed: 1+Math.random()*4,
      phase: Math.random()*TAU, r: .3+Math.random()**3*1.15,
      color: ['#5fceff','#b196ff','#c2d9ff','#6f8aff'][i%4],
      alpha: Math.random()*.65+.18, flare: i%35===0
    }));
    const size = Math.min(small.matches ? 720 : 1160, Math.ceil(stage.offsetWidth*Math.max(1.4, devicePixelRatio)));
    if (canvas.width !== size) canvas.width = canvas.height = size;
    draw();
  }

  function showArt() {
    drawMesh = film ? filmMesh : metalMesh;
    stage.parentElement.dataset.art = sculpture ? 'sculpture' : 'photos';
    canvas.hidden = !sculpture || !drawMesh;
    poster.hidden = !sculpture || !!drawMesh;
    photos.hidden = sculpture;
    controls.hidden = false;
    controls.querySelector('.reel-controls').hidden = sculpture;
    hint.hidden = canvas.hidden;
    hint.querySelector('b').hidden = !film;
    canvas.setAttribute('aria-label', (film ? '3D photo knot. Press Enter to browse the album.' : '3D sculpture.') +
      ' Drag or use arrow keys to rotate. Press Space to pause or resume.');
    material.hidden = !sculpture;
    material.querySelector('use').setAttribute('href',film ? '#cube' : '#film');
    material.title = film ? 'Show metallic knot' : 'Show photo knot';
    material.setAttribute('aria-label',material.title);
    toggle.querySelector('use').setAttribute('href', sculpture ? '#pictures' : '#cube');
    toggle.title = sculpture ? 'Show portraits' : (film ? 'Show 3D photo knot' : 'Show metallic knot');
    toggle.setAttribute('aria-label', toggle.title);
  }
  async function prepareFilm() {
    const texture = new Image();
    texture.src = 'assets/photo-knot.webp?v=5.3';
    const [items] = await Promise.all([
      fetch('assets/photo-knot.json?v=5.3').then(response => response.json()), texture.decode()
    ]);
    album = items;
    if (!gl) filmMesh = canvasFilm(texture);
    else if (!gl.isContextLost()) filmMesh = renderer(gl,texture);
  }
  function start() {
    if (sculpture) try {
      gl ||= canvas.getContext('webgl',{antialias:true, alpha:true, powerPreference:'low-power'});
      if (film && !filmMesh && !loading) {
        loading = prepareFilm().catch(error => {
          console.warn('Photo knot unavailable',error);
          film = false;
        }).finally(() => {
          loading = null;
          if (!gl?.isContextLost()) start();
        });
      }
      if (gl && !film && !metalMesh) metalMesh = renderer(gl);
    } catch (error) { console.warn('Using the sculpture poster', error); }
    showArt();
    resize();
    sync();
  }
  toggle.addEventListener('click', () => {
    sculpture = !sculpture;
    start();
  });
  material.addEventListener('click', () => {
    film = !film;
    start();
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    metalMesh = filmMesh = null;
    showArt();
  });
  canvas.addEventListener('webglcontextrestored', start);
  function openFrame(index) {
    if (index >= 0 && index < album.length) {
      canvas.dispatchEvent(new CustomEvent('open-album',{detail:{photos:album,index}}));
    }
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { x:event.clientX, y:event.clientY, yaw, pitch };
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    if (!drag.moved && hypot(event.clientX-drag.x,event.clientY-drag.y) < 5) return;
    drag.moved = true;
    const speed=5/canvas.clientWidth;
    yaw = drag.yaw - (event.clientX-drag.x)*speed;
    pitch = drag.pitch + (event.clientY-drag.y)*speed;
    if (paused) draw();
  });
  canvas.addEventListener('pointerup', event => {
    if (!drag || drag.moved || !event.isPrimary || !film || !filmMesh) return;
    const box = canvas.getBoundingClientRect();
    const x = Math.floor((event.clientX-box.left)*canvas.width/box.width);
    const y = canvas.height-1-Math.floor((event.clientY-box.top)*canvas.height/box.height);
    const index = drawFilm({x,y});
    openFrame(index);
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Enter' && film && album) openFrame(0);
    else if (event.key === ' ') pause.click();
    else if (event.key === 'ArrowUp') pitch -= .14;
    else if (event.key === 'ArrowDown') pitch += .14;
    else if (event.key === 'ArrowRight') yaw -= .14;
    else if (event.key === 'ArrowLeft') yaw += .14;
    else return;
    event.preventDefault();
    draw();
  });
  start();
  new ResizeObserver(resize).observe(stars);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(stage);
  reduce.addEventListener('change', () => { paused = reduce.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  const modalWatch = new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(dialog => modalWatch.observe(dialog, { attributeFilter:['open'] }));
})();
