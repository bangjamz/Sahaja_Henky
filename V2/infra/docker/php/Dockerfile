# Citra PHP-FPM untuk Laravel dan Python Statistics Engine.
FROM composer:2.8 AS composer

FROM php:8.4-fpm-alpine

RUN apk add --no-cache icu-libs libzip libpq python3 py3-numpy py3-scipy py3-openpyxl py3-statsmodels \
    && apk add --no-cache --virtual .build icu-dev libzip-dev postgresql-dev $PHPIZE_DEPS \
    && docker-php-ext-install -j"$(nproc)" intl opcache pcntl pdo_pgsql pgsql zip \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apk del .build

COPY --from=composer /usr/bin/composer /usr/bin/composer
COPY infra/docker/php/php.ini /usr/local/etc/php/conf.d/sahaja.ini

WORKDIR /var/www/backend
COPY backend/ ./
COPY services/stats-engine /var/www/services/stats-engine
RUN composer install --no-dev --optimize-autoloader --no-interaction --no-progress \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && mkdir -p public/unggahan \
    && chown -R www-data:www-data storage bootstrap/cache public/unggahan

USER www-data
