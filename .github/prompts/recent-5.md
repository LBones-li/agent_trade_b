# 最近 5 条对话与操作（动态窗口）

> 规则：每次新增 1 条，超过 5 条时删除最旧 1 条，仅保留最近 5 条。
> 单条定义：一次对话 + 对应操作（代码/配置/文档/命令）= 1 条。

## Entry-001 (2026-05-21)
- **对话**: Review Skill 代码审查 + 测试补充
- **操作**:
  - 修复测试环境（conftest.py 强制 SQLite）
  - 新增 AuthService 单元测试（6个用例）
  - 前端代码审查：修复 P0 问题（重复toast/字段名/DTO污染）
  - 更新项目进度文档 + todos
- **文件**: backend/tests/conftest.py, test_services.py, frontend/src/api/index.ts, types/*.ts, views/*.tsx
