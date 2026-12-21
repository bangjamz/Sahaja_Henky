#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")"
case "$1" in
 demo) t=demo; domain=demo.appsahaja.my.id;;
 production) t=production; domain=appsahaja.my.id;;
 *) exit 2;;
esac
old=sahaja-$t-new
new=sahaja-$t
compose(){ docker compose -p "sahaja-compact-$t" -f "$t.json" "$@"; }
rollback(){
 trap - ERR
 set +e
 compose stop
 docker start "$old-db-1" "$old-redis-1"
 sleep 4
 docker start "$old-php-1" "$old-queue-1" "$old-scheduler-1" "$new-backup"
 docker start "$old-web-1"
 sleep 3
 curl -fsS "https://$domain/up" >/dev/null && echo "Versi sebelumnya aktif"
 exit 1
}
if [ "${2:-}" = rollback ]; then rollback; fi
compose config -q
docker image inspect "$new:compact1" --format '{{.Id}}'
test "$(docker inspect -f '{{.State.Running}}' "$old-db-1")" = true
test "$(docker inspect -f '{{.State.Running}}' "$old-php-1")" = true
stamp=$(date -u +%Y%m%dT%H%M%S)
docker exec "$new-backup" sh -ec 'set -o pipefail; umask 077; pg_dump -h db -U sahaja_backup -Fc --no-owner --no-acl sahaja | age -R /run/recipient > /archives/before-compact-'$stamp'.age'
trap rollback ERR
docker stop -t 3 "$new-backup"
docker stop -t 35 "$old-web-1" "$old-queue-1" "$old-scheduler-1"
docker stop -t 35 "$old-php-1"
docker stop -t 60 "$old-db-1" "$old-redis-1"
compose up -d --force-recreate
for n in {1..25}; do
 if curl -fs "https://$domain/up" >/dev/null; then break; fi
 sleep 1
done
curl -fsS "https://$domain/up" >/dev/null
curl -fsS "https://$domain/pendamping/masuk" >/dev/null
docker exec -u 82:82 "$new" php -r 'require "vendor/autoload.php";$a=require "bootstrap/app.php";$a->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); foreach (["pgsql","pgsql_rahasia"] as $c) {DB::connection($c)->select("select 1");} echo "db ok\n";'
docker logs "$new" 2>&1 |grep -q 'Backup selesai'
echo "$t OK"
