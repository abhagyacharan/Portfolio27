@echo off
title Portfolio Studio
cd /d "%~dp0.."
node scripts\studio.mjs
if errorlevel 1 pause
