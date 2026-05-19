"""
基础健康检查测试
"""


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"


def test_root(client):
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "Trade AI Agent" in data["message"]
