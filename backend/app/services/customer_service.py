"""
客户服务层
"""
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.customer import Customer
from app.core.exceptions import NotFoundException


class CustomerService:
    @staticmethod
    def list_customers(
        db: Session,
        page: int = 1,
        page_size: int = 20,
        platform: str = None,
        status: str = None,
        country: str = None,
        search: str = None,
    ) -> dict:
        query = db.query(Customer)
        if platform:
            query = query.filter(Customer.platform == platform)
        if status:
            query = query.filter(Customer.status == status)
        if country:
            query = query.filter(Customer.country == country)
        if search:
            escaped = search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
            query = query.filter(or_(
                Customer.username.ilike(f"%{escaped}%", escape="\\"),
                Customer.email.ilike(f"%{escaped}%", escape="\\"),
                Customer.company_name.ilike(f"%{escaped}%", escape="\\"),
            ))

        total = query.count()
        items = query.offset((page - 1) * page_size).limit(page_size).all()
        return {"items": items, "total": total, "page": page, "page_size": page_size}

    @staticmethod
    def get_customer(db: Session, customer_id: int) -> Customer:
        customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if not customer:
            raise NotFoundException("Customer", customer_id)
        return customer

    @staticmethod
    def create_customer(db: Session, data: dict) -> Customer:
        customer = Customer(**data)
        db.add(customer)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(customer)
        return customer

    @staticmethod
    def update_customer(db: Session, customer_id: int, data: dict) -> Customer:
        customer = CustomerService.get_customer(db, customer_id)
        for key, value in data.items():
            if value is not None:
                setattr(customer, key, value)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(customer)
        return customer

    @staticmethod
    def delete_customer(db: Session, customer_id: int):
        customer = CustomerService.get_customer(db, customer_id)
        db.delete(customer)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
