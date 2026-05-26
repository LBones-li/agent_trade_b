"""
E2E API tests - Authentication flow
"""
import pytest


class TestAuth:
    """Auth API endpoint tests"""

    def test_login_success(self, api_client):
        """Valid credentials return token"""
        resp = api_client.post("/api/v1/auth/login/json", json={
            "username": "admin",
            "password": "Admin123!",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert "access_token" in data or "token" in data

    def test_login_wrong_password(self, api_client):
        """Invalid password returns 401"""
        resp = api_client.post("/api/v1/auth/login/json", json={
            "username": "admin",
            "password": "WrongPass123",
        })
        assert resp.status_code == 401

    def test_login_nonexistent_user(self, api_client):
        """Nonexistent user returns 401"""
        resp = api_client.post("/api/v1/auth/login/json", json={
            "username": "nobody",
            "password": "whatever",
        })
        assert resp.status_code in (401, 404)

    def test_protected_endpoint_without_token(self, api_client):
        """Protected endpoint rejects unauthenticated request"""
        api_client.clear_auth()
        resp = api_client.get("/api/v1/workflows")
        assert resp.status_code == 401

    def test_protected_endpoint_with_token(self, authed_client):
        """Protected endpoint accepts authenticated request"""
        resp = authed_client.get("/api/v1/workflows")
        assert resp.status_code == 200
