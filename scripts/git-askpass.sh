#!/usr/bin/env bash
# GIT_ASKPASS helper. Called by git with the prompt as $1.
# Reads the PAT from the environment only — never from disk, argv, or config.
case "$1" in
  *sername*) printf '%s\n' "x-access-token" ;;
  *assword*) printf '%s\n' "${GH_PAT:-}" ;;
  *) printf '\n' ;;
esac
