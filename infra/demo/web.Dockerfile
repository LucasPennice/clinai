FROM nginx:1.31.11-alpine3.24
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web . /usr/share/nginx/html
