#!/bin/sh
# Roda a suíte inteira. Opções em tools/testes.js.
exec node "$(dirname "$0")/testes.js" "$@"
