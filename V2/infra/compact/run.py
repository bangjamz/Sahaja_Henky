"""Pengelola proses khusus satu lingkungan SAHAJA."""
import os, signal, socket, subprocess, time

base = dict(PATH='/usr/local/bin:/usr/bin:/bin:/usr/sbin', LANG='C.UTF-8')
pg = dict(base, LD_LIBRARY_PATH='/pgdeps')
children = {}
stop = False

def shutdown(*_):
    global stop
    stop = True

def start(name, cmd, env, uid=0, gid=0, cwd='/'):
    children[name] = subprocess.Popen(cmd, env=env, user=uid, group=gid,
                                      extra_groups=[], cwd=cwd, start_new_session=True)

def waitport(port):
    for _ in range(300):
        if stop or any(proc.poll() is not None for proc in children.values()):
            raise RuntimeError('Layanan berhenti saat persiapan')
        try:
            with socket.create_connection(('127.0.0.1', port), timeout=1):
                return
        except OSError:
            time.sleep(.2)
    raise RuntimeError('Layanan belum siap')

signal.signal(signal.SIGTERM, shutdown)
signal.signal(signal.SIGINT, shutdown)
try:
    start('pg', ['/opt/pg/bin/postgres','-D','/var/lib/postgresql/data','-k','/run/postgresql',
                 '-c','listen_addresses=127.0.0.1','-c','hba_file=/opt/hba.conf','-c','jit=off',
                 '-c','log_statement=none','-c','log_min_error_statement=panic'],pg,70,70)
    start('redis',['redis-server','--bind','127.0.0.1','--dir','/data'],base,999,1000,'/data')
    waitport(5432)
    waitport(6379)
    for _ in range(120):
        if subprocess.run(['/opt/pg/bin/pg_isready','-q','-h','127.0.0.1','-U','sahaja_backup','-d','sahaja'],env=pg).returncode == 0:
            break
        time.sleep(.5)
    else:
        raise RuntimeError('PostgreSQL belum siap')
    start('php',['/usr/local/sbin/php-fpm','-F','-d','expose_php=0'],dict(os.environ),82,82,'/var/www/backend')
    waitport(9000)
    start('web',['nginx','-g','daemon off;'],base)
    waitport(80)
    start('backup',['/bin/sh','-c','set -a; . /run/backup.env; exec /bin/sh /run/backup.sh'],
          dict(pg,PATH='/opt/pg/bin:'+base['PATH']))
    while not stop:
        for name,proc in children.items():
            if proc.poll() is not None:
                raise RuntimeError(name+' berhenti')
        time.sleep(1)
finally:
    for name,sig in [('web',signal.SIGQUIT),('php',signal.SIGQUIT),('backup',signal.SIGTERM),
                     ('redis',signal.SIGTERM),('pg',signal.SIGINT)]:
        proc=children.get(name)
        if proc and proc.poll() is None:
            if name=='backup':
                os.killpg(proc.pid,sig)
            else:
                proc.send_signal(sig)
            try:
                proc.wait(timeout=30 if name=='pg' else 12)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
