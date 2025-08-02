FROM php:8.2-apache

# ติดตั้ง dependencies
RUN apt-get update && apt-get install -y \
    zip unzip curl libpng-dev libonig-dev libxml2-dev \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd

# เปิด mod_rewrite
RUN a2enmod rewrite

# ตั้ง working directory
WORKDIR /var/www

# คัดลอกไฟล์
COPY . /var/www

# Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

RUN composer install

# ปรับ permission
RUN chown -R www-data:www-data /var/www
