#!/usr/bin/env bash
# Собирает шейдеры в build/fx.node (нужны gcc и заголовки node)
set -euo pipefail; cd "$(dirname "$0")/.."; mkdir -p build
INC="${NODE_INC:-$(dirname "$(dirname "$(readlink -f "$(command -v node)")")")/include/node}"
gcc -O3 -march=native -ffast-math -shared -fPIC -w -I"$INC" shader/fx.c -o build/fx.node -lm
