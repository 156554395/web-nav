#!/bin/bash
# 启动后端和前端开发服务器
echo "🚀 Starting Web Nav..."
echo "📦 Backend: http://localhost:3000"
echo "🎨 Frontend: http://localhost:5173"
echo ""
echo "🔐 Default admin: admin / admin123"

cd "$(dirname "$0")/server" && node --watch index.js &
BACK_PID=$!
cd "$(dirname "$0")/client" && npx vite &
FRONT_PID=$!

trap "kill $BACK_PID $FRONT_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
