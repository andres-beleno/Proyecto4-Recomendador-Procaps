import re, os, sys, shutil, subprocess
SRC, OUT = sys.argv[1], sys.argv[2]
NSL = int(sys.argv[3]); VID = int(sys.argv[4]) if len(sys.argv) > 4 else 0
shutil.rmtree('un', ignore_errors=True); os.makedirs('un')
subprocess.run(['unzip', '-q', '../' + SRC], cwd='un', check=True)
NS = ('xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" '
      'xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" '
      'xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main"')
MORPH = ('<mc:AlternateContent><mc:Choice Requires="p159"><p:transition spd="slow" p14:dur="{d}"><p159:morph option="byObject"/></p:transition></mc:Choice>'
         '<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
FADE_BLK = '<mc:AlternateContent><mc:Choice Requires="p14"><p:transition spd="slow" p14:dur="1600"><p:fade thruBlk="1"/></p:transition></mc:Choice><mc:Fallback><p:transition spd="slow"><p:fade thruBlk="1"/></p:transition></mc:Fallback></mc:AlternateContent>'
def timing(spid, ms):
    return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
            '<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            f'<p:par><p:cTn id="5" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="afterEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            f'<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="6" dur="{ms}" fill="hold"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:cmd>'
            '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn>'
            '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            f'<p:video><p:cMediaNode vol="80000"><p:cTn id="7" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst>'
            '<p:endCondLst><p:cond evt="onStopAudio" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:endCondLst></p:cTn>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cMediaNode></p:video>'
            '</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')
for n in range(1, NSL + 1):
    p = f'un/ppt/slides/slide{n}.xml'; s = open(p, encoding='utf-8').read()
    # ids únicos (pptxgenjs repite ids cuando hay video)
    k = [1]
    def renum(m):
        k[0] += 1; return f'<p:cNvPr id="{k[0]}"'
    s = re.sub(r'<p:cNvPr id="\d+"', renum, s)
    s = s.replace('<p:sld ', '<p:sld ' + NS + ' ', 1)
    tr = FADE_BLK if n == 1 else MORPH.format(d=2000 if n != VID else 1600)
    tail = tr
    if n == VID:
        spid = re.search(r'<p:cNvPr id="(\d+)" name="logoReveal"', s).group(1)
        tail += timing(spid, 9000)
    s = s.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + tail, 1)
    open(p, 'w', encoding='utf-8').write(s)
if os.path.exists(OUT): os.remove(OUT)
subprocess.run(f'cd un && zip -qXrD ../{OUT} .', shell=True, check=True)
print('ok', OUT)
