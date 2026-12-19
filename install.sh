#!/usr/bin/env bash
set -euo pipefail

# RAGNAROK Linux Bootstrap Installer (Kali Linux / Ubuntu / Debian / Other Linux)
# Pulls directly from the private RAGNAROK GitHub repository.
# Access is enforced by GitHub: accounts without collaborator permission are denied.

REPO="ri5ing/ragnarok"
INSTALL_DIR="${RAGNAROK_INSTALL_DIR:-$HOME/Ragnarok}"

echo "[RAGNAROK] Checking GitHub repository access for ${REPO}..."

if ! command -v git >/dev/null 2>&1; then
  if command -v apt-get >/dev/null 2>&1; then
    echo "[RAGNAROK] Installing git..."
    sudo apt-get update -qq && sudo apt-get install -y git
  else
    echo "Error: git is required. Please install git and retry." >&2
    exit 1
  fi
fi

# Test access cleanly before cloning/pulling
ACCESS_OK=0
CLONE_METHOD="git"

if command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1 && gh api "repos/${REPO}" --silent >/dev/null 2>&1; then
    ACCESS_OK=1
    CLONE_METHOD="gh"
  fi
fi

if [[ "$ACCESS_OK" -eq 0 ]]; then
  if GIT_TERMINAL_PROMPT="${GIT_TERMINAL_PROMPT:-1}" git ls-remote "https://github.com/${REPO}.git" HEAD >/dev/null 2>&1; then
    ACCESS_OK=1
    CLONE_METHOD="https"
  elif git ls-remote "git@github.com:${REPO}.git" HEAD >/dev/null 2>&1; then
    ACCESS_OK=1
    CLONE_METHOD="ssh"
  fi
fi

if [[ "$ACCESS_OK" -eq 0 ]]; then
  echo "" >&2
  echo "[ACCESS DENIED] Your GitHub account does not have authorized access to private repository ${REPO}." >&2
  echo "  1. Ask the repository owner (ri5ing) to add your GitHub username as a collaborator." >&2
  echo "  2. Authenticate GitHub on this machine via 'gh auth login' (or configure SSH/PAT Git credentials)." >&2
  exit 1
fi

echo "[RAGNAROK] GitHub access verified (${CLONE_METHOD}). Syncing ${REPO} -> ${INSTALL_DIR}..."

if [[ -d "${INSTALL_DIR}/.git" ]]; then
  git -C "${INSTALL_DIR}" pull --ff-only
else
  if [[ "$CLONE_METHOD" == "gh" ]]; then
    gh repo clone "${REPO}" "${INSTALL_DIR}"
  elif [[ "$CLONE_METHOD" == "ssh" ]]; then
    git clone "git@github.com:${REPO}.git" "${INSTALL_DIR}"
  else
    git clone "https://github.com/${REPO}.git" "${INSTALL_DIR}"
  fi
fi

if [[ ! -f "${INSTALL_DIR}/installer/install.sh" ]]; then
  echo "Error: Expected private setup script missing inside ${INSTALL_DIR}." >&2
  exit 1
fi

echo "[RAGNAROK] Running RAGNAROK installer..."
bash "${INSTALL_DIR}/installer/install.sh"
