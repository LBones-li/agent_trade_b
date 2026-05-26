"""
WorkflowEngine 单元测试
"""
import asyncio
import pytest
from unittest.mock import MagicMock

from app.core.workflow_engine import (
    WorkflowEngine,
    WorkflowDefinition,
    WorkflowExecution,
    StepDefinition,
    StepCondition,
    Transition,
    ExecutionStatus,
)
from app.core.skill_base import BaseSkill, SkillRegistry
from app.core.context import ExecutionContext


# ============ Mock Skills ============

class SuccessSkill(BaseSkill):
    name = "test_success"
    display_name = "Test Success"
    description = "Always succeeds"
    category = "test"
    timeout = 10

    async def execute(self, context):
        return {"result": "ok"}


class FailSkill(BaseSkill):
    name = "test_fail"
    display_name = "Test Fail"
    description = "Always fails"
    category = "test"
    timeout = 10

    async def execute(self, context):
        raise RuntimeError("Skill execution failed")


class SlowSkill(BaseSkill):
    name = "test_slow"
    display_name = "Test Slow"
    description = "Times out"
    category = "test"
    timeout = 1

    async def execute(self, context):
        await asyncio.sleep(10)
        return {"result": "slow"}


class ConditionalSkill(BaseSkill):
    name = "test_conditional"
    display_name = "Test Conditional"
    description = "Returns different results based on input"
    category = "test"
    timeout = 10

    async def execute(self, context):
        value = context.get_state("choice", "a")
        return {"result": value}


class CountingSkill(BaseSkill):
    name = "test_counting"
    display_name = "Test Counting"
    description = "Counts invocations"
    category = "test"
    timeout = 10
    retry_count = 0  # Disable BaseSkill retry so engine handles retries
    call_count = 0

    async def execute(self, context):
        CountingSkill.call_count += 1
        if CountingSkill.call_count <= 2:
            raise RuntimeError(f"Fail #{CountingSkill.call_count}")
        return {"result": "ok", "attempts": CountingSkill.call_count}


# ============ Fixtures ============

@pytest.fixture(autouse=True)
def register_skills():
    """Register mock skills for tests"""
    SkillRegistry._skills = {}
    SkillRegistry.register(SuccessSkill)
    SkillRegistry.register(FailSkill)
    SkillRegistry.register(SlowSkill)
    SkillRegistry.register(ConditionalSkill)
    SkillRegistry.register(CountingSkill)
    yield
    SkillRegistry._skills = {}


@pytest.fixture
def engine():
    return WorkflowEngine()


def make_definition(steps=None, transitions=None, **kwargs):
    """Helper to create a WorkflowDefinition"""
    return WorkflowDefinition(
        name=kwargs.get("name", "test-workflow"),
        description=kwargs.get("description", "Test workflow"),
        steps=steps or [],
        transitions=transitions or [],
        variables=kwargs.get("variables", {}),
    )


async def collect_events(engine, definition, state=None):
    """Helper to collect all events from execute()"""
    events = []
    async for event in engine.execute(
        definition, state or {"user_id": 1, "input_data": {}, "shared_state": {}}, "exec-1"
    ):
        events.append(event)
    return events


# ============ Validation Tests ============

class TestValidateDefinition:
    def test_valid_definition(self, engine):
        definition = make_definition(
            steps=[StepDefinition(name="step1", skill_name="test_success")]
        )
        errors = engine.validate_definition(definition)
        assert errors == []

    def test_unknown_skill(self, engine):
        definition = make_definition(
            steps=[StepDefinition(name="step1", skill_name="nonexistent_skill")]
        )
        errors = engine.validate_definition(definition)
        assert len(errors) == 1
        assert "unknown skill" in errors[0]

    def test_duplicate_step_names(self, engine):
        definition = make_definition(
            steps=[
                StepDefinition(name="step1", skill_name="test_success"),
                StepDefinition(name="step1", skill_name="test_success"),
            ]
        )
        errors = engine.validate_definition(definition)
        assert len(errors) == 1
        assert "unique" in errors[0]

    def test_invalid_transition(self, engine):
        definition = make_definition(
            steps=[StepDefinition(name="step1", skill_name="test_success")],
            transitions=[Transition(from_step="step1", to_step="nonexistent")],
        )
        errors = engine.validate_definition(definition)
        assert len(errors) == 1
        assert "unknown step" in errors[0]


# ============ Execution Tests ============

class TestExecuteWorkflow:
    @pytest.mark.asyncio
    async def test_simple_workflow(self, engine):
        definition = make_definition(
            steps=[
                StepDefinition(name="step1", skill_name="test_success"),
                StepDefinition(name="step2", skill_name="test_success"),
            ],
            transitions=[Transition(from_step="step1", to_step="step2")],
        )
        events = await collect_events(engine, definition)

        types = [e["type"] for e in events]
        assert "started" in types
        assert "step_started" in types
        assert "step_completed" in types
        assert "completed" in types
        assert "error" not in types

        execution = engine.get_execution("exec-1")
        assert execution.status == ExecutionStatus.COMPLETED
        assert len(execution.completed_steps) == 2

    @pytest.mark.asyncio
    async def test_empty_workflow(self, engine):
        definition = make_definition(steps=[])
        events = await collect_events(engine, definition)

        types = [e["type"] for e in events]
        assert "started" in types
        assert "completed" in types


class TestExecuteWithFailure:
    @pytest.mark.asyncio
    async def test_on_failure_stop(self, engine):
        definition = make_definition(
            steps=[
                StepDefinition(name="step1", skill_name="test_success"),
                StepDefinition(
                    name="step2", skill_name="test_fail", on_failure_action="stop"
                ),
                StepDefinition(name="step3", skill_name="test_success"),
            ],
            transitions=[
                Transition(from_step="step1", to_step="step2"),
                Transition(from_step="step2", to_step="step3"),
            ],
        )
        events = await collect_events(engine, definition)

        types = [e["type"] for e in events]
        assert "step_failed" in types
        assert "completed" not in types

        execution = engine.get_execution("exec-1")
        assert execution.status == ExecutionStatus.FAILED
        assert "step1" in execution.completed_steps
        assert "step2" in execution.failed_steps
        assert "step3" not in execution.completed_steps

    @pytest.mark.asyncio
    async def test_on_failure_skip(self, engine):
        definition = make_definition(
            steps=[
                StepDefinition(name="step1", skill_name="test_success"),
                StepDefinition(
                    name="step2", skill_name="test_fail", on_failure_action="skip"
                ),
                StepDefinition(name="step3", skill_name="test_success"),
            ],
            transitions=[
                Transition(from_step="step1", to_step="step2"),
                Transition(from_step="step2", to_step="step3"),
            ],
        )
        events = await collect_events(engine, definition)

        execution = engine.get_execution("exec-1")
        assert execution.status == ExecutionStatus.COMPLETED
        assert "step2" in execution.failed_steps
        assert "step3" in execution.completed_steps

    @pytest.mark.asyncio
    async def test_on_failure_continue(self, engine):
        definition = make_definition(
            steps=[
                StepDefinition(name="step1", skill_name="test_success"),
                StepDefinition(
                    name="step2", skill_name="test_fail", on_failure_action="continue"
                ),
                StepDefinition(name="step3", skill_name="test_success"),
            ],
            transitions=[
                Transition(from_step="step1", to_step="step2"),
                Transition(from_step="step2", to_step="step3"),
            ],
        )
        events = await collect_events(engine, definition)

        execution = engine.get_execution("exec-1")
        assert execution.status == ExecutionStatus.COMPLETED
        assert "step2" in execution.failed_steps
        assert "step3" in execution.completed_steps


class TestExecuteWithRetry:
    @pytest.mark.asyncio
    async def test_retry_succeeds(self, engine):
        CountingSkill.call_count = 0
        definition = make_definition(
            steps=[
                StepDefinition(
                    name="step1",
                    skill_name="test_counting",
                    retry_on_failure=True,
                    max_retries=3,
                ),
            ],
        )
        events = await collect_events(engine, definition)

        types = [e["type"] for e in events]
        assert "step_retry" in types
        assert "step_completed" in types
        assert "completed" in types

        execution = engine.get_execution("exec-1")
        assert execution.status == ExecutionStatus.COMPLETED

    @pytest.mark.asyncio
    async def test_retry_exhausted(self, engine):
        CountingSkill.call_count = 0
        definition = make_definition(
            steps=[
                StepDefinition(
                    name="step1",
                    skill_name="test_counting",
                    retry_on_failure=True,
                    max_retries=1,
                    on_failure_action="stop",
                ),
            ],
        )
        events = await collect_events(engine, definition)

        types = [e["type"] for e in events]
        assert "step_retry" in types
        assert "step_failed" in types

        execution = engine.get_execution("exec-1")
        assert execution.status == ExecutionStatus.FAILED


class TestExecuteWithTimeout:
    @pytest.mark.asyncio
    async def test_step_timeout(self, engine):
        definition = make_definition(
            steps=[
                StepDefinition(
                    name="step1",
                    skill_name="test_slow",
                    timeout=1,
                    retry_on_failure=False,
                    on_failure_action="stop",
                ),
            ],
        )
        events = await collect_events(engine, definition)

        types = [e["type"] for e in events]
        assert "step_timeout" in types

        execution = engine.get_execution("exec-1")
        assert execution.status == ExecutionStatus.FAILED


# ============ Pause/Resume/Cancel Tests ============

class TestPauseResumeCancel:
    @pytest.mark.asyncio
    async def test_cancel(self, engine):
        definition = make_definition(
            steps=[
                StepDefinition(name="step1", skill_name="test_success"),
                StepDefinition(name="step2", skill_name="test_success"),
            ],
            transitions=[Transition(from_step="step1", to_step="step2")],
        )

        # Cancel after first step
        events = []
        step_count = 0
        async for event in engine.execute(
            definition,
            {"user_id": 1, "input_data": {}, "shared_state": {}},
            "exec-cancel",
        ):
            events.append(event)
            if event["type"] == "step_completed":
                step_count += 1
                if step_count == 1:
                    engine.cancel_execution("exec-cancel")

        types = [e["type"] for e in events]
        assert "cancelled" in types

        execution = engine.get_execution("exec-cancel")
        assert execution.status == ExecutionStatus.CANCELLED


# ============ Condition Tests ============

class TestShouldExecuteStep:
    def test_always_condition(self, engine):
        execution = WorkflowExecution(
            "test",
            make_definition(),
            {"user_id": 1, "input_data": {}, "shared_state": {}},
        )
        step = StepDefinition(name="s1", skill_name="test_success", condition=StepCondition.ALWAYS)
        assert engine._should_execute_step(step, execution) is True

    def test_on_success_with_previous_success(self, engine):
        execution = WorkflowExecution(
            "test",
            make_definition(),
            {"user_id": 1, "input_data": {}, "shared_state": {}},
        )
        execution.completed_steps.append("prev")
        step = StepDefinition(name="s1", skill_name="test_success", condition=StepCondition.ON_SUCCESS)
        assert engine._should_execute_step(step, execution) is True

    def test_on_success_without_previous(self, engine):
        execution = WorkflowExecution(
            "test",
            make_definition(),
            {"user_id": 1, "input_data": {}, "shared_state": {}},
        )
        step = StepDefinition(name="s1", skill_name="test_success", condition=StepCondition.ON_SUCCESS)
        assert engine._should_execute_step(step, execution) is False

    def test_on_failure_with_previous_failure(self, engine):
        execution = WorkflowExecution(
            "test",
            make_definition(),
            {"user_id": 1, "input_data": {}, "shared_state": {}},
        )
        execution.failed_steps.append("prev")
        step = StepDefinition(name="s1", skill_name="test_success", condition=StepCondition.ON_FAILURE)
        assert engine._should_execute_step(step, execution) is True

    def test_on_failure_without_failure(self, engine):
        execution = WorkflowExecution(
            "test",
            make_definition(),
            {"user_id": 1, "input_data": {}, "shared_state": {}},
        )
        step = StepDefinition(name="s1", skill_name="test_success", condition=StepCondition.ON_FAILURE)
        assert engine._should_execute_step(step, execution) is False


# ============ Condition Expression Tests ============

class TestEvaluateCondition:
    def _make_context(self, state=None):
        ctx = ExecutionContext(workflow_id="test", execution_id="test")
        if state:
            for k, v in state.items():
                ctx.set_state(k, v)
        return ctx

    def test_eq_condition(self, engine):
        ctx = self._make_context({"status": "active"})
        assert engine._evaluate_condition('state.status == "active"', ctx) is True
        assert engine._evaluate_condition('state.status == "inactive"', ctx) is False

    def test_neq_condition(self, engine):
        ctx = self._make_context({"status": "active"})
        assert engine._evaluate_condition('state.status != "inactive"', ctx) is True
        assert engine._evaluate_condition('state.status != "active"', ctx) is False

    def test_in_condition(self, engine):
        ctx = self._make_context({"role": "admin"})
        assert engine._evaluate_condition('state.role in [admin, user]', ctx) is True
        assert engine._evaluate_condition('state.role in [guest, viewer]', ctx) is False

    def test_contains_condition(self, engine):
        ctx = self._make_context({"message": "hello world"})
        assert engine._evaluate_condition('state.message contains "hello"', ctx) is True
        assert engine._evaluate_condition('state.message contains "goodbye"', ctx) is False

    def test_invalid_expression(self, engine):
        ctx = self._make_context({})
        # Invalid expression should return False, not raise
        assert engine._evaluate_condition("invalid expression !!!", ctx) is False

    def test_missing_key(self, engine):
        ctx = self._make_context({})
        # Missing key should return False gracefully
        assert engine._evaluate_condition('state.nonexistent == "value"', ctx) is False


# ============ Serialization Tests ============

class TestDefinitionSerialization:
    def test_to_from_dict_roundtrip(self):
        original = WorkflowDefinition(
            name="test-workflow",
            description="A test workflow",
            version="2.0.0",
            steps=[
                StepDefinition(
                    name="step1",
                    skill_name="test_success",
                    config={"key": "value"},
                    condition=StepCondition.CUSTOM,
                    condition_expression='state.status == "active"',
                    retry_on_failure=True,
                    max_retries=5,
                    timeout=60,
                    on_failure_action="skip",
                ),
            ],
            transitions=[
                Transition(from_step="step1", to_step="END", condition='state.done == "true"'),
            ],
            variables={"env": "test"},
            metadata={"author": "test"},
        )

        data = original.to_dict()
        restored = WorkflowDefinition.from_dict(data)

        assert restored.name == original.name
        assert restored.description == original.description
        assert restored.version == original.version
        assert len(restored.steps) == 1
        assert restored.steps[0].name == "step1"
        assert restored.steps[0].skill_name == "test_success"
        assert restored.steps[0].config == {"key": "value"}
        assert restored.steps[0].condition == StepCondition.CUSTOM
        assert restored.steps[0].condition_expression == 'state.status == "active"'
        assert restored.steps[0].max_retries == 5
        assert restored.steps[0].timeout == 60
        assert restored.steps[0].on_failure_action == "skip"
        assert len(restored.transitions) == 1
        assert restored.transitions[0].condition == 'state.done == "true"'
        assert restored.variables == {"env": "test"}
        assert restored.metadata == {"author": "test"}


# ============ Callback Tests ============

class TestCallbacks:
    @pytest.mark.asyncio
    async def test_callback_called(self, engine):
        callback_events = []

        async def my_callback(execution):
            callback_events.append(execution.status.value)

        definition = make_definition(
            steps=[StepDefinition(name="step1", skill_name="test_success")],
        )

        engine.register_callback("exec-cb", my_callback)
        events = []
        async for event in engine.execute(
            definition,
            {"user_id": 1, "input_data": {}, "shared_state": {}},
            "exec-cb",
        ):
            events.append(event)

        # Callbacks should have been triggered
        assert len(callback_events) > 0


# ============ Status Persistence Tests ============

class TestStatusPersistence:
    @pytest.mark.asyncio
    async def test_on_status_change_called(self, engine):
        status_calls = []

        def persist(execution):
            status_calls.append({
                "status": execution.status.value,
                "completed": list(execution.completed_steps),
                "failed": list(execution.failed_steps),
            })

        definition = make_definition(
            steps=[
                StepDefinition(name="step1", skill_name="test_success"),
                StepDefinition(name="step2", skill_name="test_success"),
            ],
            transitions=[Transition(from_step="step1", to_step="step2")],
        )

        async for _ in engine.execute(
            definition,
            {"user_id": 1, "input_data": {}, "shared_state": {}},
            "exec-persist",
            on_status_change=persist,
        ):
            pass

        # Should have at least: started(RUNNING), step1 completed, step2 completed, COMPLETED
        statuses = [s["status"] for s in status_calls]
        assert "running" in statuses
        assert "completed" in statuses
        assert len(status_calls[0]["completed"]) <= len(status_calls[-1]["completed"])
