"""
Test constants and configuration
"""
import os

BASE_URL = os.getenv("E2E_BASE_URL", "http://localhost:8000")
FRONTEND_URL = os.getenv("E2E_FRONTEND_URL", "http://localhost:3000")

TEST_ADMIN = {
    "username": "admin",
    "password": "Admin123!",
}

TEST_CUSTOMER = {
    "username": "testcorp",
    "platform": "email",
    "email": "test@testcorp.com",
    "company_name": "Test Corp Ltd",
    "country": "US",
}

TEST_WORKFLOW = {
    "name": "Test Workflow",
    "description": "E2E test workflow",
}
