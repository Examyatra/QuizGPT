import re,sys
idx=open('index.html',encoding='utf-8').read()
a=re.search(r"const APP_VERSION = '([^']+)'",idx)
b=re.search(r"const VERSION = '([^']+)'",open('sw.js',encoding='utf-8').read())
c=re.search(r"Current version: \*\*([^*]+)\*\*",open('README.md',encoding='utf-8').read())
d=re.search(r"^### v([0-9.]+)",open('README.md',encoding='utf-8').read(),re.M)
vals={'index.html':a and a.group(1),'sw.js':b and b.group(1),'README current':c and c.group(1),'README top changelog':d and d.group(1)}
if len(set(vals.values()))==1 and None not in vals.values(): print('OK - all versions match.')
else: print('MISMATCH',vals); sys.exit(1)
