============================================
 Agent聘 - 基于LLM Agent的简历优化与模拟面试系统
============================================

一、环境要求
-----------
- Python 3.9+
- Node.js 18+
- 智谱 AI API Key（免费注册获取 https://open.bigmodel.cn）
  或任意兼容 OpenAI Chat Completions 接口的 API


二、快速开始
-----------

1. 获取 API Key
   打开 https://open.bigmodel.cn 注册账号，在"API Keys"页面创建一个 Key。

2. 填入 API Key
   用记事本打开 agentpin/backend/.env，将第一行改为：
   LLM_API_KEY=你的key

   如需切换其他模型（DeepSeek / OpenAI / Claude 等），修改 .env 中的
   LLM_API_BASE 和 LLM_MODEL 即可。

3. 安装后端依赖
   cd agentpin/backend
   pip install -r requirements.txt

4. 安装前端依赖
   cd agentpin/frontend
   npm install

5. 启动后端（终端1）
   cd agentpin/backend
   python -m uvicorn main:app --port 8000

6. 启动前端（终端2，另开一个终端）
   cd agentpin/frontend
   npm run dev

7. 打开浏览器访问
   http://localhost:3000


三、使用说明
-----------

【简历优化】
- 点击"简历优化"页面
- 上传 PDF / Word 格式的简历文件
- 点击"开始 AI 诊断分析"
- 查看诊断报告和优化版简历
- 点击"导出 PDF"下载优化后的简历

【模拟面试】
- 点击"模拟面试"页面
- 粘贴岗位 JD 文本（或上传 JD 文件）
- 可选：上传个人简历（用于AI出更精准的追问）
- 选择题量（3-15道）
- 点击"生成面试题"
- 逐题作答（纯文字输入）
- 全部答完后点击"提交评分"
- 查看逐题点评和综合评分报告

【自定义模型】
- 点击右上角模型设置按钮
- 切换到"自定义 API Key"模式
- 填入模型名称、API Base URL 和 API Key
- 点击确认即可使用你自己的模型


四、生产部署
-----------

部署到服务器时，只需部署 frontend/dist/ 静态文件 + backend/ 后端服务。
前端构建产物已包含在仓库中（dist/ 目录）。

后端启动（生产环境建议使用 gunicorn）：
  cd backend
  gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app

前端部署到 Nginx 或任意静态文件服务器：
  将 frontend/dist/ 目录指向 Web 服务器根目录
  反向代理 /api/* 到后端端口 8000


五、常见问题
-----------

Q: 启动前端报 "vite不是内部命令"？
A: 先运行 npm install

Q: AI分析失败？
A: 检查 backend/.env 里的 API Key 是否正确，确认账户余额充足

Q: PDF导出是乱码？
A: Windows 系统自带中文字体，一般不会乱码。如遇到问题请联系我们

Q: 端口被占用？
A: 改启动命令的端口号，如 --port 8001。前端端口在 vite.config.ts 里改


六、技术栈
-----------
前端：React + TypeScript + Tailwind CSS + Vite
后端：Python FastAPI
AI：  智谱 GLM API（可通过 .env 切换为 DeepSeek / OpenAI / Claude 等）


七、联系与反馈
-------------
如有问题或建议，请联系项目团队。
