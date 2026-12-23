/* Motor 3D dos personagens: geometria gerada por código, um único shader com luz de estúdio e uma única tela WebGL
   compartilhada, copiada para os canvas de cada lugar. Sem biblioteca e sem arquivo externo. */
const G3 = (() => {
  /* ---------- Matrizes 4x4 em coluna ---------- */
  const mul = (a, b) => {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++)
          o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
    ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    /* posição, giro (ordem Y, X, Z) e escala */
    trs = (t, r, s) => {
      const cx = Math.cos(r[0]),
        sx = Math.sin(r[0]),
        cy = Math.cos(r[1]),
        sy = Math.sin(r[1]),
        cz = Math.cos(r[2]),
        sz = Math.sin(r[2]);
      return new Float32Array([
        (cy * cz + sy * sx * sz) * s[0], cx * sz * s[0], (-sy * cz + cy * sx * sz) * s[0], 0,
        (-cy * sz + sy * sx * cz) * s[1], cx * cz * s[1], (sy * sz + cy * sx * cz) * s[1], 0,
        sy * cx * s[2], -sx * s[2], cy * cx * s[2], 0,
        t[0], t[1], t[2], 1
      ]);
    },
    olha = (e, c) => {
      const n = v => {
          const l = Math.hypot(...v) || 1;
          return v.map(x => x / l);
        },
        x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
        z = n(e.map((v, i) => v - c[i])),
        x = n(x3([0, 1, 0], z)),
        y = x3(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]);
    },
    persp = (f, a, n, z) => {
      const t = 1 / Math.tan(f / 2);
      return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, (2 * z * n) / (n - z), 0]);
    },
    orto = (w, n, z) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / w, 0, 0, 0, 0, 2 / (n - z), 0, 0, 0, (z + n) / (n - z), 1]),
    lin = h => {
      const v = parseInt(h.slice(1), 16);
      return [v >> 16, (v >> 8) & 255, v & 255].map(x => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    };

  /* ---------- Geometria: {p, n, u, i} e caixa envolvente ---------- */
  const fecha = (p, n, u, i) => {
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let k = 0; k < p.length; k++) {
      b[k % 3] = Math.min(b[k % 3], p[k]);
      b[3 + (k % 3)] = Math.max(b[3 + (k % 3)], p[k]);
    }
    return { p: new Float32Array(p), n: new Float32Array(n), u: new Float32Array(u), i: new Uint16Array(i), b };
  };
  const grade = (a, b, i = [], o = 0) => {
    for (let r = 0; r < a; r++)
      for (let c = 0; c < b; c++) {
        const k = o + r * (b + 1) + c;
        i.push(k, k + b + 1, k + 1, k + 1, k + b + 1, k + b + 2);
      }
    return i;
  };
  /* curva suave por pontos quaisquer (Catmull-Rom) */
  const curva = (pts, n) => {
    const o = [],
      m = pts.length - 1;
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * m,
        i = Math.min(m - 1, Math.floor(t)),
        f = t - i,
        P = j => pts[Math.max(0, Math.min(m, j))],
        [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      o.push(b.map((_, x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * f + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * f * f + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * f ** 3)));
    }
    return o;
  };
  /* sólido de revolução: perfil [[raio, altura], ...] de baixo para cima */
  const torno = (perfil, { seg = 40, suave = 0 } = {}) => {
    const q = suave ? curva(perfil, suave).map(([r, y]) => [Math.max(0, r), y]) : perfil,
      p = [],
      n = [],
      u = [];
    q.forEach(([r, y], j) => {
      const a = q[Math.max(0, j - 1)],
        b = q[Math.min(q.length - 1, j + 1)];
      let nx = b[1] - a[1],
        ny = a[0] - b[0];
      if (r < 1e-4) {
        nx = 0;
        ny = j ? 1 : -1;
      }
      const l = Math.hypot(nx, ny) || 1;
      for (let k = 0; k <= seg; k++) {
        const t = (k / seg) * 6.283185307,
          s = Math.sin(t),
          c = Math.cos(t);
        p.push(r * s, y, r * c);
        n.push((nx / l) * s, ny / l, (nx / l) * c);
        u.push(k / seg, j / (q.length - 1));
      }
    });
    return fecha(p, n, u, grade(q.length - 1, seg).map((v, k, a) => a[k - (k % 3) + [0, 2, 1][k % 3]]));
  };
  const esfera = (s = 32) => torno(Array.from({ length: s / 2 + 1 }, (_, k) => [Math.sin((k / (s / 2)) * Math.PI), -Math.cos((k / (s / 2)) * Math.PI)]), { seg: s });
  /* elipsoide "quadrado": |x/a|^n + |y/b|^n + |z/c|^n = 1 */
  const bloco = (r, e = 3.4, s = 44) => {
    const g = esfera(s),
      p = [],
      n = [];
    for (let k = 0; k < g.p.length; k += 3) {
      const d = [g.p[k], g.p[k + 1], g.p[k + 2]],
        /* espalha os pontos para as quinas ficarem lisas */
        w = d.map(v => Math.sign(v) * Math.abs(v) ** 0.82),
        t = w.reduce((a, v, i) => a + Math.abs(v / r[i]) ** e, 0) ** (-1 / e),
        q = w.map(v => v * t),
        m = q.map((v, i) => (Math.sign(v) * Math.abs(v / r[i]) ** (e - 1)) / r[i]),
        l = Math.hypot(...m) || 1;
      p.push(...q);
      n.push(...m.map(v => v / l));
    }
    return fecha(p, n, g.u, g.i);
  };
  /* tubo por uma linha; raio fixo ou função de 0 a 1. fim: pontas arredondadas */
  const tubo = (pts, raio, { seg = 14, n: N = 24, suave = true, anel = false } = {}) => {
    const c = suave ? curva(pts, N) : pts,
      m = c.length,
      R = typeof raio === 'function' ? raio : () => raio,
      p = [],
      n = [],
      u = [];
    let ref = null,
      linhas = 0;
    const V = (a, b) => a.map((v, i) => v - b[i]),
      nz = v => {
        const l = Math.hypot(...v) || 1;
        return v.map(x => x / l);
      },
      x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const roda = (o, t, r, e, v) => {
      const b = x3(t, ref);
      for (let k = 0; k <= seg; k++) {
        const a = (k / seg) * 6.283185307,
          d = ref.map((x, i) => x * Math.cos(a) + b[i] * Math.sin(a)),
          f = Math.cos(e),
          g = Math.sin(e);
        p.push(...o.map((x, i) => x + (d[i] * f + t[i] * g) * r));
        n.push(...d.map((x, i) => x * f + t[i] * g));
        u.push(k / seg, v);
      }
      linhas++;
    };
    for (let j = 0; j < m; j++) {
      const t = nz(anel ? V(c[(j + 1) % (m - 1)], c[(j - 1 + m - 1) % (m - 1)]) : V(c[Math.min(m - 1, j + 1)], c[Math.max(0, j - 1)]));
      if (!ref) ref = nz(x3(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      else {
        const d = ref[0] * t[0] + ref[1] * t[1] + ref[2] * t[2];
        ref = nz(ref.map((x, i) => x - t[i] * d));
      }
      const r = R(j / (m - 1));
      if (!j && !anel) for (let k = 5; k > 0; k--) roda(c[j], t, r, (-k / 5) * 1.5708, 0);
      roda(c[j], t, r, 0, j / (m - 1));
      if (j === m - 1 && !anel) for (let k = 1; k < 6; k++) roda(c[j], t, r, (k / 5) * 1.5708, 1);
    }
    return fecha(p, n, u, grade(linhas - 1, seg).map((v, k, a) => a[k - (k % 3) + [0, 2, 1][k % 3]]));
  };
  const volta = (a, b, r, o = {}) => {
    const N = o.n || 48,
      y = o.y || (() => 0);
    return tubo(Array.from({ length: N + 1 }, (_, k) => [a * Math.sin((k / N) * 6.283185307), y((k / N) * 6.283185307), b * Math.cos((k / N) * 6.283185307)]), r, { suave: false, anel: true, seg: o.seg || 12 });
  };
  /* folha de pano: f(u de -1 a 1, v de 0 a 1) → ponto. Dois lados, com espessura */
  const pano = (f, a = 18, b = 18, e = 0.02) => {
    const p = [],
      n = [],
      u = [],
      i = [];
    for (const L of [1, -1]) {
      const o = p.length / 3;
      for (let r = 0; r <= b; r++)
        for (let c = 0; c <= a; c++) {
          const x = (c / a) * 2 - 1,
            y = r / b,
            q = f(x, y),
            dx = f(x + 0.01, y).map((v, k) => v - q[k]),
            dy = f(x, y + 0.01).map((v, k) => v - q[k]),
            m = [dy[1] * dx[2] - dy[2] * dx[1], dy[2] * dx[0] - dy[0] * dx[2], dy[0] * dx[1] - dy[1] * dx[0]],
            l = (Math.hypot(...m) || 1) * L;
          const bx = Math.min(1, (1 - Math.abs(x)) * a * 0.5, (1 - y) * b * 0.5, y * b * 0.5 + 0.2);
          p.push(...q.map((v, k) => v + (m[k] / l) * e * bx));
          n.push(...m.map(v => v / l));
          u.push(c / a, y);
        }
      const g = grade(b, a, [], o);
      i.push(...(L > 0 ? g : g.map((v, k, z) => z[k - (k % 3) + [0, 2, 1][k % 3]])));
    }
    return fecha(p, n, u, i);
  };
  /* superfície de um campo de distância (surface nets): formas orgânicas que se fundem */
  const massa = (f, lo, hi, N = 44) => {
    const h = Math.max(...hi.map((v, k) => v - lo[k])) / N,
      D = hi.map((v, k) => Math.ceil((v - lo[k]) / h) + 1),
      [X, Y, Z] = D,
      val = new Float32Array(X * Y * Z),
      id = new Int32Array(X * Y * Z).fill(-1),
      K = (x, y, z) => x + X * (y + Y * z),
      p = [],
      n = [],
      u = [],
      ix = [];
    for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) val[K(x, y, z)] = f(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
    for (let z = 0; z < Z - 1; z++)
      for (let y = 0; y < Y - 1; y++)
        for (let x = 0; x < X - 1; x++) {
          const k0 = K(x, y, z),
            g0 = val[k0] < 0;
          if (g0 === val[k0 + 1] < 0 && g0 === val[k0 + X] < 0 && g0 === val[k0 + X + 1] < 0 && g0 === val[k0 + X * Y] < 0 && g0 === val[k0 + X * Y + 1] < 0 && g0 === val[k0 + X * Y + X] < 0 && g0 === val[k0 + X * Y + X + 1] < 0) continue;
          let s = [0, 0, 0],
            c = 0;
          const at = (a, b, d) => val[K(x + a, y + b, z + d)],
            corte = (a, b) => {
              const va = at(...a),
                vb = at(...b);
              if (va < 0 === vb < 0) return;
              const t = va / (va - vb);
              s = s.map((v, k) => v + a[k] + (b[k] - a[k]) * t);
              c++;
            };
          for (let a = 0; a < 2; a++)
            for (let b = 0; b < 2; b++) {
              corte([0, a, b], [1, a, b]);
              corte([a, 0, b], [a, 1, b]);
              corte([a, b, 0], [a, b, 1]);
            }
          if (!c) continue;
          let q = [lo[0] + (x + s[0] / c) * h, lo[1] + (y + s[1] / c) * h, lo[2] + (z + s[2] / c) * h];
          const e = h * 0.35,
            grad = q => [f(q[0] + e, q[1], q[2]) - f(q[0] - e, q[1], q[2]), f(q[0], q[1] + e, q[2]) - f(q[0], q[1] - e, q[2]), f(q[0], q[1], q[2] + e) - f(q[0], q[1], q[2] - e)];
          let g = grad(q),
            l = Math.hypot(...g) || 1;
          /* encosta o ponto na superfície: some o serrilhado da grade */
          const d = f(...q) / Math.max(0.35, l / (2 * e));
          q = q.map((v, k) => v - (g[k] / l) * d);
          g = grad(q);
          l = Math.hypot(...g) || 1;
          id[K(x, y, z)] = p.length / 3;
          p.push(...q);
          n.push(...g.map(v => v / l));
          u.push(0, 0);
        }
    const quad = (a, b, c, d, v) => (v ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c));
    for (let z = 1; z < Z - 1; z++)
      for (let y = 1; y < Y - 1; y++)
        for (let x = 1; x < X - 1; x++) {
          const o = val[K(x, y, z)] < 0;
          if (o !== val[K(x + 1, y, z)] < 0) quad(id[K(x, y - 1, z - 1)], id[K(x, y, z - 1)], id[K(x, y, z)], id[K(x, y - 1, z)], o);
          if (o !== val[K(x, y + 1, z)] < 0) quad(id[K(x - 1, y, z - 1)], id[K(x - 1, y, z)], id[K(x, y, z)], id[K(x, y, z - 1)], o);
          if (o !== val[K(x, y, z + 1)] < 0) quad(id[K(x - 1, y - 1, z)], id[K(x, y - 1, z)], id[K(x, y, z)], id[K(x - 1, y, z)], o);
        }
    return fecha(p, n, u, ix);
  };
  /* peças para os campos */
  const F = {
    une: (a, b, k) => {
      const h = Math.max(k - Math.abs(a - b), 0) / k;
      return Math.min(a, b) - h * h * k * 0.25;
    },
    bola: (x, y, z, c, r) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r,
    elip: (x, y, z, c, r) => {
      const a = (x - c[0]) / r[0],
        b = (y - c[1]) / r[1],
        d = (z - c[2]) / r[2],
        k0 = Math.hypot(a, b, d),
        k1 = Math.hypot(a / r[0], b / r[1], d / r[2]);
      return k1 ? (k0 * (k0 - 1)) / k1 : -Math.min(...r);
    },
    /* cápsula que afina de r1 para r2 */
    haste: (x, y, z, a, b, r1, r2) => {
      const d = b.map((v, k) => v - a[k]),
        q = [x - a[0], y - a[1], z - a[2]],
        t = Math.max(0, Math.min(1, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
      return Math.hypot(...q.map((v, k) => v - d[k] * t)) - r1 - (r2 - r1) * t;
    },
    /* polígono com espessura e cantos redondos */
    placa: (pts, e, r) => (x, y, z) => {
      let d = 1e9,
        s = 1;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i],
          [bx, by] = pts[j],
          ex = bx - ax,
          ey = by - ay,
          wx = x - ax,
          wy = y - ay,
          t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
        d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t));
        const c = [y >= ay, y < by, ex * wy > ey * wx];
        if (c.every(Boolean) || !c.some(Boolean)) s = -s;
      }
      d = s * d + r;
      const w = Math.abs(z) - e + r;
      return Math.min(Math.max(d, w), 0) + Math.hypot(Math.max(d, 0), Math.max(w, 0)) - r;
    }
  };

  /* ---------- Shaders ---------- */
  const COMUM = `#version 300 es
precision highp float;precision highp int;`;
  const VERT = `${COMUM}
in vec3 aP,aN;in vec2 aU;uniform mat4 uV,uM,uL;uniform vec4 uO;uniform int uT;uniform float uBias;
out vec3 P,N,Q;out vec2 U;out vec3 S;
vec3 dobra(vec3 p){
 if(uT==1){float s=max(0.,-p.y);p.x+=uO.x*s*s*sin(uO.y*s-uO.z);p.z+=uO.x*uO.w*s*s*cos(uO.y*s-uO.z);}
 else if(uT==2){float s=max(0.,-p.y);p.z+=uO.x*s*sin(uO.y*s-uO.z+p.x*uO.w);p.x+=uO.x*.35*s*sin(uO.y*.7*s-uO.z);}
 else if(uT==3){float s=max(0.,-p.y);p.xz*=1.+uO.x*sin(uO.y*s-uO.z*2.3)*s;p.x+=uO.x*s*s*.5*sin(uO.y*.8*s-uO.z);p.y*=1.+uO.x*.6*sin(uO.z*1.7);}
 return p;}
void main(){vec3 p=dobra(aP),n=aN;
 if(uT>0){vec3 a=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,a);vec3 A=dobra(aP+a*.01)-p,B=dobra(aP+b*.01)-p;n=normalize(cross(A,B));if(dot(n,aN)<0.)n=-n;}
 vec4 w=uM*vec4(p,1.);P=w.xyz;N=normalize(transpose(inverse(mat3(uM)))*n);Q=aP;U=aU;
 vec4 s=uL*vec4(w.xyz+N*.018,1.);S=s.xyz*.5+.5;gl_Position=uV*w;}`;
  const FRAG = `${COMUM}precision highp sampler2DShadow;
in vec3 P,N,Q;in vec2 U;in vec3 S;out vec4 O;
uniform vec3 uC,uD,uCam,uAmb;uniform vec4 uK,uX,uZ;uniform int uPad,uLuz;uniform float uHora,uSom;uniform vec3 uSol;uniform sampler2DShadow uSh;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(-w,w,d);}
/* janela de luz: retângulo macio na direção d, com bordas que abrem conforme a aspereza */
float janela(vec3 r,vec3 d,vec2 t,float b){float z=dot(r,d);if(z<=0.)return 0.;vec3 x=normalize(cross(vec3(0,1,0),d)),y=cross(d,x);vec2 q=abs(vec2(dot(r,x),dot(r,y))/z);vec2 k=smoothstep(t+b,t-b,q);return k.x*k.y*smoothstep(0.,.25,z);}
vec3 estudio(vec3 r,float a){float b=.03+a*1.25;
 vec3 c=mix(uAmb*.34,vec3(.62,.72,.9)*.5,smoothstep(-.7,.9,r.y));
 float q=1./(1.+a*a*5.);
 c+=vec3(1.,.97,.93)*janela(r,normalize(vec3(-.55,.72,.62)),vec2(.42,.3),b)*3.6*q;
 c+=vec3(.85,.93,1.)*janela(r,normalize(vec3(.95,.25,.35)),vec2(.13,.62),b)*1.9*q;
 c+=vec3(.75,.9,1.)*janela(r,normalize(vec3(-.6,.35,-.8)),vec2(.5,.7),b)*1.6*q;
 return c;}
float sombra(vec3 n){if(S.x<.0||S.x>1.||S.y<.0||S.y>1.)return 1.;float s=0.,b=.0016;for(int i=0;i<14;i++){float f=float(i)+.5,r=sqrt(f/14.)*.0125*uSom,t=f*2.39996;s+=texture(uSh,vec3(S.xy+r*vec2(cos(t),sin(t)),S.z-b-r*.16));}return s/14.;}
void main(){vec3 n=normalize(N),v=normalize(uCam-P);if(!gl_FrontFacing)n=-n;
 vec3 c=uC;float ru_=uK.x,me=uK.y,ve=uK.z,ss=uK.w,al=uX.x,fu=uX.y,em=uX.z,oc=1.;vec3 nq=normalize(Q);
 if(uLuz==2){float d=length(U*2.-1.);O=vec4(0.,.02,.09,1.)*uX.x*pow(max(0.,1.-d),1.6);return;}
 if(uPad==1){float k=fract(Q.y*uZ.x+uZ.y);c=mix(uC,uD,aa(uZ.z*.5-abs(k-.5)));}
 else if(uPad==2){float t=ru(Q*vec3(2.,3.,2.)+7.)*.22,y=nq.y+t;float k=.5+.5*sin(y*13.);c=mix(uC,uD,smoothstep(.35,.75,k)*.75);c=mix(c,uC*1.25,smoothstep(.62,.7,sin(y*7.+1.))*.35);float m=length((nq-normalize(vec3(.62,-.2,.76)))*vec3(1.,1.7,1.));c=mix(c,uD*.8,1.-aa(m-.16));}
 else if(uPad==3){float d=9.;vec3 s[9]=vec3[9](vec3(.05,.72,.7),vec3(-.62,.42,.66),vec3(.66,.36,.66),vec3(-.2,.98,.05),vec3(.9,.42,-.1),vec3(-.93,.36,-.05),vec3(.42,.78,-.5),vec3(-.5,.7,-.52),vec3(0.,.36,-.95));float t[9]=float[9](.27,.2,.17,.2,.2,.21,.22,.24,.26);for(int i=0;i<9;i++)d=min(d,distance(nq,normalize(s[i]))-t[i]);c=mix(uD,uC,aa(d));}
 else if(uPad==4){float x=abs(nq.x),y=nq.y;float d=min(length(vec2(x-.4,y+.32)/vec2(.42,.42))-1.,length(vec2(x,y+.55)/vec2(.62,.5))-1.);if(nq.z<-.1)d=1.;c=mix(uD,uC,aa(d*.3));}
 else if(uPad==5){float f=1.-max(0.,dot(n,v)),g=smoothstep(uZ.x,uZ.y,Q.y);c=mix(uD,uC,g);c=mix(c,vec3(.75,.93,1.),pow(f,2.4)*.75);float l=max(0.,dot(normalize(vec3(.45,-.75,.45)),nq));c+=vec3(.25,.6,.75)*pow(l,4.)*.8;}
 else if(uPad==6)c=mix(uD,uC,smoothstep(uZ.x,uZ.y,Q.y));
 else if(uPad==7){float a=U.x*uZ.x*6.2832,k=.5+.5*cos(a);oc=mix(.5,1.,sqrt(k));vec3 t=normalize(cross(vec3(0,1,0),n)+1e-4);n=normalize(n+t*sin(a)*.42);if(uZ.y>0.){float w=.5+.5*sin(U.y*uZ.y*6.2832+cos(a)*1.4);oc*=mix(.72,1.,w);}if(uZ.w>0.)c=mix(uC,uD,aa(.5-fract(U.y*uZ.w)));}
 else if(uPad==8)c=mix(uC,uD,aa(uZ.z-fract(U.x*uZ.x+U.y*uZ.y)));
 else if(uPad==9){float l=.82+.18*sin(Q.y*uZ.x);c*=l;}
 else if(uPad==10){float a=U.x*uZ.x*6.2832,k=.5+.5*cos(a);oc=mix(.55,1.,pow(k,.55));c=mix(uD,uC,k);vec3 t=normalize(cross(vec3(0,1,0),n)+1e-4);n=normalize(n+t*sin(a)*.4);vec2 g=vec2(fract(U.x*uZ.x+.5)-.5,fract(U.y*uZ.y)-.5);g.x*=uZ.z;float d=length(g)-.1;c=mix(vec3(1.,.95,.75),c,aa(d*.5));}
 else if(uPad==11){vec2 g=abs(fract(Q.xy*uZ.x)-.5);c=mix(uC,uD,aa(min(g.x,g.y)-.42)*0.+aa(.06-min(g.x,g.y)));}
 else if(uPad==12){float k=abs(U.x-uZ.x);k=min(k,1.-k);c=mix(uD,uC,aa(k-.14));vec2 g=vec2(k*uZ.z,fract(U.y*uZ.y)-.5);float d=length(g)-.3;c=mix(mix(uC,uD,.25),c,aa(abs(d)-.07));}
 float nv=max(dot(n,v),.001);
 if(uLuz==1){float k=pow(nv,uZ.z)*al;vec3 g=mix(uD,uC,smoothstep(uZ.x,uZ.y,Q.y));if(uPad==1)k*=1.-smoothstep(uZ.x,uZ.y,Q.y);O=vec4(g*k*em,k*uX.w);return;}
 vec3 L=normalize(uSol);float nl=dot(n,L),w=ss*.55;
 float som=mix(1.,sombra(n),smoothstep(-.1,.2,nl)*step(.01,uSom));
 float di=max(0.,(nl+w)/(1.+w));vec3 tom=mix(vec3(1.),pow(c+.02,vec3(.35))*1.15,ss*(1.-smoothstep(0.,.6,nl)));
 float ce=.5+.5*n.y,baixo=smoothstep(-1.75,-.2,P.y)*.3+.7;
 vec3 am=mix(uAmb*.62+.1,vec3(.66,.74,.92),ce*ce)*baixo*mix(.72,1.,som);
 vec3 dif=c*(am*.78*oc+vec3(1.,.965,.92)*di*mix(.0,1.,som)*tom*1.32*oc+vec3(.4,.6,.9)*max(0.,dot(n,normalize(vec3(.9,.1,.2))))*.24);
 vec3 r=reflect(-v,n);float hz=clamp(1.+r.y*.7+.5,.35,1.);
 vec3 f0=mix(vec3(.04),c,me),fr=f0+(max(vec3(1.-ru_),f0)-f0)*pow(1.-nv,5.);
 float so=mix(.45,1.,som)*oc*hz;
 vec3 es=estudio(r,ru_)*fr*so;
 float fc=.04+.96*pow(1.-nv,5.);es=es*(1.-fc*ve)+estudio(r,.05)*fc*ve*so;
 vec3 h=normalize(L+v);float a2=ru_*ru_;a2=max(a2*a2,.0009);float nh=max(0.,dot(n,h)),dn=nh*nh*(a2-1.)+1.;es+=fr*a2/(3.14*dn*dn)*max(0.,nl)*som*.32;
 vec3 pe=(c*.5+.35)*pow(1.-nv,2.2)*fu*(.35+.65*ce)*mix(.6,1.,som);
 vec3 o=dif*(1.-me)*(1.-.0*ve)+es+pe+c*em;
 o=o/(1.+max(vec3(0.),o-.75)*.55);
 o=pow(clamp(o,0.,1.),vec3(1./2.2));
 float A=al;if(al<1.){float f=max(max(es.r,es.g),es.b);A=clamp(al+f*.9+pow(1.-nv,3.)*.35*(1.-al),0.,1.);}
 O=vec4(o*A,A);}`;
  const FSOM = `${COMUM}
void main(){}`;

  let gl = null,
    tela = null,
    P = null,
    PS = null,
    fbo = null,
    MAPA = 1024,
    morto = false;
  const compila = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x));
      gl.attachShader(p, x);
    }
    ['aP', 'aN', 'aU'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--; ) {
      const n = gl.getActiveUniform(p, i).name;
      u[n] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  };
  let era = 0;
  const liga = () => {
    era++;
    P = compila(VERT, FRAG);
    PS = compila(VERT, FSOM);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAPA, MAPA);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['COMPARE_MODE', 'COMPARE_REF_TO_TEXTURE'], ['COMPARE_FUNC', 'LEQUAL']])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    fbo.t = t;
  };
  let lento = false;
  const pronto = () => {
    if (gl || morto) return !morto && !gl.isContextLost();
    try {
      tela = document.createElement('canvas');
      tela.width = tela.height = 512;
      gl = tela.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
      if (!gl) throw 0;
      tela.addEventListener('webglcontextlost', e => e.preventDefault());
      tela.addEventListener('webglcontextrestored', liga);
      liga();
      /* sem placa de vídeo, quem desenha é o processador: a figura anima com menos quadros */
      const q = gl.getExtension('WEBGL_debug_renderer_info');
      lento = /swiftshader|llvmpipe|software|basic render/i.test(q ? gl.getParameter(q.UNMASKED_RENDERER_WEBGL) : '');
      return true;
    } catch (e) {
      if (e) console.warn('3D indisponível', e);
      morto = true;
      gl = null;
      return false;
    }
  };
  const sobe = g => {
    if (g.era === era) return g.v;
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    [[g.p, 3], [g.n, 3], [g.u, 2]].forEach(([d, k], i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, k, gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    g.era = era;
    return (g.v = v);
  };

  /* ---------- Cena ---------- */
  /* nó: {g geometria, m material, t posição, r giro, s escala, o onda [tipo, amplitude, frequência, fase, extra], f filhos} */
  const no = (o = {}, ...f) => ({ t: [0, 0, 0], r: [0, 0, 0], s: 1, ve: true, ...o, f: [...(o.f || []), ...f.flat(9).filter(Boolean)] });
  /* material: c cor, d segunda cor, r aspereza, m metal, v verniz, s luz que atravessa, f felpa, e brilho próprio, a opacidade, p padrão, z números do padrão */
  const mat = (c, o = {}) => ({
    c: lin(c),
    d: lin(o.d || c),
    k: [o.r ?? 0.42, o.m || 0, o.v ?? 0.45, o.s ?? 0.45],
    x: [o.a ?? 1, o.f || 0, o.e || 0, o.op ?? 0],
    p: o.p || 0,
    z: o.z || [0, 0, 1, 0],
    luz: o.luz || 0,
    dois: o.dois,
    semsom: o.semsom
  });
  const junta = (n, M, l) => {
    if (!n.ve) return l;
    const s = typeof n.s === 'number' ? [n.s, n.s, n.s] : n.s,
      W = mul(M, trs(n.t, n.r, s));
    n.W = W;
    if (n.g) l.push(n);
    n.f.forEach(k => junta(k, W, l));
    return l;
  };
  /* cantos de tudo o que ocupa lugar no quadro (brilhos e efeitos ficam de fora) */
  const cantos = (raiz, M = ident()) => {
    const o = [];
    junta(raiz, M, []).forEach(n => {
      if (n.solto || n.m.luz) return;
      const b = n.g.b,
        W = n.W;
      for (let k = 0; k < 8; k++) {
        const x = b[k & 1 ? 3 : 0],
          y = b[k & 2 ? 4 : 1],
          z = b[k & 4 ? 5 : 2];
        o.push([W[0] * x + W[4] * y + W[8] * z + W[12], W[1] * x + W[5] * y + W[9] * z + W[13], W[2] * x + W[6] * y + W[10] * z + W[14]]);
      }
    });
    return o;
  };
  const FOV = 0.46;
  const SOL = [-0.52, 0.95, 0.78];
  const pinta = (raiz, w, h, { alvo = [0, 0, 0], dist = 6, alto = 0.12, amb = '#4d7fd0', hora = 0, sol = SOL, som = 1, soma = false } = {}) => {
    if (!pronto()) return null;
    if (tela.width < w || tela.height < h) {
      tela.width = Math.max(tela.width, w);
      tela.height = Math.max(tela.height, h);
    }
    const olho = [alvo[0], alvo[1] + Math.sin(alto) * dist, alvo[2] + Math.cos(alto) * dist],
      V = mul(persp(FOV, w / h, 0.5, 30), olha(olho, alvo)),
      l = junta(raiz, ident(), []),
      LS = mul(orto(2.7, 0.1, 14), olha(sol.map((v, i) => v * 5 + [0, alvo[1], 0][i]), [0, alvo[1], 0]));
    const uni = (q, n) => {
      gl.uniformMatrix4fv(q.u.uM, false, n.W);
      const o = n.o;
      gl.uniform1i(q.u.uT, o ? o[0] : 0);
      if (o) gl.uniform4f(q.u.uO, o[1], o[2], o[3], o[4] || 0);
      const g = n.g;
      gl.bindVertexArray(sobe(g));
      return g;
    };
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, MAPA, MAPA);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(PS.p);
    gl.uniformMatrix4fv(PS.u.uV, false, LS);
    gl.disable(gl.CULL_FACE);
    l.forEach(n => {
      if (n.m.luz || n.m.semsom || n.m.x[0] < 0.9) return;
      const g = uni(PS, n);
      gl.drawElements(gl.TRIANGLES, g.i.length, gl.UNSIGNED_SHORT, 0);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, tela.height - h, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, tela.height - h, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(P.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fbo.t);
    const u = P.u;
    gl.uniform1i(u.uSh, 0);
    gl.uniformMatrix4fv(u.uV, false, V);
    gl.uniformMatrix4fv(u.uL, false, LS);
    gl.uniform3fv(u.uCam, olho);
    gl.uniform3fv(u.uAmb, lin(amb));
    gl.uniform3fv(u.uSol, sol);
    gl.uniform1f(u.uSom, som);
    const desenha = n => {
      const g = uni(P, n),
        m = n.m;
      gl.uniform3fv(u.uC, m.c);
      gl.uniform3fv(u.uD, m.d);
      gl.uniform4fv(u.uK, m.k);
      gl.uniform4f(u.uX, m.x[0] * (n.al ?? 1), m.x[1], m.x[2] * (n.br ?? 1), m.x[3]);
      gl.uniform4fv(u.uZ, m.z);
      gl.uniform1i(u.uPad, m.p);
      gl.uniform1i(u.uLuz, m.luz);
      if (m.dois) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      gl.drawElements(gl.TRIANGLES, g.i.length, gl.UNSIGNED_SHORT, 0);
    };
    const claro = n => n.m.luz || n.m.x[0] < 1 || n.al != null;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    /* a sombra do chão vem antes de tudo; os transparentes, do fundo para a frente */
    gl.depthMask(false);
    l.filter(n => n.m.luz === 2).forEach(desenha);
    gl.depthMask(true);
    l.filter(n => !claro(n)).forEach(desenha);
    gl.depthMask(false);
    const pz = n => n.W[14] + (n.z || 0);
    l.filter(n => claro(n) && n.m.luz !== 2)
      .sort((a, b) => pz(a) - pz(b))
      .forEach(desenha);
    gl.depthMask(true);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindVertexArray(null);
    return tela;
  };
  return { pronto, pinta, cantos, no, mat, torno, esfera, bloco, tubo, volta, pano, massa, curva, F, FOV, SOL, lin, get lento() { return lento; }, get morto() { return morto; }, get era() { return era; } };
})();
