"""MCP hints describe each operation, including optional outbound callbacks."""

from mcp.types import ToolAnnotations

READ = ToolAnnotations(readOnlyHint=True, destructiveHint=False, openWorldHint=False)
READ_EXTERNAL = ToolAnnotations(readOnlyHint=True, destructiveHint=False, openWorldHint=True)
CREATE = ToolAnnotations(readOnlyHint=False, destructiveHint=False, openWorldHint=False)
CREATE_EXTERNAL = ToolAnnotations(readOnlyHint=False, destructiveHint=False, openWorldHint=True)
# The operation can deliver results to a caller-supplied webhook.
EXTERNAL_WRITE = ToolAnnotations(readOnlyHint=False, destructiveHint=True, openWorldHint=True)
