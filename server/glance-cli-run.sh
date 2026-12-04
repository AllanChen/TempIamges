#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
venv_dir="$project_dir/.venv"
cli_dir="$project_dir/server/glance-cli"

if command -v uv >/dev/null 2>&1; then
  uv=uv
elif [[ -x "$venv_dir/bin/uv" ]]; then
  uv="$venv_dir/bin/uv"
else
  printf '启动脚本需要 uv。请安装 uv 后重试：https://docs.astral.sh/uv/getting-started/installation/\n' >&2
  exit 1
fi

if [[ ! -x "$venv_dir/bin/python" ]]; then
  "$uv" venv --python '>=3.11' "$venv_dir"
fi

"$uv" pip install --python "$venv_dir/bin/python" -e "$cli_dir" -r "$cli_dir/requirements.txt"

if [[ $# -gt 0 ]]; then
  exec "$venv_dir/bin/glance" "$@"
fi

printf 'Glance CLI 已安装。需要启动 Worker 时，请运行：bash "%s/glance-cli-run.sh" worker\n' "$project_dir"
