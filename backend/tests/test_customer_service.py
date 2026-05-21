"""
CustomerService 单元测试
"""
import pytest
from unittest.mock import MagicMock, call


class TestCustomerService:
    """客户服务测试"""

    # ============ list_customers ============

    def test_list_customers_default_pagination(self):
        from app.services.customer_service import CustomerService

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.count.return_value = 0
        mock_query.offset.return_value.limit.return_value.all.return_value = []
        db.query.return_value = mock_query

        result = CustomerService.list_customers(db)

        assert result["total"] == 0
        assert result["items"] == []
        assert result["page"] == 1
        assert result["page_size"] == 20

    def test_list_customers_with_pagination(self):
        from app.services.customer_service import CustomerService

        mock_customer = MagicMock()
        db = MagicMock()
        mock_query = MagicMock()
        mock_query.count.return_value = 1
        mock_query.offset.return_value.limit.return_value.all.return_value = [mock_customer]
        db.query.return_value = mock_query

        result = CustomerService.list_customers(db, page=2, page_size=10)

        assert result["page"] == 2
        assert result["page_size"] == 10
        mock_query.offset.assert_called_once_with(10)

    def test_list_customers_filter_by_platform(self):
        from app.services.customer_service import CustomerService
        from app.models.customer import Customer

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.count.return_value = 0
        mock_query.offset.return_value.limit.return_value.all.return_value = []
        db.query.return_value = mock_query

        CustomerService.list_customers(db, platform="instagram")

        mock_query.filter.assert_called_once()

    def test_list_customers_filter_by_status(self):
        from app.services.customer_service import CustomerService

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.count.return_value = 0
        mock_query.offset.return_value.limit.return_value.all.return_value = []
        db.query.return_value = mock_query

        CustomerService.list_customers(db, status="new")

        mock_query.filter.assert_called_once()

    def test_list_customers_filter_by_country(self):
        from app.services.customer_service import CustomerService

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.count.return_value = 0
        mock_query.offset.return_value.limit.return_value.all.return_value = []
        db.query.return_value = mock_query

        CustomerService.list_customers(db, country="US")

        mock_query.filter.assert_called_once()

    def test_list_customers_search(self):
        from app.services.customer_service import CustomerService

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.count.return_value = 0
        mock_query.offset.return_value.limit.return_value.all.return_value = []
        db.query.return_value = mock_query

        CustomerService.list_customers(db, search="test")

        mock_query.filter.assert_called_once()

    def test_list_customers_combined_filters(self):
        from app.services.customer_service import CustomerService

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.count.return_value = 0
        mock_query.offset.return_value.limit.return_value.all.return_value = []
        # filter returns self to support chaining
        mock_query.filter.return_value = mock_query
        db.query.return_value = mock_query

        CustomerService.list_customers(db, platform="instagram", status="new", country="US", search="test")

        assert mock_query.filter.call_count == 4

    # ============ get_customer ============

    def test_get_customer_success(self):
        from app.services.customer_service import CustomerService

        mock_customer = MagicMock()
        mock_customer.id = 1
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_customer

        result = CustomerService.get_customer(db, 1)

        assert result.id == 1

    def test_get_customer_not_found(self):
        from app.services.customer_service import CustomerService
        from app.core.exceptions import NotFoundException

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        with pytest.raises(NotFoundException, match="Customer"):
            CustomerService.get_customer(db, 999)

    # ============ create_customer ============

    def test_create_customer_success(self):
        from app.services.customer_service import CustomerService

        db = MagicMock()
        data = {
            "username": "testuser",
            "platform": "instagram",
            "email": "test@example.com",
            "country": "US",
        }

        result = CustomerService.create_customer(db, data)

        db.add.assert_called_once()
        db.commit.assert_called_once()
        db.refresh.assert_called_once()

    def test_create_customer_minimal_data(self):
        from app.services.customer_service import CustomerService

        db = MagicMock()
        data = {"username": "minimal"}

        result = CustomerService.create_customer(db, data)

        db.add.assert_called_once()
        db.commit.assert_called_once()

    # ============ update_customer ============

    def test_update_customer_success(self):
        from app.services.customer_service import CustomerService

        mock_customer = MagicMock()
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_customer

        data = {"email": "updated@example.com", "status": "contacted"}
        result = CustomerService.update_customer(db, 1, data)

        db.commit.assert_called_once()
        db.refresh.assert_called_once()

    def test_update_customer_not_found(self):
        from app.services.customer_service import CustomerService
        from app.core.exceptions import NotFoundException

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        with pytest.raises(NotFoundException, match="Customer"):
            CustomerService.update_customer(db, 999, {"email": "new@test.com"})

    def test_update_customer_skip_none_values(self):
        from app.services.customer_service import CustomerService

        mock_customer = MagicMock()
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_customer

        data = {"email": "new@test.com", "phone": None}
        CustomerService.update_customer(db, 1, data)

        db.commit.assert_called_once()

    # ============ delete_customer ============

    def test_delete_customer_success(self):
        from app.services.customer_service import CustomerService

        mock_customer = MagicMock()
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_customer

        CustomerService.delete_customer(db, 1)

        db.delete.assert_called_once_with(mock_customer)
        db.commit.assert_called_once()

    def test_delete_customer_not_found(self):
        from app.services.customer_service import CustomerService
        from app.core.exceptions import NotFoundException

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        with pytest.raises(NotFoundException, match="Customer"):
            CustomerService.delete_customer(db, 999)
