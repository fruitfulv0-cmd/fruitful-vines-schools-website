FROM postgres:16-alpine

RUN apk add --no-cache bash aws-cli coreutils

WORKDIR /scripts
COPY scripts/backup.sh /scripts/backup.sh
RUN chmod +x /scripts/backup.sh

CMD ["/bin/bash", "-lc", "/scripts/backup.sh"]
