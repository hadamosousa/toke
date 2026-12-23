#!/usr/bin/env python3
"""Gera dist/: arquivo único, pasta PWA e zip.
Uso: python3 tools/build.py
Opções (variáveis de ambiente):
  RETRATOS=1  redesenha as imagens paradas do Toke e dos personagens (depois de mudar tres.js ou bonecos.js)
  ICONS=1     redesenha os ícones (depois de mudar o Toke em bonecos.js)
  TELAS=1     refaz as imagens da caixa de instalação (depois de mudar o visual)
  MIN=0       não compacta. Sem esbuild instalado, nada é compactado e tudo funciona igual
  ENDERECO=https://...   endereço público do curso; vale também o arquivo src/endereco.txt"""
import base64,hashlib,json,os,re,shutil,subprocess,zipfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=R+'/src/';D=R+'/dist/';P=D+'toke-pwa/'
rd=lambda f,m='r':open(f,m,**({} if 'b' in m else {'encoding':'utf-8'})).read()
def wr(f,t):
    with open(f,'w',encoding='utf-8',newline='\n') as x:x.write(t)
b64=lambda f:base64.b64encode(rd(f,'rb')).decode()
JS=['core','memoria','retratos','tres','bonecos','acessorios','bau','art','cenas','glossario','widgets','m1','m2','m3','m4','m5','m6','sources','cursos','resources','estudio','economia','plataforma','ongs','social','mundo','trilha','loja','app']
CSS=[f for f in ('style','movimento','plataforma','trilha','social','acabamento') if os.path.exists(S+f+'.css')]
T='Toke: aprenda IA do zero';CURTO='Toke';COR='#00205B'
DESC='Curso interativo e gratuito de inteligência artificial em português: 29 lições práticas, prompts, skills e plugins prontos. Funciona sem internet.'
BUSCA='Curso interativo de inteligência artificial em português, com 29 lições curtas em seis unidades e uma avaliação por unidade. A pessoa arrasta, ordena e compara peças para entender como a IA funciona, copia prompts prontos na Central de Recursos e acompanha o próprio progresso. Fundo azul-marinho, peças claras e um mascote verde chamado Toke. Também conhecido como trilha, aula ou aplicativo para aprender IA.'
BG='<div id="bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><svg viewBox="0 0 760 760" fill="none"><g stroke="#6DB3FF" stroke-opacity=".28"><circle cx="380" cy="380" r="190"/><circle cx="380" cy="380" r="250"/><circle cx="380" cy="380" r="310"/><circle cx="380" cy="380" r="370"/></g><path d="M150 460a250 250 0 00150 157" stroke="#01CFB5" stroke-width="9" stroke-linecap="round"/><path d="M92 260a310 310 0 00-18 190" stroke="#407EC9" stroke-width="9" stroke-linecap="round"/></svg></div>'

if os.environ.get('RETRATOS') or not os.path.exists(S+'retratos.js'):subprocess.run(['node',R+'/tools/retratos.js'],check=True)
if os.environ.get('ICONS') or not os.path.exists(S+'icons/atalho-perfil.png'):subprocess.run(['node',R+'/tools/icons.js'],check=True)
icone=rd(S+'icons/favicon.svg')

# Compactação opcional: só com esbuild no projeto (npm i --no-save --no-package-lock esbuild)
def esbuild():
    if os.environ.get('MIN')=='0':return None
    try:q=subprocess.run(['node','-p',"require.resolve('esbuild',{paths:[process.argv[1]]})",R],capture_output=True,text=True)
    except OSError:return None
    return q.stdout.strip() if q.returncode==0 else None
E=esbuild()
def compacta(t,tipo):
    if not E:return t
    q=subprocess.run(['node','-e',"process.stdout.write(require(process.argv[1]).transformSync(require('fs').readFileSync(0,'utf8'),{minify:true,charset:'utf8',legalComments:'none',loader:process.argv[2]}).code)",E,tipo],input=t,capture_output=True,text=True,encoding='utf-8')
    if q.returncode:raise SystemExit('esbuild recusou o código:\n'+q.stderr[:2000])
    return q.stdout

css=re.sub(r'\n+','\n',re.sub(r'/\*.*?\*/','','\n'.join(rd(S+f+'.css') for f in CSS),flags=re.S))
font="@font-face{font-family:Montserrat;font-style:normal;font-weight:600 800;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%b64(S+'montserrat.woff2')
css=font+'\n'+compacta(css,'css').strip()
# As fotos das ONGs entram no arquivo: nada é buscado na internet
fotos={f:'data:image/jpeg;base64,'+b64(S+'ongs/'+f) for f in sorted(os.listdir(S+'ongs')) if f.endswith('.jpg')}
js='const FOTO_ONG='+json.dumps(fotos)+';\n'+compacta('\n'.join(rd(S+f+'.js') for f in JS),'js')
# Tudo divide um escopo só: um nome repetido em dois arquivos impede o curso de abrir
q=subprocess.run(['node','--check','-'],input=js,capture_output=True,text=True,encoding='utf-8')
if q.returncode:raise SystemExit('O JavaScript não abre:\n'+'\n'.join(l[:300] for l in q.stderr.splitlines()[:6]))

END=os.environ.get('ENDERECO') or (rd(S+'endereco.txt').strip() if os.path.exists(S+'endereco.txt') else '')
if END and not re.fullmatch(r'https://[^\s"<>]+',END):raise SystemExit('ENDERECO precisa começar com https://')

def manifesto(tudo):
    m={'id':'por-dentro-da-ia','name':T,'short_name':CURTO,'description':DESC,'lang':'pt-BR','dir':'ltr','start_url':'./','scope':'./',
       'display':'standalone','orientation':'portrait','background_color':COR,'theme_color':COR,
       'categories':['education','productivity'],'prefer_related_applications':False,'launch_handler':{'client_mode':['focus-existing','auto']},
       'icons':[{'src':'icons/icon-192x192.png','sizes':'192x192','type':'image/png','purpose':'any'},{'src':'icons/icon-512x512.png','sizes':'512x512','type':'image/png','purpose':'any'},{'src':'icons/icon-maskable-512x512.png','sizes':'512x512','type':'image/png','purpose':'maskable'},{'src':'icons/favicon.svg','sizes':'any','type':'image/svg+xml','purpose':'any'}],
       'shortcuts':[{'name':'Continuar a trilha','short_name':'Continuar','url':'./#continuar'},{'name':'Central de Recursos','short_name':'Recursos','url':'./#recursos'},{'name':'Meu progresso','short_name':'Progresso','url':'./#perfil'}]}
    if tudo:
        for a,n in zip(m['shortcuts'],('continuar','recursos','perfil')):a['icons']=[{'src':f'icons/atalho-{n}.png','sizes':'96x96','type':'image/png'}]
        m['screenshots']=[{'src':'telas/'+f,'sizes':z,'type':'image/jpeg','form_factor':k,'label':l} for f,z,k,l in TELAS if os.path.exists(S+'telas/'+f)]
    return json.dumps(m,ensure_ascii=False,indent=2)
TELAS=[('estreita-1.jpg','780x1688','narrow','A trilha com as 29 lições'),('estreita-2.jpg','780x1688','narrow','Um cartão de lição, que se resolve mexendo'),('estreita-3.jpg','780x1688','narrow','Prompts, skills e plugins para copiar'),
       ('larga-1.jpg','1280x800','wide','A trilha no computador'),('larga-2.jpg','1280x800','wide','Uma lição no computador')]
CAB='# Regras da Netlify. Outras hospedagens ignoram este arquivo\n/sw.js\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Content-Type: application/manifest+json\n'
leia=rd(R+'/tools/LEIA-ME.txt')
sw=rd(R+'/tools/sw.js')

# A página é montada por partes. plataforma.js recebe as mesmas partes e refaz os dois arquivos, byte a byte
molde={
 'a':f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{T}</title>
''',
 'arquivo':f'''<meta name="claude:search" content="{BUSCA}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{base64.b64encode(icone.encode()).decode()}">
''',
 'pwa':'''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="icons/favicon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
''',
 'b':f'''<meta name="description" content="{DESC}">
<meta name="theme-color" content="{COR}">
<meta name="color-scheme" content="dark">
<meta name="format-detection" content="telephone=no">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="{CURTO}">
<style id="toke-css">''',
 'c':f'''</style>
</head>
<body>
{BG}
<div id="app"><div class="boot">{icone}</div></div>
<noscript><p style="position:relative;z-index:2;padding:24px;font:17px/1.5 system-ui">O curso é interativo e esta janela não executa páginas. No iPhone, isso acontece quando o arquivo é aberto pelo aplicativo Arquivos: use um computador ou o endereço do curso no Safari.</p></noscript>
<script id="toke-js">''',
 'd':'''</script>
</body>
</html>
''',
 'icone':icone,
 'pasta':{'manifest.webmanifest':manifesto(False),'sw.js':sw,'LEIA-ME.txt':leia,'_headers':CAB,'.nojekyll':'\n'}
}
seguro=lambda o:json.dumps(o,ensure_ascii=False).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
cab=lambda v:f"const VERSAO='{v}',ENDERECO={seguro(END)},MOLDE={seguro(molde)};\n".replace('__V__',v)
corpo=js.replace('</script','<\\/script')
V=hashlib.sha256((cab('__V__')+css+corpo).encode()).hexdigest()[:10]
js='\n'+cab(V)+corpo.strip()+'\n'
def pagina(tipo):return molde['a']+molde[tipo]+molde['b']+css+molde['c']+js+molde['d']

shutil.rmtree(P,ignore_errors=True);os.makedirs(P+'icons')
wr(D+'toke.html',pagina('arquivo'));wr(P+'index.html',pagina('pwa'))
if os.environ.get('TELAS') or not os.path.exists(S+'telas/larga-2.jpg'):subprocess.run(['node',R+'/tools/icons.js','telas'],check=True)
for f in sorted(os.listdir(S+'icons')):shutil.copy(S+'icons/'+f,P+('' if f in ('favicon.ico','apple-touch-icon.png') else 'icons/')+f)
shutil.copytree(S+'telas',P+'telas')
wr(P+'manifest.webmanifest',manifesto(True));wr(P+'sw.js',sw.replace('__V__',V));wr(P+'_headers',CAB);wr(P+'.nojekyll','\n')
for q in (P,D):shutil.copy(R+'/tools/LEIA-ME.txt',q+'LEIA-ME.txt')
z=D+'toke-pwa.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as Z:
    for a,_,fs in os.walk(P):
        for f in sorted(fs):Z.write(a+'/'+f,os.path.relpath(a+'/'+f,P))
print({f:os.path.getsize(D+f)//1024 for f in sorted(os.listdir(D)) if os.path.isfile(D+f)},V,'compactado' if E else 'sem compactar')
