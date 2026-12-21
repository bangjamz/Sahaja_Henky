ARG WEB
FROM ${WEB} AS web
FROM postgres:17-alpine AS pg
RUN mkdir /pgdeps && for f in /usr/local/bin/postgres /usr/local/bin/pg_dump /usr/local/bin/pg_isready /usr/local/bin/psql /usr/local/lib/postgresql/*.so; do ldd "$f" 2>/dev/null; done | awk '$3 ~ /^\/usr\/.*lib\// {print $3}' | sort -u | xargs -I% cp -L % /pgdeps/
FROM redis:7-alpine AS redis
FROM sahaja-backup:pg17 AS backup
FROM sahaja-php:beranda-2112
USER root
COPY --from=pg /usr/local/ /opt/pg/
COPY --from=pg /pgdeps/ /pgdeps/
COPY --from=redis /usr/local/bin/redis-server /usr/local/bin/
COPY --from=backup /usr/bin/age /usr/bin/
COPY --from=web /usr/sbin/nginx /usr/sbin/
COPY --from=web /usr/lib/libpcre2-8.so.0* /usr/lib/
COPY --from=web /etc/nginx /etc/nginx
COPY --from=web /var/www/siswa/ /var/www/siswa/
COPY --from=web /var/www/pendamping/ /var/www/pendamping/
COPY nginx.conf /etc/nginx/nginx.conf
COPY run.py /opt/run.py
COPY hba.conf /opt/hba.conf
RUN addgroup -g 70 postgres && adduser -DH -u 70 -G postgres postgres && mkdir -p /var/cache/nginx /var/log/nginx /run/postgresql && chown 70:70 /run/postgresql && chown 82:82 /var/cache/nginx && LD_LIBRARY_PATH=/pgdeps /opt/pg/bin/postgres -V && LD_LIBRARY_PATH=/pgdeps /opt/pg/bin/pg_dump -V && nginx -v && redis-server --version && age --version
STOPSIGNAL SIGTERM
ENTRYPOINT ["/usr/bin/python3","/opt/run.py"]
RUN printf '[www]\nlisten = 127.0.0.1:9000\n' >/usr/local/etc/php-fpm.d/zzz-local.conf
COPY --from=pg /usr/share/zoneinfo/ /usr/share/zoneinfo/
COPY --from=pg /usr/share/icu/ /usr/share/icu/
RUN printf '[global]\nerror_log = /tmp/sa-php.log\n[www]\naccess.log = /dev/null\n' >/usr/local/etc/php-fpm.d/zzzz-logs.conf
