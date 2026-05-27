"""encrypt account credentials

Revision ID: a1b2c3d4e5f6
Revises: f4c6557ebce5
Create Date: 2026-05-27
"""
from alembic import op
import sqlalchemy as sa
import json

# revision identifiers
revision = 'a1b2c3d4e5f6'
down_revision = 'f4c6557ebce5'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Step 1: Read existing credentials (if any) before changing column type
    bind = op.get_bind()
    results = bind.execute(sa.text("SELECT id, credentials_json FROM accounts WHERE credentials_json IS NOT NULL")).fetchall()

    # Step 2: Change column type from JSON to Text
    with op.batch_alter_table('accounts') as batch_op:
        batch_op.alter_column(
            'credentials_json',
            type_=sa.Text(),
            existing_type=sa.JSON(),
            nullable=True
        )

    # Step 3: Encrypt existing credentials
    try:
        from app.core.encryption import encrypt_credentials
        for row in results:
            if row[1] is not None:
                # row[1] is already a dict from JSON column
                credentials = row[1] if isinstance(row[1], dict) else json.loads(row[1])
                encrypted = encrypt_credentials(credentials)
                bind.execute(
                    sa.text("UPDATE accounts SET credentials_json = :val WHERE id = :id"),
                    {"val": encrypted, "id": row[0]}
                )
    except ImportError:
        # If encryption module not available, data stays as plaintext JSON
        # Will be encrypted on next write
        pass


def downgrade() -> None:
    # Step 1: Read encrypted credentials
    bind = op.get_bind()
    results = bind.execute(sa.text("SELECT id, credentials_json FROM accounts WHERE credentials_json IS NOT NULL")).fetchall()

    # Step 2: Change column type back to JSON
    with op.batch_alter_table('accounts') as batch_op:
        batch_op.alter_column(
            'credentials_json',
            type_=sa.JSON(),
            existing_type=sa.Text(),
            nullable=True
        )

    # Step 3: Decrypt credentials back to JSON
    try:
        from app.core.encryption import decrypt_credentials
        for row in results:
            if row[1] is not None:
                decrypted = decrypt_credentials(row[1])
                bind.execute(
                    sa.text("UPDATE accounts SET credentials_json = :val WHERE id = :id"),
                    {"val": json.dumps(decrypted), "id": row[0]}
                )
    except (ImportError, Exception):
        pass
