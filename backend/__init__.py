"""Backend initialization with Python 3.14 + Pydantic v1.10 compatibility layer."""

import sys

# 1. anyio backwards-compatibility for starlette TestClient
try:
    import anyio
    if not hasattr(anyio, "start_blocking_portal"):
        import anyio.from_thread
        anyio.start_blocking_portal = anyio.from_thread.start_blocking_portal
except ImportError:
    pass

if sys.version_info >= (3, 13):
    import pydantic.main
    import pydantic.typing

    # 2. PEP 649 deferred annotation compatibility in ModelMetaclass
    orig_new = pydantic.main.ModelMetaclass.__new__

    def _compat_metaclass_new(mcls, name, bases, namespace, **kwargs):
        if "__annotations__" not in namespace and "__annotate_func__" in namespace:
            try:
                namespace["__annotations__"] = namespace["__annotate_func__"](1)
            except Exception:
                pass
        return orig_new(mcls, name, bases, namespace, **kwargs)

    pydantic.main.ModelMetaclass.__new__ = _compat_metaclass_new

    # 3. ForwardRef._evaluate keyword-only argument compatibility
    orig_eval = pydantic.typing.evaluate_forwardref

    def _compat_eval_forwardref(type_, globalns, localns):
        try:
            return type_._evaluate(
                globalns, localns, type_params=(), recursive_guard=frozenset()
            )
        except (TypeError, AttributeError):
            try:
                return type_._evaluate(globalns, localns, recursive_guard=frozenset())
            except Exception:
                return orig_eval(type_, globalns, localns)

    pydantic.typing.evaluate_forwardref = _compat_eval_forwardref
