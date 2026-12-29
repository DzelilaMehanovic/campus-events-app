# CampusEvents – production image: Apache + PHP 8.3 serving frontend/ and backend/
#
#   docker build -t campusevents .
#   docker run -p 8080:80 -e DB_HOST=... -e DB_PASSWORD=... -e JWT_SECRET=... campusevents
#
# All secrets come from ENVIRONMENT VARIABLES (read by Config::get_env) – never baked into the image.

FROM php:8.3-apache

# PHP extensions + Apache mod_rewrite (needed by backend/.htaccess)
RUN apt-get update && apt-get install -y --no-install-recommends unzip libzip-dev \
    && docker-php-ext-install pdo_mysql zip \
    && a2enmod rewrite headers \
    && sed -i 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY frontend/ frontend/
COPY backend/ backend/
COPY docker/index.html index.html

# Same time zone for PHP as for MySQL (event dates and "upcoming"!)
RUN echo "date.timezone=Europe/Sarajevo" > /usr/local/etc/php/conf.d/timezone.ini

# Production dependencies only (no PHPUnit), optimized autoloader.
# config.php is NOT in Git; in the container it is the template, which reads environment variables.
RUN cd backend && composer install --no-dev --no-interaction --optimize-autoloader \
    && cp config/config.example.php config/config.php \
    && rm -rf tests phpunit.xml \
    && mkdir -p logs && chown -R www-data:www-data logs

EXPOSE 80
