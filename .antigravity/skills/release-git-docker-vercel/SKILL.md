---
name: release-git-docker-vercel
description: >-
  End-to-end release runbook for XP English / XP Voca: verify build/tests,
  create a Vietnamese Git commit and push to GitHub origin/main, build and push
  versioned Docker Hub images (vuminhcoder/xp-english), deploy to Vercel
  production (xpenglishvoca.vercel.app), and verify live health endpoints.
  Use when the user asks to push, commit, release, or deploy to Git, Docker,
  and/or Vercel.
---

# Quy Trình Phát Hành Git + Docker + Vercel

Áp dụng khi người dùng yêu cầu commit, push Git, đóng gói/đẩy Docker và/hoặc deploy Vercel Production.

## 1. Kiểm Tra Trước Phát Hành (Pre-Release Gate)
1. Trong PowerShell, luôn bọc đường dẫn chứa dấu ngoặc như `'app/(dashboard)/...'` trong nháy đơn `'...'`.
2. Chạy kiểm tra tối thiểu cho vùng vừa sửa (hoặc dùng `/verify-release`):
   - `npx tsc --noEmit` (bắt buộc 0 lỗi)
   - `npx eslint <các-file-sửa>` (bắt buộc 0 error)
   - `npx vitest run <các-suite-liên-quan>`
3. Nếu có sửa `prisma/schema.prisma`, đồng bộ Neon DB trước khi deploy:
   - `npx prisma db push`
   - *(Lưu ý Windows: nếu server `node` đang chạy nền, `prisma generate` có thể báo `EPERM` khóa `query_engine-windows.dll.node`; kiểu TS vẫn cập nhật, nhưng Vercel remote build & Docker Linux build không bị ảnh hưởng).*

## 2. Commit Tiếng Việt & Push GitHub (`origin/main`)
1. Kiểm tra `git status --short` và `git log -n 5 --oneline`. Không stage file bí mật (`.env`, `.env.local`).
2. **Bắt buộc viết commit message bằng tiếng Việt** (VD: `feat(myvideo): hoàn thiện lưu trữ DB và đồng bộ phụ đề thời gian thực` hoặc tiêu đề tiếng Việt thuần).
3. Chạy `git push origin main`.
   - **Khắc phục lỗi mạng Windows IPv6 (`Failed to connect to github.com port 443`):** thử lại với `git push -4 origin main`; kiểm tra `git remote -v` (`https://github.com/vuminh-coder/XPEnglishXPVoca.git`) và cấu hình proxy nếu vẫn nghẽn.

## 3. Build, Gắn Tag Tuần Tự & Push Docker (`vuminhcoder/xp-english`)
1. Xem tag lớn nhất hiện có để tăng tuần tự `:v<N+1>`:
   ```powershell
   docker images vuminhcoder/xp-english --format "{{.Repository}}:{{.Tag}} ({{.CreatedSince}})"
   ```
2. Kiểm tra Docker Hub credential sẵn sàng (`~/.docker/config.json` -> `credsStore: desktop`) và tránh rò secret qua `.dockerignore`.
3. Build multi-tag (`latest` và `v<N+1>`, `Dockerfile` tự chạy `npx prisma generate && npx next build --webpack`):
   ```powershell
   docker build -t vuminhcoder/xp-english:latest -t vuminhcoder/xp-english:v<N+1> .
   ```
4. Đẩy cả 2 tag lên Docker Hub:
   ```powershell
   docker push vuminhcoder/xp-english:latest
   docker push vuminhcoder/xp-english:v<N+1>
   ```
5. *(Nếu đang chạy container `xp-english-web` cục bộ ở cổng `3000`)* cập nhật lại container bằng `docker compose up -d` và xác nhận `GET http://127.0.0.1:3000/api/health/ping` trả `200 OK`.

## 4. Deploy Vercel Production (`vuminh-coder/xp-english-xp-voca`)
1. Kiểm tra project đang liên kết (không tự ý ghi đè `.vercel/project.json`):
   ```powershell
   vercel project inspect --non-interactive
   ```
2. **Ưu tiên IPv4 DNS trên Windows** để tránh lỗi `AggregateError [ETIMEDOUT]` của Node khi deploy từ CLI, và dùng **remote build** (tránh `vercel --prebuilt` từ Windows làm lệch Prisma engine binary với Linux):
   ```powershell
   $env:NODE_OPTIONS="--dns-result-order=ipv4first"
   npx vercel --prod --yes
   ```
3. Kiểm tra sau deploy:
   - `GET https://xpenglishvoca.vercel.app/api/health/ping` -> phải trả HTTP `200` (`"healthy": true`)
   - `vercel logs <deployment-url> --query level:error --since 15m` -> xác nhận sạch lỗi runtime.

## 5. Đối Chiếu Trước Khi Báo Cáo
- Ghi rõ bằng tiếng Việt: mã commit SHA + thông điệp commit, Docker tags + digest vừa push, URL Vercel Production + trạng thái `Ready`, và kết quả health-check thực tế đã chạy.
