# Builds dist/index.html: src/page.html + the icons it names (Lucide, ISC licence) + silhouettes drawn from the gun models (icons.mjs).
import re,json
p=open('src/page.html').read(); names=sorted(set(re.findall(r'\{\{([a-z0-9-]+)\}\}',p))|{'play','repeat','check','volume-2','volume-x'})
def sym(n):
    s=open(f'node_modules/lucide-static/icons/{n}.svg').read(); body=re.search(r'<svg[^>]*>(.*)</svg>',s,re.S)[1]
    return f'<symbol id="i-{n}" viewBox="0 0 24 24">'+re.sub(r'\s+',' ',body).replace(' />','/>').strip()+'</symbol>'
sprite='<svg hidden aria-hidden="true">'+''.join(map(sym,names))+'</svg>'
p=re.sub(r'\{\{([a-z0-9-]+)\}\}',lambda m:f'<svg aria-hidden="true"><use href="#i-{m[1]}"/></svg>',p)
sil=''.join(f'.{k}{{--m:url({v})}}' for k,v in json.load(open('icons.json')).items())
open('dist/index.html','w').write(p.replace('{{SPRITE}}',sprite).replace('{{SIL}}',sil))
