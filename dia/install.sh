#!/bin/bash
# The installer moved to install.sh and now covers more browsers. Kept so the old command still works.
set -euo pipefail
curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.sh | bash -s -- "$@"
