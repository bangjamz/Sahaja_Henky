"""Siapkan Compose tanpa menyalin isi berkas rahasia."""
from pathlib import Path
import json,subprocess
root=Path.cwd().parent
for t,port in [('demo',8121),('production',8122)]:
    base=root/t
    conf_path=Path(t+'.conf')
    if conf_path.exists():
        conf=conf_path.read_text()
    else:
        conf=(base/'demo-nginx.conf').read_text() if t=='demo' else subprocess.check_output(
            ['docker','exec','sahaja-production-new-web-1','cat','/etc/nginx/conf.d/default.conf'],text=True)
        conf_path.write_text(conf.replace('php:9000','127.0.0.1:9000'))
    img=json.loads((base/'compose.json').read_text())['services']['web']['image']
    if not img.startswith('sahaja-'): raise ValueError(t)
    Path(t+'.image').write_text(img)
    volumes={k:{'name':f'sahaja-{t}-new_{k}','external':True} for k in ['db','uploads','redis']}
    mounts=['db:/var/lib/postgresql/data','uploads:/var/www/backend/public/unggahan','redis:/data',
        f'./{t}.conf:/etc/nginx/conf.d/default.conf:ro',f'{base}/archives:/archives',
        f'{base}/backup.env:/run/backup.env:ro','./backup.sh:/run/backup.sh:ro',
        f'{root}/backup-keys/recipient:/run/recipient:ro']
    if t=='demo':
        mounts.append(f'{base}/demo.htpasswd:/etc/nginx/sahaja.htpasswd:ro')
    app=dict(image=f'sahaja-{t}:compact1',container_name='sahaja-'+t,env_file=[str(base/'app.env')],
        environment=dict(DB_HOST='127.0.0.1',RAHASIA_DB_HOST='127.0.0.1',REDIS_HOST='127.0.0.1',
            QUEUE_CONNECTION='sync',OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1'),
        ports=[f'127.0.0.1:{port}:80'],volumes=mounts,init=True,restart='unless-stopped',
        mem_limit='1536m',cpus=1.5,stop_grace_period='100s',shm_size='128m',
        healthcheck=dict(test=['CMD','wget','-q','-O','/dev/null','http://127.0.0.1/up'],interval='30s',timeout='8s',retries=3,start_period='30s'),
        logging=dict(driver='json-file',options={'max-size':'10m','max-file':'3'}))
    Path(t+'.json').write_text(json.dumps(dict(services={t:app},volumes=volumes),indent=2))
Path('backup.sh').write_text((root/'backup.sh').read_text().replace('-h db ','-h 127.0.0.1 ').replace('-C /data .','-C /var/www/backend/public/unggahan .'))
