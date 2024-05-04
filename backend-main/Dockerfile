FROM mongo:5.0.13
RUN openssl rand -base64 741 > mongodb.key
RUN chown 999 mongodb.key
RUN chmod 600 mongodb.key

EXPOSE 27017