---
name: figma-handoff
description: Use when translating between Figma files and implementation, or when the user wants an AI-assisted design/code handoff.
---
# Figma handoff

## When to use
When the user wants design context from Figma, code from selected frames, or changes made to Figma canvas objects.

## Steps
1. Confirm the specific file/frame and whether the task is read-only, code generation, or writing back to canvas.
2. Read variables, components, auto-layout, and relevant frames as the source of truth; cite the exact design scope.
3. Generate implementation using existing system tokens/components rather than approximations.
4. For writes, stage the proposed change and confirm the target file/permissions before committing.
5. Compare the result against the source frame in the rendered UI; report differences and any unsupported feature.

## Pitfalls
- A Figma MCP connection can have account/seat/permission limits; verify current access.
- Writing to a canvas changes a real design file, do not assume that read permission authorizes edits.
- Keep user files private and avoid including unrelated design data in the handoff.
