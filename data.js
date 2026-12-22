const ALLOWED_ID = 5498643473;
const STORAGE_PREFIX = `agetha_${ALLOWED_ID}_`;

const MODEL = 'deepseek/deepseek-v4.1-flash-1214';
const ONLINE_MODEL = 'deepseek/deepseek-v4.1-flash-1214:online';
const FREE_MODEL = 'openrouter/free';
const VISION_MODEL = 'google/gemini-2.0-flash-001';
const FREE_VISION_MODEL = 'google/gemma-3-27b-it:free';
const IMAGE_MODEL = 'google/gemini-2.5-flash-image-preview';
const API_URL = atob('aHR0cHM6Ly9vcGVucm91dGVyLmFpL2FwaS92MS9jaGF0L2NvbXBsZXRpb25z');
const KEY_INFO_URL = atob('aHR0cHM6Ly9vcGVucm91dGVyLmFpL2FwaS92MS9hdXRoL2tleQ==');

const AVATARS = {
  normal: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0LzRjNjJjZjc1LTY5YTQtNGY0Zi1hZjExLTg2NWVkZjAwOTM2My9zY2FsZS10by13aWR0aC83NTU='),
  angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZDcwZmY3NTZiMTFmODk2MjYzZTc4ZTAwNTdmZDA0YWFfbC00MzcyNTExLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  flirt: atob('aHR0cHM6Ly9pbWFnZS5qYW5ueWFpLmNvbS9ib3QtYXZhdGFycy80ZUJndlJkX2lYSXptMXNxZjNfV2Uud2VicA=='),
  chibi: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MWY3MzM4NzQ0ODNhMTZjNTdhM2IwMmM3OGQwMDMzZjdfbC0xMzEwODYyNS1pbWFnZXMtdGh1bWJzJm49MzMmdz02OTYmaD03MjA='),
  holo: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0Lzg4MzA2YzNkLWZjOTctNGYyYi04YzY5LTRkYTU5OTRlYTU0ZS9zY2FsZS10by13aWR0aC83NTU='),
  spark: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YzlmZGU5NmFkMzk0MDA5MDEzOGM5MTY3NjI1NjhlY2FfbC0xMDE0NDU5My1pbWFnZXMtdGh1bWJzJm49MTM='),
  locker: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ODRmNWQwOTRmMDFlYzI3MjIxZDQ4YTZlNjhjYjM5NmFfbC01MjM4OTk0LWltYWdlcy10aHVtYnMmbj0zMyZ3PTczMiZoPTcyMA=='),
  selfie1: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YThkZGFjM2M2ODg1ODY1OTI2ZjNlODlhZWRhN2JkMjA1NjVjZTEwYy03NzU3NjIxLWltYWdlcy10aHVtYnMmbj0xMw=='),
  selfie2: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9mMy8yOC9jYi9mMzI4Y2I1Y2RmMjg4ODMwNDdkZmMzNjZlYmVhMDE4Ni5qcGc='),
  selfie3: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzg5Lzg0LzUzLzg5ODQ1MzE3NWMzOTlkYTcxMTBlMTRlMDQ5ZmEzZTZhLmpwZw=='),
  guitarPic: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC84YS82Yy9mMS84YTZjZjEzYjQ3ZTMwMTcxMjBjMGYxMDExYzIwN2Q0ZS5qcGc='),
  selfie5: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2ZiL2FkL2U3L2ZiYWRlNzg1MDkzMTVmNzY0NTI2MWM5YWEyYWU5ODI2LnBuZw=='),
  dress: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MWIxNTkxZmMwZDU0MWEzMTBiNDQwYzkwOGIyY2E3ZGM1NDAxZmZkZS00NTA3OTA3LWltYWdlcy10aHVtYnMmbj0xMw=='),
  puppet: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9jOS8yZC9lMy9jOTJkZTM1OTkyMzk3ZjdjYjgxYzI0NTczMzZiZWU5YS5qcGc='),
  peekGif: atob('aHR0cHM6Ly9tZWRpYTEudGVub3IuY29tL20vQThrTWlndjlDUU1BQUFBQy9hZ2V0aGEtZnBlLmdpZg=='),
  cryChibi: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YTY5N2M4ODYyNTIyZTEyYzI3NTQzYmM3ZGM5NjdjZWJfbC01NDI5MTI3LWltYWdlcy10aHVtYnMmbj0xMw=='),
  errWin: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NDg4ZTJjMzRjMGEzOGFiNTY4YWNhMzM0NmViMjY5MWZfbC00NTY2MjY0LWltYWdlcy10aHVtYnMmbj0zMyZ3PTU0MCZoPTcyMA=='),
  sunHolo: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9OGMxODQ2NTRjOWI5YWFmYTkyZjZmMzhiMDdjZWZjZGRfbC0xMTIxNjc4LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  xpAgetha: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzhjLzAwLzVjLzhjMDA1YzkyNWE1MmMzMTNjMzg3NGQxNzQ0NDFlOGM0LmpwZw=='),
  flirt1: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NGFkM2Q2OTFlNTg0NGZhNjQyZGYwZGYyOTg5ZDJhYTJhYWMzNTVhMC0zMTA3NDA1LWltYWdlcy10aHVtYnMmbj0xMw=='),
  flirt2: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YTE0MjA3NjQyZDBkNjQwOWU3YjU3N2NhYTFiNzg4OWUwMmY2Y2RmZi0xMDI0MzU2NS1pbWFnZXMtdGh1bWJzJm49MTM='),
  chibiMad: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZjdmNTUxZjE5OTYyZGY0M2Y3ZjFiNTg3NDNmNzMzYTZjZGZkZWI5Ni01MzE5MjYzLWltYWdlcy10aHVtYnMmbj0xMw=='),
  chibiSmug: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YjdhYzUzNGQwMDgyOGEzMTNmNGU5NjE1M2Q3Njg2ZTVfbC05MjIwMTU2LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  chibiCry: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9mNC9hOC81My9mNGE4NTMwYzVjMmU4YmJkZGI4YTg3N2I4YjNhZjM4My5qcGc='),
  chibiRose: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC83NS9mNC8yZC9mNWY0MmQ4ZTMzZjVlMDg0YzUyMzE4OGFiMWMwMWVlNy5qcGc='),
  chibiSigh: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzdjLzA0LzNmLzdjMDQzZjhlMWNhMTFjN2QyYmM5NzM3ZWZiZDg1N2VjLmpwZw=='),
  chibiPanic: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2ZlLzRmL2M4L2ZlNGZjODBlZTNkYTEwOGVjNmEzNjNlMjNlYjc4NWYxLmpwZz9uaWk9dA=='),
  roomGuitar1: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC84YS82Yy9mMS84YTZjZjEzYjQ3ZTMwMTcxMjBjMGYxMDExYzIwN2Q0ZS5qcGc='),
  roomGuitar2: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC80Yy9lNi80Ny80Y2U2NDc2ODViNDA0ODRiYjI2Zjk5ZThmMDk5YTIyMy5qcGc/bmlpPXQ='),
  roomShy: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MzJjYTlmNjljNDBkYjJjYjlhNTgyNzQyNjdiMzc2ZGJfc3ItNDUzNDA1OC1pbWFnZXMtdGh1bWJzJm49MTM=')
};

const EXTRA_ART = {
  riko: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YjQ0ODAyMmJjZTUxYWFlNzFmYTkwODgzODM3OWUzMGJfbC01MDE0MDAyLWltYWdlcy10aHVtYnMmbj0zMyZ3PTQ2MiZoPTcyMA=='),
  regWhite: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9iZC8zZC8zZC9iZDNkM2RmMzQwMjFhZDZmMThkYWQ1YzVmODQwNDBmNi5qcGc='),
  bondrewd: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9OTA0MDJlZmQwNTNhYWM1ZjA1NGM4M2MzYjQzZTFkZDNfbC00MjU2NzYyLWltYWdlcy10aHVtYnMmbj0zMyZ3PTUwOCZoPTcyMA=='),
  bondrewdEvo: atob('aHR0cHM6Ly9pbWFnZXMubWVtZS1hcnNlbmFsLmNvbS84Y2EzMzU0MjhmMThlN2ZiMTQzOWViOGYzNGI4YWU2OC5qcGc='),
  cynSolver: atob('aHR0cHM6Ly9jZG4uY3J1c2hvbi5haS9pbWFnZXMvZDYwMzJlMjEtZThiOC00ODg1LTk4ZmItNTg4N2JlMjJmYjliLzljM2EwZWEzLWQ5NjAtNDRhOS04NWNlLWE1MGIzNjY2NzRjNA=='),
  uzi: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC82NC8wZS83Yi82NDBlN2I2OTRhZjJjZmFhM2EwMTQ2ZWMzNmFkOWQ0OC5qcGc='),
  nButler: atob('aHR0cHM6Ly9lbGxhLmphbml0b3JhaS5jb20vYm90LWF2YXRhcnMvbjN3VGlDVkk4bl85cUlDTWRYNW8wLndlYnA/d2lkdGg9MTIwMA=='),
  nMurder: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZTk0ZGUxNjNiMjVkMTA0NDk3NTY4MjA4N2NmYTE4MzJfbC01ODc3NjY5LWltYWdlcy10aHVtYnMmbj0zMyZ3PTEwMjAmaD03MjA='),
  vDrone: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NDJmZWEzYWUzNTQxYmI5YjU3Yjk0NWIzNjg1MzVkODhfbC04MTk2MjYwLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  claire: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NjkxNWJjNjRiN2M3MzhiMzRjYWQzNzAxNDliNzk3M2RfbC01ODk1OTc3LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  engel: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MTk4ODgwZWE3YWMwNmRhNGVkN2E3MmEzMTdhZTUzYjNfbC00NzE1MTUwLWltYWdlcy10aHVtYnMmbj0xMw=='),
  grace: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ODM0OTU1MTMxMTExMGE3MTdmMzQ3YjcxMWU0MjBlNThfbC00Mjk4NDEyLWltYWdlcy10aHVtYnMmbj0xMw=='),
  graceMad: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZDRlZWVlMTkxYjA3MTJhMjYxODY4YTVhOGFlZjQ4Y2JfbC01NDg3MDMxLWltYWdlcy10aHVtYnMmbj0zMyZ3PTQ4MCZoPTcyMA=='),
  graceSoft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MjU5NmNlMGRmYzdiODY5ZDA1YzQ1YzI1YjE0ODcwZTFfbC01MjQ4NjA1LWltYWdlcy10aHVtYnMmbj0zMyZ3PTQzMSZoPTcyMA=='),
  cardBack: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2I5LzhmLzg1L2I5OGY4NTFmZmM5MGM4NDRjZDMwMTdiYjE4ZjQ2ZDdmLmpwZw=='),
  bgForest: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZGExOTI0MmJiOTZmNTNiOTUyZjc5Zjc1NDRhOTJkZDZfbC01MjE0ODYxLWltYWdlcy10aHVtYnMmbj0xMw=='),
  bgCyber: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ODExYjBjMDc3ZDNkOWNjMThkZjA0M2FhMWMyMTNlNmJfbC00OTg3NzA4LWltYWdlcy10aHVtYnMmbj0zMyZ3PTEwODAmaD03MjA='),
  tdGridBg: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9OTZhZTMwMDQ0NWI4ZDI1MjQ5ZDgxNzI1NGE5Y2Y2MWFfbC05MTk4MjY0LWltYWdlcy10aHVtYnMmcmVmPXJpbSZuPTEzJnc9MTQ3MCZoPTk4MA=='),
    ichigo: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0L2FuaW1lLWNyb3Nzb3Zlci1jaGFyYWN0ZXJzLWZpZ2h0L2ltYWdlcy82LzY0LzkwUEJ3SkdrdHAwLmpwZy9yZXZpc2lvbi9sYXRlc3Qvc2NhbGUtdG8td2lkdGgtZG93bi81NDg/Y2I9MjAxNzAzMjIxNTQ3NTEmcGF0aC1wcmVmaXg9cnU='),
  ichigoHollow: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MmUxMjczNDM5ZjRmMGIwMGQzNTg2MmFmNjY1ZDJmZTZfbC0yMjE5MjE0LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  ichigoBankai: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzQyL2JlLzAwLzQyYmUwMGMyMzNkZmI0NThiM2EyMDM3OGI4NmZmY2YyLmpwZw=='),
  kenpachi: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0L2FuaW1lLWNyb3Nzb3Zlci1jaGFyYWN0ZXJzLWZpZ2h0L2ltYWdlcy82LzY5L0tlbnBhY2hpXyUyODElMjkucG5nL3JldmlzaW9uL2xhdGVzdD9jYj0yMDE3MDMyMDE0MzMyNyZwYXRoLXByZWZpeD1ydQ=='),
  ulquiorra: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0L2JsZWFjaHBlZGlhL2ltYWdlcy9lL2U4LzE0LTQubXA0MjU3NzIuanBnL3JldmlzaW9uL2xhdGVzdC9zY2FsZS10by13aWR0aC1kb3duLzEyMDA/Y2I9MjAyNDAxMjUxMzAyMDMmcGF0aC1wcmVmaXg9cnU='),
  ulquiorraEvo: atob('aHR0cHM6Ly9pbWFnZXMuc3RlYW11c2VyY29udGVudC5jb20vdWdjLzgzMjQ1MTMxMDkzNjIwODgzOC8wRDQ0QkY4REVBQzVGOEQ5OEU4NTIzNkE4MkMwNjk3OURDOTlBRkE4Lz9pbXc9NTEyJiZpbWE9Zml0JmltcG9saWN5PUxldHRlcmJveCZpbWNvbG9yPSUyMzAwMDAwMCZsZXR0ZXJib3g9ZmFsc2U='),
  rukia: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0L2FuaW1lLWNoYXJhY3RlcnMtZmlnaHQvaW1hZ2VzLzYvNjkvJUQwJTlBJUQxJTgzJUQxJTg3JUQwJUI4JUQwJUJBJUQwJUI4JUQwJUEwJUQxJTgzJUQwJUJBJUQwJUI4JUQxJThGJUQwJTlBJUQwJUIwJUQwJUJGJUQwJUI4JUQxJTgyJUQwJUIwJUQwJUJELmpwZy9yZXZpc2lvbi9sYXRlc3Qvc2NhbGUtdG8td2lkdGgtZG93bi83MDA/Y2I9MjAyMzA4MTMxMDQ0MTYmcGF0aC1wcmVmaXg9cnU='),
  orihime: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzY0L2U2LzE4LzY0ZTYxODcyNjkzYWIyNDExYTBhMWU5YTRmZmZlN2ZkLmpwZw=='),
  naruto: atob('aHR0cHM6Ly9zdGF0aWMua2lub2FmaXNoYS5pbmZvL3VwbG9hZC9hcnRpY2xlcy85MzIyMTYxNzU3NjIuanBn'),
  narutoBaryon: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzA4L2Y2LzNkLzA4ZjYzZGNjMDZmMzIyNjVkYTIyNDJjMTZlNjVjMjM1LmpwZw=='),
  sasuke: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzY3LzI0L2RlLzY3MjRkZTY1OTczN2Y0YmZhOTIzNzczMDhmNWNjZTYyLmpwZw=='),
  itachi: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC85Ny80My8zZC85NzQzM2QyNjI3ZDM4NmUzNWNmNzA2YTE4NWZjNmFmMy5qcGc='),
  jFinal: atob('aHR0cHM6Ly9pbWcyLmpveXJlYWN0b3IuY2MvcGljcy9wb3N0L011cmRlci1Ecm9uZXMtR2xpdGNoLVByb2R1Y3Rpb25zLSVEMCU5QyVEMSU4MyVEMSU4MCVEMSU4MiVEMSU4NCVEMCVCOCVEMCVCQiVEMSU4QyVEMCVCQyVEMSU4Qi04NTc1OTMyLmpwZWc='),
  doll: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MmJkOWJiMjMwOGMxOTZlYjU2MGEwODYzOTZiM2EwNjFfbC00MDExODcyLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcxNSZoPTcyMA=='),
  tessa: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NmI1YTY0MGUzZGIzYjY2ZTQ1YjhhYzdiMDJjZjcwZTBfbC01OTEwOTg0LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  pikachu: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZDI5MWIyMmUwN2ZhMWJjZjUxMzJhYzYyNTNjYzJmNmFfbC00MDEwMTU3LWltYWdlcy10aHVtYnMmbj0zMyZ3PTQwNSZoPTcyMA=='),
  zoroFinal: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNDc0eC9kZi9lMi9lZS9kZmUyZWUyMTJjYjNlOTQyZDkxMzZlYWE2ODc4YzVhNC5qcGc='),
  killua: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9N2E1ZmIxY2VmYzliZWQ0NzNmNmNiZmU3N2Q3MjkwYmZfbC01NDgzMDI1LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  roomCyberBg: atob('aHR0cHM6Ly9wbmcucG5ndHJlZS5jb20vdGh1bWJfYmFjay9mdzgwMC9iYWNrZ3JvdW5kLzIwMjQwNjE0L3BuZ3RyZWUtaGlnaC10ZWNoLWN5YmVyLXJvb20td2l0aC1ncmlkLXBhdHRlcm4tZGVzaWduLWltYWdlXzE1ODY4NTE5LmpwZw=='),
  roomScifiBg: atob('aHR0cHM6Ly9pbWcubWFnbmlmaWMuY29tL2ZyZWUtcGhvdG8vZW1wdHktZGFyay1yb29tLW1vZGVybi1mdXR1cmlzdGljLXNjaS1maS1iYWNrZ3JvdW5kLTNkLWlsbHVzdHJhdGlvbl8zNTkxMy0yMzY4LmpwZz9zZW10PWFpc19oeWJyaWQmdz03NDAmcT04MA=='),
  roomBed: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YWE1ZGRhNmQ1MDg2MDNjYjZiYjkzOGNjNDQ2YTBkNmVfbC00NTkwMDEyLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
  roomGuitarItem: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzEzLzZjLzQ3LzEzNmM0N2Y2MTNhMWJlNDBmMDIyY2Q5ZDZiMTIzN2QxLmpwZw=='),
  floorSchool: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZTBiMmVlOTllYWI3OTcxMTIwMWJmMjk3OTBlYmEwNGVfbC01MzI2NDMwLWltYWdlcy10aHVtYnMmbj0xMw=='),
  doorAlice: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9iOC9mNy9hOC9iOGY3YTgzMGVlOTkxNDhhOTAyMDExZTZmZjRhNjM4Zi5qcGc='),
  sceneSchoolNorm: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2QwLzlkL2U2L2QwOWRlNmM2NDRlMjRjNzBkOTI0ZGViYmNlNmQwZWVhLnBuZz9uaWk9dA=='),
  sceneSchoolRed: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC8wNS9hMi80My8wNWEyNDNmNDU5NjRhMTAyY2FlYWNiYjk1Mzc5OTNiYS5qcGc='),
  sceneForestDark: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0L2Q4NDFlZTU5LTEzYjItNDMyZi1hNDMxLTIwOTc3ZmI1MjQwOQ=='),
  campfirePic: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MmMwMWRiNzc3MmM0NDk5ZTgxYjk5MmJkY2ZhODI3MV9zci04NDI3NDU3LWltYWdlcy10aHVtYnMmbj0xMw==')
};
const CHAR_DB = {
  'циркуль': {
    name: 'Мисс Циркуль', loc: 'school',
    normal: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YzdlOTg0OGMzNWNlMDRjNWFjNTFmMGFhOGQwY2ZlOWY3MmI5NTc2Yy0xMDI2MTM5MC1pbWFnZXMtdGh1bWJzJm49MTM='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MGRhOTViYWRkYTUxMDQ5OTQyZjMzNGM4MGU1ZTdiZDNmOTUzZjU2ZS0xMTAwMzc1My1pbWFnZXMtdGh1bWJzJm49MTM='),
    soft: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2QxLzliLzM1L2QxOWIzNTBhNGM0ZGJhMmZkZmI5YmFkY2U3ODYzMGNhLnBuZw=='),
    trait: 'Властная, одержима оценками и печеньем Oreo; при виде Oreo мгновенно тает.'
  },
  'блуми': {
    name: 'Мисс Блуми', loc: 'school',
    normal: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC84ZS8yZi8wZS84ZTJmMGU4NzI0MTZlOGI5NWQzOTljZjAzNTczZjdiOS5qcGc='),
    angry: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC84ZS8yZi8wZS84ZTJmMGU4NzI0MTZlOGI5NWQzOTljZjAzNTczZjdiOS5qcGc='),
    soft: atob('aHR0cHM6Ly9jZG4ucG9seXNwZWFrLmFpL3NwZWFrbWFzdGVyL3BvbHktc2Rpc3BhdGNoZXIvaW1hZ2VzLzNiNWRiMThlLTVmODktNDA4Yy1iZjM4LTU3N2M1ZDkxMjRjZi5XRUJQ'),
    trait: 'Холодная, расчётливая, с ножом наготове, но ценит ум.'
  },
  'тавель': {
    name: 'Мисс Тавель', loc: 'school',
    normal: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NzUzYjhhMDE3MzI1OGNiN2RkNzc2YzJhOWViMTIxZGVfbC03MDAwOTkzLWltYWdlcy10aHVtYnMmbj0zMyZ3PTQwNSZoPTcyMA=='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NDcyYzhmMDFkYTliODg5YzgwODVjZjU3MzA2MTU1YzdfbC01MjM1NzAxLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
    soft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9Yzc3Y2FiYzlkMjQwN2U2ZTgxYzRhMGVhOTYyNDEzMzJfbC0xNjQwOTA0MC1pbWFnZXMtdGh1bWJzJm49MzMmdz01ODQmaD03MjA='),
    trait: 'Хищная, импульсивная, рычит и теряет контроль, но в спокойствии сдержанна.'
  },
  'грейс': {
    name: 'Мисс Грейс', loc: 'school', normal: EXTRA_ART.grace, angry: EXTRA_ART.graceMad, soft: EXTRA_ART.graceSoft,
    trait: 'Суровый директор Бумажной школы, по силе не уступает Алисе.'
  },
  'алис': {
    name: 'Алиса', loc: 'school',
    normal: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2FjL2U3LzM3L2FjZTczNzVlYzVhOWVlZjJmNTMyNzViMTYyODk0OTkyLmpwZw=='),
    angry: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzLzZmL2I5L2QyLzZmYjlkMjg4YzM0MmZhNjgxMzM4NzQyMzIzODJmYmNjLmpwZw=='),
    soft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NTFmZDQ5OTdhZGE4ZDMwZjM3MWZlNjQ4MjllMzc4OWRfbC0xMjUyMTUyOC1pbWFnZXMtdGh1bWJzJm49MzMmdz03MjAmaD03MjA='),
    trait: 'Высокомерная королева запретной комнаты, симпатию проявляет как собственница.'
  },
  'оливер': {
    name: 'Оливер', loc: 'school',
    normal: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9OTJiZWUzYzdhYzZkYzg2ZWEzNGM3OWRjYTY2Mjg4NGNfbC01NDQzNjU1LWltYWdlcy10aHVtYnMmbj0zMyZ3PTY4MSZoPTcyMA=='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9OTJiZWUzYzdhYzZkYzg2ZWEzNGM3OWRjYTY2Mjg4NGNfbC01NDQzNjU1LWltYWdlcy10aHVtYnMmbj0zMyZ3PTY4MSZoPTcyMA=='),
    soft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9M2QyYTIzMmNkMTk0OWMzNWRkNjA0ZjdhM2U0ZTIxNWFfbC00NDk3NTY2LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
    trait: 'Наглый задира, обожает розыгрыши и мыло.'
  },
  'зип': {
    name: 'Зип', loc: 'school',
    normal: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2RjLzYyL2YxL2RjNjJmMTE4YTNiM2QzZDE5MzEwNzQ0NWQ0OTQzODkzLmpwZw=='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9ZDczM2Y5ZGQ1M2Y1OGU3MWY0MGZiOWJkNDVlYjE3ZmRfbC02OTUxMDg2LWltYWdlcy10aHVtYnMmbj0xMw=='),
    soft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NDcyNDhjMDI5ZjcxNTg0NGM2OWJkZTcxNGYxNDljYzNfbC01MjM0ODA5LWltYWdlcy10aHVtYnMmbj0zMyZ3PTU3NiZoPTcyMA=='),
    trait: 'Хаотичная, гиперактивная пакостница.'
  },
  'эдвард': {
    name: 'Эдвард', loc: 'school',
    normal: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9mZi9lYi85ZS9mZmViOWUzNTBlNjJmMzAzNDY0MjEzNTNmOWFhNTE4ZS5qcGc='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MzliNjlmMmE1ZTJmZmMxNjRlYzVkOGYyNzFiMzcyOWJfbC05MTA2ODY0LWltYWdlcy10aHVtYnMmbj0xMw=='),
    soft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NzRiY2UyNDViMTY1NmFmMWUwZTEyNDBiODQ1YWFiZTVfbC00NTc1NTMxLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
    trait: 'Саркастичный технарь и изобретатель.'
  },
  'фен': {
    name: 'Фен', loc: 'forest',
    normal: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MjQ1N2Y1MjQ4NGM2MThmMTg1NzM0MzgzMjRkODkxNzFfbC0xMjYzMjY3Ny1pbWFnZXMtdGh1bWJzJm49MzMmdz03MjAmaD03MjA='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YmVjNDg4NzEwNzRkZGFjYTk1ODM2Mzk2N2MyN2M4MGJfbC01Mjg2NzM2LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcxMiZoPTcyMA=='),
    soft: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9iOC8zMy9lNi9iODMzZTZhOWFmNTkxZjMwMTdjZDQ2ZGQyMWVjMTc1Yy5qcGc='),
    trait: 'Молчаливая, спокойная охотница Опасного леса; в бою безжалостна.'
  },
  'зистер': {
    name: 'Зистер', loc: 'forest',
    normal: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MTJhZTRhOGFjMzZhODE0MTM2YWQyN2Y5OTQ3MWEzMmVfbC01MzE4Njk0LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MTU0MzdiYWQzNjI2MzE1NzhjNzZkNzA5Y2IzNTIxYzZfbC00NDAxMjM5LWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyMCZoPTcyMA=='),
    soft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YTFlZjI4NDQ2YjM0NmI0MGQ5Nzk1NTY0NjIyMDM0NDFfbC00MDczMTQwLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcxNCZoPTcyMA=='),
    trait: 'Расслабленная, циничная, держится рядом с Фен.'
  },
  'миллер': {
    name: 'Миллер', loc: 'forest',
    normal: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC84OS9hNi82MC84OWE2NjAzYjk3M2NkODU2NjM2NzM3YTJhZGQ2MWU2Mi5qcGc='),
    angry: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC8xZi9iMC8wMi8xZmIwMDIwMDdlMWRiOWZjNzZkOTVmZjY0NjUyODE0My5qcGc='),
    soft: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC9kYS9kZS81NS9kYWRlNTU0NmI4MWYwMWYxZjBlZWJiM2IxYzg1NTIzNS5qcGc='),
    trait: 'Вечно взвинченный и грубый, но в глубине души смущается.'
  },
  'оборот': {
    name: 'Безымянный оборотень', loc: 'forest',
    normal: atob('aHR0cHM6Ly9zdGF0aWMud2lraWEubm9jb29raWUubmV0LzkwZjQ5ZTVkLTZmNDctNDhiYy1iZjdjLWYyOGUyNzg1ZGZkOA=='),
    angry: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YmM1MGFiODg4ZDczMzY0OTkwYTU2Y2MxMTQxNzA5MDJfbC01MjQ3MDQzLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyOSZoPTcyMA=='),
    soft: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9YmM1MGFiODg4ZDczMzY0OTkwYTU2Y2MxMTQxNzA5MDJfbC01MjQ3MDQzLWltYWdlcy10aHVtYnMmbj0zMyZ3PTcyOSZoPTcyMA=='),
    trait: 'Общается рыком и жестами; преданный зверь.'
  },
  'анов': {
    name: 'Анова', loc: 'forest',
    normal: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9MjBlZjI5YzVjYTM4OTFjY2JlYjI3OTJmMTc5MGZiNzNfbC05ODQyOTI1LWltYWdlcy10aHVtYnMmbj0xMw=='),
    angry: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC8wNy83Yi9jNC8wNzdiYzRmNDM5MjU4MjkyOWM3NWRiZWMzMDQ0ZDgxOC5qcGc='),
    soft: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC8wNy83Yi9jNC8wNzdiYzRmNDM5MjU4MjkyOWM3NWRiZWMzMDQ0ZDgxOC5qcGc='),
    trait: 'Тихая, ранимая и добрая; боится конфликтов, но ценит заботу.'
  }
};
const LOOT_POOL = [
  { type: 'weapon', name: 'Обломок линейки', dmg: 18, desc: 'Тяжёлый металлический край с зазубринами.' },
  { type: 'weapon', name: 'Катушка Эдварда', dmg: 22, desc: 'Собранный на коленке шокер из кабинета физики.' },
  { type: 'weapon', name: 'Факел Зистер', dmg: 20, desc: 'Пропитанное смолой древко из чащи леса.' },
  { type: 'weapon', name: 'Клинок-резак', dmg: 24, desc: 'Складное лезвие с треснувшей рукоятью.' },
  { type: 'item', name: '🍪 Пачка Oreo', desc: 'Успокаивает Мисс Циркуль (+45 симпатии).' },
  { type: 'item', name: '🧪 Чертежи и колба', desc: 'Нравятся Эдварду и Мисс Блуми (+40 симпатии).' },
  { type: 'item', name: '🩹 Аптечка и энергетик', desc: 'Восстанавливает +35 HP и +20 Рассудка.' },
  { type: 'item', name: '🥀 Букет тёмных цветов', desc: 'Смягчает Алису, Мисс Грейс и Анову (+35 симпатии).' },
  { type: 'item', name: '⚡ Энергетик «Глитч»', desc: 'Восстанавливает +2 заряда взлома Агеты.' },
  { type: 'item', name: '🥩 Кусок свежего мяса', desc: 'Успокаивает Оборотня и Фен (+40 симпатии).' },
  { type: 'item', name: '🧼 Кусок душистого мыла', desc: 'Любимая вещь Оливера (+45 симпатии).' }
];

const FANDOM_CHARS = [
  { name: 'Син (Дроны-убийцы)', pic: atob('aHR0cHM6Ly9hdmF0YXJzLm1kcy55YW5kZXgubmV0L2k/aWQ9NDYyNzNkMTllMDBhNTYyZjMzM2I2ZmUxZDQ5YmU5NGRfbC05MjY2Nzk1LWltYWdlcy10aHVtYnMmbj0zMyZ3PTg2MCZoPTcyMA=='), desc: 'Дрон-марионетка, скрывающая Абсолютного Решателя. Искажает материю и ломает реальность.' },
  { name: 'Наначи (Созданный в Бездне)', pic: atob('aHR0cHM6Ly9pLnl0aW1nLmNvbS92aS80ajdKWlQxVWhmTS9vYXJkZWZhdWx0LmpwZw=='), desc: 'Пустая целительница, знает травы, лечение и проклятие Бездны.' },
  { name: 'Фапута, Принцесса Пустых', pic: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vb3JpZ2luYWxzL2JmLzE3L2IzL2JmMTdiMzdhZGJmYThjOTE4ZDAzMWQ2MGUzMDIxZTNjLmpwZw=='), desc: 'Бессмертная дочь Ирумьюй. Огромная сила, регенерация и ярость.' },
  { name: 'Рег (Созданный в Бездне)', pic: atob('aHR0cHM6Ly9pLnBpbmltZy5jb20vNzM2eC8zMy82MC82Ny8zMzYwNjcxYjgzMTI5Yjg4MmNhOTUxOWIxNGM2YmNmNS5qcGc='), desc: 'Мальчик-робот, друг Рико и Фапуты. Его Испепелитель стирает всё на пути.' },
  { name: 'Рико (Созданный в Бездне)', pic: EXTRA_ART.riko, desc: 'Юная искательница с Красным свистком, мечтающая достичь дна Бездны.' },
  { name: 'Бондрюд, Владыка Рассвета', pic: EXTRA_ART.bondrewd, desc: 'Белый свисток Бездны. Холодный учёный, использующий картриджи и реликвии.' },
  { name: 'Мисс Грейс (Бумажная школа)', pic: EXTRA_ART.grace, desc: 'Директор школы, по силе на уровне Алисы, держит дисциплину.' },
  { name: 'Клэр (Бумажная школа)', pic: EXTRA_ART.claire, desc: 'Ловкая ученица, способная уворачиваться даже от атак Алисы.' },
  { name: 'Энгель (Бумажная школа)', pic: EXTRA_ART.engel, desc: 'Верный друг Клэр, смело прикрывает товарищей от учителей.' },
  { name: 'Алиса (Бумажная школа)', pic: CHAR_DB['алис'].normal, desc: 'Зловещая королева запретной комнаты с треугольником.' },
  { name: 'Мисс Циркуль (Бумажная школа)', pic: CHAR_DB['циркуль'].normal, desc: 'Учительница с гигантским циркулем, обожает Oreo.' },
  { name: 'Мисс Блуми (Бумажная школа)', pic: CHAR_DB['блуми'].normal, desc: 'Холодная учительница естественных наук с канцелярским ножом.' },
  { name: 'Мисс Тавель (Бумажная школа)', pic: CHAR_DB['тавель'].normal, desc: 'Учительница языков с когтями вендиго.' },
  { name: 'Оливер (Бумажная школа)', pic: CHAR_DB['оливер'].normal, desc: 'Главный задира школы, обожает мыло и розыгрыши.' },
  { name: 'Зип (Бумажная школа)', pic: CHAR_DB['зип'].normal, desc: 'Хаотичная и гиперактивная пакостница из компании Оливера.' },
  { name: 'Эдвард (Бумажная школа)', pic: CHAR_DB['эдвард'].normal, desc: 'Саркастичный технарь и изобретатель школы.' },
  { name: 'Узи (Дроны-убийцы)', pic: EXTRA_ART.uzi, desc: 'Бунтарка-рабочий дрон с рельсотроном и силой Решателя.' },
  { name: 'Эн (Дроны-убийцы)', pic: EXTRA_ART.nMurder, desc: 'Добрый дрон-демонтажник, скрывающий смертоносные клинки и лазеры.' },
  { name: 'Ви (Дроны-убийцы)', pic: EXTRA_ART.vDrone, desc: 'Безжалостная охотница-демонтажник с острыми когтями.' },
  { name: 'Джей (Дроны-убийцы)', pic: EXTRA_ART.jFinal, desc: 'Строгий лидер отряда демонтажников корпорации JCJenson.' },
  { name: 'Долл (Дроны-убийцы)', pic: EXTRA_ART.doll, desc: 'Молчаливый дрон с телекинезом Абсолютного Решателя.' },
  { name: 'Фен (Опасный лес)', pic: CHAR_DB['фен'].normal, desc: 'Молчаливая охотница Опасного леса, беспощадная в бою.' },
  { name: 'Зистер (Опасный лес)', pic: CHAR_DB['зистер'].normal, desc: 'Расслабленная и циничная напарница Фен.' },
  { name: 'Миллер (Опасный лес)', pic: CHAR_DB['миллер'].normal, desc: 'Вспыльчивый парень из леса, скрывающий смущение за грубостью.' },
  { name: 'Безымянный оборотень', pic: CHAR_DB['оборот'].normal, desc: 'Преданный зверь Опасного леса, общающийся рыком и жестами.' },
  { name: 'Анова (Опасный лес)', pic: CHAR_DB['анов'].normal, desc: 'Тихая и добрая обитательница леса, ценящая заботу.' },
  { name: 'Агета (Katieverse)', pic: AVATARS.spark, desc: 'Цифровой вирус, живущий в экране и взламывающий реальность.' }
];

const FANDOM_ANIME = [
  '1. Наруто — Сёнэн о Наруто Узумаки, мечтающем стать Хокаге.',
  '2. Блич — Ичиго получает силы синигами и сражается с пустыми.',
  '3. О моём перерождении в слизь — Исекай про Римуру, строящего страну монстров.',
  '4. Ночь дурака (Fool Night) — Мрачный киберпанк про людей-растения.',
  '5. Дороро — Тёмное фэнтези о юноше, возвращающем своё тело у демонов.',
  '6. Ван Пис — Пиратские приключения Луфи в поисках свободы и сокровищ.',
  '7. Ангел кровопролития — Психологический триллер о побеге из здания смерти.',
  '8. Парад смерти — Суд над душами в баре через смертельные игры.',
  '9. Токийский гуль — Кен Канеки между миром людей и гулей.',
  '10. Соло левелинг — Сон Джин-у прокачивается в одиночку.',
  '11. Атака титанов — Выживание человечества за стенами.',
  '12. Магическая битва — Маги против проклятий и Сукуны.',
  '13. Адский рай — Поиск эликсира бессмертия на жутком острове.',
  '💕 Романтика: Хоримия (Horimiya) — Тёплая школьная романтика.'
];

const FANDOM_ANIM = [
  '• Дроны-убийцы (Murder Drones) — мрачная фантастика про роботов, Син и Абсолютного Решателя.',
  '• Удивительный цифровой цирк — психоделический сериал про виртуальный плен.',
  '• Отель Хазбин — музыкальный сериал про исправление грешников в Аду.',
  '• Адский босс — комедийный боевик про контору бесов-киллеров.',
  '• FPE / Бумажная школа — анимация Кэти в стиле бумажных рисунков.'
];

const SPECIAL_WORLDS = [
  {
    title: '🕳 Особое 1: Созданный в Бездне (Made in Abyss)',
    track: 'abyss.mp3', trackLabel: '▶ OST Бездны (abyss.mp3)',
    pics: [EXTRA_ART.riko, EXTRA_ART.regWhite, EXTRA_ART.bondrewd, EXTRA_ART.bondrewdEvo, FANDOM_CHARS[3].pic],
    text: 'Бездонная пропасть в городе Оус. Рико, Рег, Наначи и Фапута спускаются вглубь, сталкиваясь с проклятием слоёв и Владыкой Рассвета Бондрюдом.'
  },
  {
    title: '📄 Особое 2: Бумажная школа (FPE)',
    track: 'fpe_1.mp3', trackLabel: '▶ Тема Школы (fpe_1.mp3)',
    pics: [CHAR_DB['циркуль'].normal, CHAR_DB['грейс'].normal, CHAR_DB['алис'].normal, EXTRA_ART.claire, EXTRA_ART.engel, CHAR_DB['оливер'].normal],
    text: 'Бумажная школа под руководством директора Мисс Грейс, где за двойку наказывают Мисс Циркуль, Блуми и Тавель, а за дверью таится Алиса.'
  },
  {
    title: '🌲 Особое 3: Опасный лес (Dangerous Forest)',
    track: 'agetha_full.mp3', trackLabel: '▶ Тема Агеты / Леса',
    pics: [EXTRA_ART.bgForest, CHAR_DB['фен'].normal, CHAR_DB['зистер'].normal, CHAR_DB['миллер'].normal, CHAR_DB['оборот'].normal, CHAR_DB['анов'].normal],
    text: 'Мрачная чаща из вселенной Кэти, где обитают охотница Фен, циничная Зистер, вспыльчивый Миллер, Безымянный оборотень и Анова.'
  }
];
const LORE_BOOKS = [
  { id: 'b1', map: 'school', x: 75, y: 55, title: '📖 Дневник Мисс Грейс', fact: 'Мисс Грейс по силе не уступает Алисе, но сдерживает её печатью на запретной двери.' },
  { id: 'b2', map: 'school', x: 280, y: 165, title: '📖 Записка о Мисс Циркуль', fact: 'Мисс Циркуль готова простить даже двойку, если предложить ей свежую пачку Oreo.' },
  { id: 'b3', map: 'school', x: 65, y: 170, title: '📖 Черновик Эдварда', fact: 'Эдвард тайно собрал катушку Теслы, способную глушить аномалии в коридоре.' },
  { id: 'b4', map: 'school', x: 245, y: 60, title: '📖 Предупреждение у двери', fact: 'За дверью Алисы время течёт иначе: треугольник на полу усиливает её теневых монстров.' },
  { id: 'b5', map: 'forest', x: 70, y: 60, title: '📖 Заметки Зистер', fact: 'Зистер — единственная, кто может спокойно курить у костра, пока Фен выходит на охоту.' },
  { id: 'b6', map: 'forest', x: 290, y: 55, title: '📖 Следы Оборотня', fact: 'Безымянный оборотень не понимает слов, но запоминает запах тех, кто делился с ним мясом.' },
  { id: 'b7', map: 'forest', x: 75, y: 175, title: '📖 Рисунок Ановы', fact: 'Анова прячет в дупле старого дерева засушенные цветы — они успокаивают её при панике.' },
  { id: 'b8', map: 'forest', x: 285, y: 175, title: '📖 Письмо Миллера', fact: 'Миллер кричит и грубит всем подряд только потому, что до смерти боится потерять близких.' }
];

const ROOM_CATALOG = [
  { id: 'pc', name: '💻 Неоновый ПК (2 монитора)', cost: 0, defaultX: 65, w: 68, h: 52 },
  { id: 'bed', name: '🛏 Тёмно-синяя кровать', cost: 25, defaultX: 265, w: 80, h: 64 },
  { id: 'guitar', name: '🎸 Красная электрогитара', cost: 20, defaultX: 165, w: 46, h: 62 },
  { id: 'server', name: '🖥 Серверная стойка Агеты', cost: 35, defaultX: 315, w: 40, h: 74 },
  { id: 'amp', name: '🔊 Гитарный комбик', cost: 15, defaultX: 215, w: 36, h: 36 },
  { id: 'rug', name: '🟣 Неоновый кибер-коврик', cost: 15, defaultX: 180, w: 130, h: 28 },
  { id: 'totem', name: '💠 Кристалл-тотем ядра', cost: 30, defaultX: 25, w: 34, h: 56 },
  { id: 'roseholo', name: '🌹 Голограмма тёмной розы', cost: 20, defaultX: 118, w: 32, h: 46 }
];

const PLAYER_TRACKS = [
  { file: 'agetha_full.mp3', title: 'Агета — Полная тема' },
  { file: 'agetha_short.mp3', title: 'Агета — Короткая версия' },
  { file: 'fpe_1.mp3', title: 'Бумажная школа — Трек 1' },
  { file: 'fpe_2.mp3', title: 'Бумажная школа — Трек 2' },
  { file: 'abyss.mp3', title: 'Созданный в Бездне — OST' }
];

const STICKERS = [
  '📌 Записка от Агеты: Не забудь покормить меня Байтами, а то обои перерисую 😈',
  '📌 Агета: Загляни в мою Комнату или сходи в 2D-лес — там спрятаны книги с секретами 📖',
  '📌 Напоминание: Если уйдёшь на 10 часов — я достану пилу 🔪',
  '📌 Секрет: Мисс Циркуль продаст душу за пачку Oreo, а Оливер за кусок мыла 🧼'
];

const BASE_TCG_CARDS = [
  { id: 'claire', name: 'Клэр', world: 'fpe', cost: 1, atk: 2, hp: 2, pic: EXTRA_ART.claire, skill: 'Ловкость: 50% шанс уклониться от первой атаки', evoTo: null },
  { id: 'engel', name: 'Энгель', world: 'fpe', cost: 2, atk: 2, hp: 4, pic: EXTRA_ART.engel, skill: 'Защитник: +1❤️ соседним картам FPE при выходе', evoTo: null },
  { id: 'oliver', name: 'Оливер', world: 'fpe', cost: 2, atk: 3, hp: 2, pic: CHAR_DB['оливер'].normal, skill: 'Мыло: оглушает врага напротив на 1 ход', evoTo: null },
  { id: 'circle', name: 'Мисс Циркуль', world: 'fpe', cost: 4, atk: 4, hp: 5, pic: CHAR_DB['циркуль'].normal, skill: 'Двойка!: наносит +2 урона картам ценой 1–2', evoTo: null },
  { id: 'grace', name: 'Мисс Грейс', world: 'fpe', cost: 5, atk: 5, hp: 6, pic: EXTRA_ART.grace, skill: 'Директор: все карты FPE получают +1⚔️/+1❤️', evoTo: null },
  { id: 'alice', name: 'Алиса', world: 'fpe', cost: 5, atk: 6, hp: 5, pic: CHAR_DB['алис'].angry, skill: 'Запретная дверь: бьёт на 3 урона сразу при выходе', evoTo: null },
  { id: 'zister', name: 'Зистер', world: 'forest', cost: 2, atk: 2, hp: 4, pic: CHAR_DB['зистер'].normal, skill: 'Привал: лечит себя на +1❤️ в конце хода', evoTo: null },
  { id: 'miller', name: 'Миллер', world: 'forest', cost: 3, atk: 4, hp: 3, pic: CHAR_DB['миллер'].angry, skill: 'Ярость: +2⚔️, если он ранен', evoTo: null },
  { id: 'wolf', name: 'Оборотень', world: 'forest', cost: 3, atk: 3, hp: 4, pic: CHAR_DB['оборот'].normal, skill: 'Кровавая луна: +2⚔️, если у тебя меньше 15 HP', evoTo: null },
  { id: 'fen', name: 'Фен', world: 'forest', cost: 4, atk: 5, hp: 4, pic: CHAR_DB['фен'].angry, skill: 'Охотница: +2 урона по слабым целям', evoTo: null },
  { id: 'riko', name: 'Рико', world: 'abyss', cost: 2, atk: 1, hp: 4, pic: EXTRA_ART.riko, skill: 'Свисток: лечит героя на +3 HP при выходе', evoTo: null },
  { id: 'nanachi', name: 'Наначи', world: 'abyss', cost: 2, atk: 2, hp: 3, pic: FANDOM_CHARS[1].pic, skill: 'Благословение: даёт +2❤️ всем картам Бездны', evoTo: null },
  { id: 'reg', name: 'Рег', world: 'abyss', cost: 3, atk: 3, hp: 4, pic: FANDOM_CHARS[3].pic, skill: 'Эволюция через 2 хода в Белого Рега!', evoTo: 'reg_white' },
  { id: 'reg_white', name: 'Белый Рег', world: 'abyss', cost: 6, atk: 7, hp: 7, pic: EXTRA_ART.regWhite, skill: 'Испепелитель: наносит 3 урона ВСЕМ врагам на столе!', isEvo: true, evoTo: null },
  { id: 'bondrewd', name: 'Бондрюд', world: 'abyss', cost: 4, atk: 4, hp: 5, pic: EXTRA_ART.bondrewd, skill: 'Эволюция через 2 хода в Благословлённого!', evoTo: 'bondrewd_evo' },
  { id: 'bondrewd_evo', name: 'Бондрюд (Пух)', world: 'abyss', cost: 6, atk: 6, hp: 8, pic: EXTRA_ART.bondrewdEvo, skill: 'Картриджи: щит от первого удара и +2⚔️', isEvo: true, evoTo: null },
  { id: 'faputa', name: 'Фапута', world: 'abyss', cost: 5, atk: 6, hp: 5, pic: FANDOM_CHARS[2].pic, skill: 'Ярость Пустых: +3 урона вражескому герою', evoTo: null },
    { id: 'uzi', name: 'Узи', world: 'drones', cost: 3, atk: 4, hp: 3, pic: EXTRA_ART.uzi, skill: 'Рельсотрон: бьёт на 4 урона врага напротив при выходе', evoTo: null },
  { id: 'v_drone', name: 'Ви', world: 'drones', cost: 3, atk: 4, hp: 3, pic: EXTRA_ART.vDrone, skill: 'Когти: наносит +1 урон соседним врагам', evoTo: null },
  { id: 'n_butler', name: 'Эн (Дворецкий)', world: 'drones', cost: 2, atk: 2, hp: 3, pic: EXTRA_ART.nButler, skill: 'Эволюция через 2 хода в Демонтажника!', evoTo: 'n_murder' },
  { id: 'n_murder', name: 'Эн (Демонтажник)', world: 'drones', cost: 5, atk: 5, hp: 6, pic: EXTRA_ART.nMurder, skill: 'Крылья и лазер: лечит себя на +2❤️ после атаки', isEvo: true, evoTo: null },
  { id: 'cyn', name: 'Син', world: 'drones', cost: 3, atk: 3, hp: 3, pic: FANDOM_CHARS[0].pic, skill: 'Эволюция через 2 хода в Решателя!', evoTo: 'cyn_solver' },
  { id: 'cyn_solver', name: 'Син: Решатель', world: 'drones', cost: 6, atk: 7, hp: 6, pic: EXTRA_ART.cynSolver, skill: 'Решатель: меняет местами HP и Атаку врага напротив', isEvo: true, evoTo: null },
  { id: 'j_final', name: 'Джей (Финал)', world: 'drones', cost: 4, atk: 4, hp: 5, pic: EXTRA_ART.jFinal, skill: 'Командир: даёт +2⚔️ всем дронам на столе', evoTo: null },
  { id: 'doll', name: 'Долл', world: 'drones', cost: 3, atk: 4, hp: 3, pic: EXTRA_ART.doll, skill: 'Телекинез: наносит 2 урона двум врагам при выходе', evoTo: null },
  { id: 'tessa', name: 'Тесса', world: 'drones', cost: 2, atk: 2, hp: 4, pic: EXTRA_ART.tessa, skill: 'Техник: лечит всех союзных дронов на +2❤️', evoTo: null },
  { id: 'ichigo', name: 'Ичиго', world: 'bleach', cost: 2, atk: 3, hp: 3, pic: EXTRA_ART.ichigo, skill: 'Эволюция через 2 хода в Пустого Ичиго!', evoTo: 'ichigo_hollow' },
  { id: 'ichigo_hollow', name: 'Пустой Ичиго', world: 'bleach', cost: 4, atk: 5, hp: 5, pic: EXTRA_ART.ichigoHollow, skill: 'Серо: бьёт на 3 урона при эволюции! Через 2 хода -> Банкай', isEvo: true, evoTo: 'ichigo_bankai' },
  { id: 'ichigo_bankai', name: 'Банкай Ичиго', world: 'bleach', cost: 6, atk: 8, hp: 7, pic: EXTRA_ART.ichigoBankai, skill: 'Тэнса Зангецу: двойной урон по врагу напротив!', isEvo: true, evoTo: null },
  { id: 'kenpachi', name: 'Кенпачи (Банкай)', world: 'bleach', cost: 5, atk: 6, hp: 6, pic: EXTRA_ART.kenpachi, skill: 'Берсерк: получает +3⚔️, когда ранен', evoTo: null },
  { id: 'ulquiorra', name: 'Улькиорра', world: 'bleach', cost: 3, atk: 3, hp: 4, pic: EXTRA_ART.ulquiorra, skill: 'Эволюция через 2 хода в Сегунда Эспаду!', evoTo: 'ulquiorra_evo' },
  { id: 'ulquiorra_evo', name: 'Улькиорра (Банкай)', world: 'bleach', cost: 6, atk: 7, hp: 7, pic: EXTRA_ART.ulquiorraEvo, skill: 'Ланса дель Релампаго: +2❤️ регенерации каждый ход', isEvo: true, evoTo: null },
  { id: 'rukia', name: 'Рукия', world: 'bleach', cost: 3, atk: 3, hp: 3, pic: EXTRA_ART.rukia, skill: 'Содэ но Сираюки: замораживает врага напротив на 1 ход', evoTo: null },
  { id: 'orihime', name: 'Орихиме', world: 'bleach', cost: 2, atk: 1, hp: 4, pic: EXTRA_ART.orihime, skill: 'Сюн Сюн Рикка: лечит героя на +4 HP и соседей на +1❤️', evoTo: null }
];

const EXTRA_ANIME_CARDS = [
  { id: 'naruto', name: 'Наруто', world: 'naruto', cost: 3, atk: 3, hp: 4, pic: EXTRA_ART.naruto, skill: 'Эволюция через 2 хода в Режим Бариона!', evoTo: 'naruto_baryon' },
  { id: 'naruto_baryon', name: 'Наруто (Барион)', world: 'naruto', cost: 6, atk: 8, hp: 7, pic: EXTRA_ART.narutoBaryon, skill: 'Режим Бариона: сжигает 2 HP вражеского героя каждый ход!', isEvo: true, evoTo: null },
  { id: 'sasuke', name: 'Саске (Риннеган)', world: 'naruto', cost: 5, atk: 6, hp: 5, pic: EXTRA_ART.sasuke, skill: 'Чидори: игнорирует щиты и уклонение, +2 урона при выходе', evoTo: null },
  { id: 'itachi', name: 'Итачи', world: 'naruto', cost: 4, atk: 4, hp: 4, pic: EXTRA_ART.itachi, skill: 'Цукуёми: снижает атаку врага напротив до 1', evoTo: null },
  { id: 'pikachu', name: 'Пикачу', world: 'pokemon', cost: 2, atk: 3, hp: 2, pic: EXTRA_ART.pikachu, skill: 'Удар молнии: наносит 3 урона врагу напротив при выходе', evoTo: null },
  { id: 'zoro', name: 'Зоро (Асура)', world: 'onepiece', cost: 5, atk: 6, hp: 5, pic: EXTRA_ART.zoroFinal, skill: 'Три меча: наносит 2 урона всем соседним слотам врага', evoTo: null },
  { id: 'killua', name: 'Киллуа', world: 'hxh', cost: 3, atk: 4, hp: 3, pic: EXTRA_ART.killua, skill: 'Скорость Бога: наносит 2 урона сразу при выходе на поле', evoTo: null }
];

const TD_UNITS = {
  miner:  { name: 'Агета-Майнер', cost: 40, hp: 60, dmg: 0, rate: 180, color: '#00f0ff', pic: AVATARS.chibi },
  edward: { name: 'Эдвард', cost: 60, hp: 80, dmg: 14, rate: 55, color: '#ffd60a', pic: CHAR_DB['эдвард'].normal },
  oliver: { name: 'Мыло Оливера', cost: 50, hp: 110, dmg: 6, rate: 45, color: '#3a86ff', pic: CHAR_DB['оливер'].normal },
  fen:    { name: 'Фен (Ближний)', cost: 80, hp: 220, dmg: 26, rate: 35, color: '#ff4d94', pic: CHAR_DB['фен'].angry },
  reg:    { name: 'Рег (Лазер)', cost: 120, hp: 100, dmg: 38, rate: 85, color: '#00e676', pic: EXTRA_ART.regWhite },
  uzi:    { name: 'Узи (Рельса)', cost: 150, hp: 90, dmg: 75, rate: 120, color: '#b5179e', pic: EXTRA_ART.uzi }
};
