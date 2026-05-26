"""
E2E API tests - Workflow CRUD flow
"""
import pytest
from tests.e2e.utils.constants import TEST_WORKFLOW


class TestWorkflowCRUD:
    """Workflow lifecycle: create -> read -> update -> delete"""

    def test_create_workflow(self, authed_client):
        resp = authed_client.post("/api/v1/workflows", json=TEST_WORKFLOW)
        assert resp.status_code in (200, 201)
        data = resp.json()
        pytest.stash = getattr(pytest, 'stash', {})
        pytest.stash['workflow_id'] = data.get("id")

    def test_list_workflows(self, authed_client):
        resp = authed_client.get("/api/v1/workflows")
        assert resp.status_code == 200

    def test_get_workflow(self, authed_client):
        workflow_id = getattr(pytest, 'stash', {}).get('workflow_id')
        if not workflow_id:
            pytest.skip("No workflow created")
        resp = authed_client.get(f"/api/v1/workflows/{workflow_id}")
        assert resp.status_code == 200

    def test_update_workflow(self, authed_client):
        workflow_id = getattr(pytest, 'stash', {}).get('workflow_id')
        if not workflow_id:
            pytest.skip("No workflow created")
        resp = authed_client.put(
            f"/api/v1/workflows/{workflow_id}",
            json={"name": "Updated Workflow"},
        )
        assert resp.status_code == 200

    def test_delete_workflow(self, authed_client):
        workflow_id = getattr(pytest, 'stash', {}).get('workflow_id')
        if not workflow_id:
            pytest.skip("No workflow created")
        resp = authed_client.delete(f"/api/v1/workflows/{workflow_id}")
        assert resp.status_code in (200, 204)
