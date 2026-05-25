#!/usr/bin/env python3
"""
Create Admin User Script

Usage:
    python scripts/create_admin.py --username admin --email admin@example.com --password <YOUR_STRONG_PASSWORD>
"""
import sys
import os
import argparse
import getpass

# Add backend directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db import SessionLocal, init_db
from app.api.v1.auth import get_password_hash
from app.models.database import User

def create_admin_user(username, email, password):
    init_db()
    db = SessionLocal()
    try:
        # Check if user exists
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"User with email {email} already exists.")
            return

        admin = User(
            username=username,
            email=email,
            hashed_password=get_password_hash(password),
            is_superuser=True
        )
        db.add(admin)
        db.commit()
        print(f"Admin user created successfully!")
        print(f"Username: {username}")
        print(f"Email: {email}")
    except Exception as e:
        print(f"Error creating user: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Create Admin User")
    parser.add_argument("--username", default="admin", help="Admin username")
    parser.add_argument("--email", default="admin@example.com", help="Admin email")
    parser.add_argument("--password", help="Admin password (will prompt if not provided)")

    args = parser.parse_args()

    password = args.password
    if not password:
        password = getpass.getpass("Enter admin password: ")
        confirm = getpass.getpass("Confirm password: ")
        if password != confirm:
            print("Passwords do not match.")
            sys.exit(1)

    if len(password) < 8:
        print("Password must be at least 8 characters.")
        sys.exit(1)

    create_admin_user(args.username, args.email, password)
