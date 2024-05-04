#!/bin/bash

echo "Waiting for startup.."
until curl http://mongo:27017/serverStatus\?text\=1 2>&1 | grep uptime | head -1; do
  printf '.'
  sleep 1
done

#db.adminCommand( { setParameter: 1, maxTransactionLockRequestTimeoutMillis: 100 } )

echo SETUP.sh time now: `date +"%T" `
mongo --host mongo:27017  --username prisma --password prisma <<EOF

var cfg = {
    "_id": "rs0",
    "protocolVersion": 1,
    "version": 1,
    "members": [
        {
            "_id": 0,
            "host": "mongo:27017",
            "priority": 1
        },
    ]
};
rs.initiate(cfg, { force: true });
EOF