/* ============================================================
   TUBO CRT (WebGL): curvatura, fósforo, resplandor, aberración
   ============================================================ */
const POST = {
  init(cv) {
    this.cv = cv; const gl = this.gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) { this.c2 = cv.getContext('2d'); return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const P = this.p = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 out_;uniform float crt,ab,pulse,ql;const vec2 R=vec2(640.,360.);
vec3 s(vec2 p){vec2 q=p*R;vec2 i=floor(q);vec2 f=q-i;vec2 k=clamp(out_/R,1.,8.);f=clamp(f*k,0.,.5)+clamp((f-1.)*k+.5,0.,.5);return texture2D(t,(i+f)/R).rgb;}
void main(){vec2 p=vec2(v.x,1.-v.y);vec2 c=p-.5;float r2=dot(c,c);if(crt>.5){p=.5+c*(1.+r2*.026)*.995;c=p-.5;}
if(p.x<0.||p.y<0.||p.x>1.||p.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
vec2 d=c*r2*ab*.012;vec3 col=vec3(s(p+d).r,s(p).g,s(p-d).b);
vec3 b=vec3(0.);for(int i=0;i<12;i++){if(ql>.5&&i>5)break;float a=float(i)*(ql>.5?1.0472:.5236);float rr=(mod(float(i),2.)<.5)?2.2:4.6;b+=texture2D(t,p+vec2(cos(a),sin(a))*rr/R).rgb;}b/=ql>.5?6.:12.;b=max(b-.42,0.);col+=b*(.42+pulse*.35);
if(crt>.5){float px=out_.y/R.y;float y=p.y*R.y;float l=.5+.5*cos((fract(y)-.5)*6.2832);float lum=dot(col,vec3(.3,.6,.1));float str=clamp((px-1.4)*.35,0.,.34);col*=1.-str*(1.-l)*(1.1-lum*.6);
float m=mod(gl_FragCoord.x,3.);vec3 mk=m<1.?vec3(1.06,.95,.97):m<2.?vec3(.96,1.06,.95):vec3(.97,.95,1.07);if(px>1.9)col*=mk;col*=1.12;col*=1.-r2*.5;}
col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.08);gl_FragColor=vec4(col,1.);}`)); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w); this.u = n => gl.getUniformLocation(P, n); this.U = { o: this.u('out_'), c: this.u('crt'), a: this.u('ab'), p: this.u('pulse'), q: this.u('ql') };
  },
  draw(src, ab, pulse) { const gl = this.gl, c = this.cv; if (!gl) { this.c2.imageSmoothingEnabled = false; this.c2.drawImage(src, 0, 0, c.width, c.height); return; } gl.viewport(0, 0, c.width, c.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.uniform2f(this.U.o, c.width, c.height); gl.uniform1f(this.U.c, OPT.crt); gl.uniform1f(this.U.a, ab); gl.uniform1f(this.U.p, pulse); gl.uniform1f(this.U.q, QL.v); gl.drawArrays(gl.TRIANGLES, 0, 3); }
};
