#!/bin/bash

docker-compose up -d

# wait for docker to wake up and apply configurations
# we should change it to some kinf of livecheck that would detect if replicas are ready
sleep 5
