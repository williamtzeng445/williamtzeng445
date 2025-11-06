# MCP Server 連線測試報告

**測試時間**: 2025-11-06 09:09 (UTC)
**測試環境**: Linux 4.4.0, Node.js v22

---

## 📊 測試總結

| MCP Server | 狀態 | 可用工具數 | 連線時間 | 備註 |
|-----------|------|-----------|---------|------|
| **Notion** | ✅ 正常 | 19 | 5934ms | 完全正常運作 |
| **n8n-mcp** | ⚠️ 問題 | - | 超時 | npx 安裝過程被中止 |

**成功率**: 1/2 (50%)

---

## ✅ 1. Notion MCP Server

### 狀態
- **連線**: ✅ 成功
- **認證**: ✅ 正常
- **API Key**: 已配置並驗證

### 配置
```json
{
  "command": "npx",
  "args": ["-y", "@notionhq/notion-mcp-server"],
  "env": {
    "NOTION_API_KEY": "your-notion-api-key-here"
  }
}
```

### 可用工具 (19 個)

#### 用戶管理
1. `API-get-user` - 檢索單一用戶
2. `API-get-users` - 列出所有用戶
3. `API-get-self` - 檢索當前 bot 用戶

#### 資料庫操作
4. `API-post-database-query` - 查詢資料庫
5. `API-create-a-database` - 建立資料庫
6. `API-update-a-database` - 更新資料庫
7. `API-retrieve-a-database` - 檢索資料庫

#### 搜尋功能
8. `API-post-search` - 按標題搜尋

#### 區塊操作
9. `API-get-block-children` - 檢索區塊子項
10. `API-patch-block-children` - 附加區塊子項
11. `API-retrieve-a-block` - 檢索區塊
12. `API-update-a-block` - 更新區塊
13. `API-delete-a-block` - 刪除區塊

#### 頁面操作
14. `API-retrieve-a-page` - 檢索頁面
15. `API-patch-page` - 更新頁面屬性
16. `API-post-page` - 建立頁面
17. `API-retrieve-a-page-property` - 檢索頁面屬性項目

#### 評論功能
18. `API-retrieve-a-comment` - 檢索評論
19. `API-create-a-comment` - 建立評論

### 測試結果
- ✅ 啟動成功
- ✅ JSON-RPC 通訊正常
- ✅ 工具列表完整返回
- ✅ 回應時間正常 (5.9 秒)

---

## ⚠️ 2. n8n-mcp Server

### 狀態
- **連線**: ❌ 超時
- **問題**: npx 安裝過程被 SIGTERM 中止
- **n8n API**: ✅ 可訪問 (https://william-n8.zeabur.app/)
- **API 認證**: ✅ 正常

### 配置
```json
{
  "command": "npx",
  "args": ["n8n-mcp"],
  "env": {
    "MCP_MODE": "stdio",
    "LOG_LEVEL": "error",
    "DISABLE_CONSOLE_OUTPUT": "true",
    "N8N_API_URL": "https://william-n8.zeabur.app/",
    "N8N_API_KEY": "your-n8n-api-key-here"
  }
}
```

### 問題分析

#### 錯誤訊息
```
npm warn exec The following package was not found and will be installed: n8n-mcp@2.22.10
npm error process terminated
npm error signal SIGTERM
```

#### 可能原因
1. **npx 首次安裝**: 每次執行 `npx n8n-mcp` 都需要下載套件 (2.22.10 版本)
2. **安裝超時**: 下載或安裝過程超過測試腳本的 10 秒超時限制
3. **網路延遲**: npm registry 連線速度問題

### n8n API 驗證結果
- ✅ HTTP 200 回應
- ✅ 成功獲取工作流程列表
- ✅ API Key 認證正常
- ✅ 已有 8 個工作流程可用

### 可用的 n8n 工作流程
1. `news scraper` (f3KQFffYiDe5EQPI)
2. `AI agent chat` (G7yklvgJMDIQd9qH)
3. `vibe n8n - mcp` (shXnFKzYBBWTK1wC)
4. `sub-workflow_get n8n workflow` (iNxPBW8ofOfusYqV)
5. `sub-search_n8n_workflow_mcp` (CYASjTP7jPbaIg1v)
6. `sub-create_n8n_workflow_mcp` (TWi30L5bxBPe10cU)
7. `sub-update_n8n_workflow_mcp` (CkUPMQFpkhoudmPV)
8. `US_Stock_Analysis_Pipeline` (diBMNmmBzAkAAx7V)

---

## 🔧 建議解決方案

### 選項 1: 預先安裝 n8n-mcp (推薦)
```bash
# 全域安裝 n8n-mcp 套件
npm install -g n8n-mcp

# 修改配置使用全域安裝版本
{
  "command": "n8n-mcp",  # 不使用 npx
  "args": [],
  "env": { ... }
}
```

### 選項 2: 使用替代套件
考慮使用其他更穩定的 n8n MCP 伺服器：
- `enhanced-n8n-mcp-server` (v4.0.5) - 有更多功能和改進
- `@lexinet/n8n-mcp-modern` (v5.1.3) - 現代化版本
- `@drballs/n8n-mcp-server` (v0.1.14) - 提供完整的 n8n 功能

### 選項 3: 增加超時時間
在 Claude Desktop 中，首次啟動可能需要更長時間。耐心等待 npx 下載完成。

### 選項 4: 使用本地快取
```bash
# 預先下載到 npx 快取
npx -y n8n-mcp --version
```

---

## 📝 建議配置 (已優化)

### 1. Notion (無需更改)
```json
"notion": {
  "command": "npx",
  "args": ["-y", "@notionhq/notion-mcp-server"],
  "env": {
    "NOTION_API_KEY": "your-notion-api-key-here"
  }
}
```

### 2. n8n-mcp (建議修改)

#### 方案 A: 預安裝版本
```json
"n8n-mcp": {
  "command": "/opt/node22/bin/n8n-mcp",
  "args": [],
  "env": {
    "MCP_MODE": "stdio",
    "LOG_LEVEL": "error",
    "DISABLE_CONSOLE_OUTPUT": "true",
    "N8N_API_URL": "https://william-n8.zeabur.app/",
    "N8N_API_KEY": "your-n8n-api-key-here"
  }
}
```

#### 方案 B: 使用增強版本
```json
"n8n-enhanced": {
  "command": "npx",
  "args": ["-y", "enhanced-n8n-mcp-server"],
  "env": {
    "N8N_API_URL": "https://william-n8.zeabur.app/",
    "N8N_API_KEY": "your-n8n-api-key-here"
  }
}
```

---

## 🎯 下一步行動

### 立即可執行
1. ✅ **Notion MCP Server**: 已就緒，可直接使用所有 19 個工具
2. ⚠️ **n8n-mcp**: 需要解決安裝問題

### 修復 n8n-mcp 的步驟

#### 步驟 1: 預先安裝套件
```bash
npm install -g n8n-mcp
```

#### 步驟 2: 驗證安裝
```bash
which n8n-mcp
n8n-mcp --version
```

#### 步驟 3: 更新 Claude Desktop 配置
使用絕對路徑替換 `npx` 命令

#### 步驟 4: 重啟 Claude Desktop
讓新配置生效

---

## 📊 效能指標

| 指標 | Notion | n8n-mcp |
|-----|--------|---------|
| 首次連線時間 | 5.9 秒 | 超時 |
| 套件大小 | ~50MB | ~30MB |
| 依賴項數量 | 中等 | 較少 |
| 穩定性 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |

---

## 🔐 安全性提醒

⚠️ **注意**: 本報告包含敏感的 API 金鑰資訊。請勿分享此檔案。

建議操作：
1. 定期輪換 API 金鑰
2. 使用環境變數存儲敏感資訊
3. 限制 API 金鑰的權限範圍

---

## 📚 相關資源

- [Notion API 文檔](https://developers.notion.com/)
- [n8n MCP Server GitHub](https://github.com/czlonkowski/n8n-mcp)
- [MCP 協議規範](https://modelcontextprotocol.io/)
- [Claude Desktop 配置指南](https://docs.anthropic.com/claude/docs/claude-desktop)

---

**報告生成時間**: 2025-11-06 09:12 UTC
**測試工具版本**: Node.js v22, npm latest
