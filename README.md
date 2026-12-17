# OpenGL Hourglass Animation

Coursework project built with C++, OpenGL, SDL3, GLM, and ImGui.

## Overview

The application renders five hourglass meshes arranged in a horizontal circle. The entire formation travels back and forth along a parabolic path, and a keyboard-triggered animation smoothly scales each hourglass in place.

## Geometry

Each hourglass consists of two unit-edge square pyramids joined at their apex at the local origin `(0, 0, 0)`.

- Base vertices span `-0.5` to `0.5` along the X and Z axes (base edge length = `1.0`).
- Apex height is set to `SQRT_2 / 2` ($\frac{\sqrt{2}}{2} \approx 0.7071$) along the Y axis so that every slanted edge also has an exact length of `1.0`.
- Data is staged in a `MeshObject<VertexPosColor>` structure on the CPU and uploaded to GPU buffers (`vboID`, `iboID`, `vaoID`) in `InitGeometry()`.

## Transformations & Animation

### 1. Parabolic Path
The center of the ring moves in the XY plane according to:

- $x(t) = 10 \cdot \cos\left(\frac{2\pi}{10} t\right)$ (oscillates between `-10` and `10` with a 10-second period)
- $y(t) = 0.05 \cdot x^2$
- $z(t) = 0$

Stored as `glm::vec3 m_parabolaPos`.

### 2. Circle Formation
Five hourglasses are spaced evenly around a horizontal circle of radius `5.0` in the XZ plane:

- `angle = i * (2 * pi / 5)` for `i` in `0..4`
- `circleOffset = (5.0 * cos(angle), 0.0, 5.0 * sin(angle))`

### 3. Scaling Wave
Triggered by pressing `Space`. The uniform scale factor oscillates between `0.5` and `2.0` with a 10-second period:

- $s(t) = 1.25 - 0.75 \cdot \sin\left(\frac{2\pi}{10} t\right)$

Starting with `-sin` shrinks the hourglasses down to `0.5` first before enlarging to `2.0`.

### 4. Matrix Order
For each hourglass, the model (`world`) matrix is constructed as:

```cpp
glm::mat4 world =
    glm::translate(m_parabolaPos) *
    glm::translate(circleOffset) *
    glm::scale(glm::vec3(m_currentScale));
```

Because matrix multiplication applies right-to-left, each hourglass is scaled around its own local origin before being offset onto the circle and moved along the parabola. The resulting matrix is passed to the vertex shader via `glUniformMatrix4fv(ul("world"), ...)`.

## Controls

- **Space**: Start/reset the periodic scaling animation (blocked from `m_cameraManipulator` to prevent unintended camera movement).
- **F1**: Toggle wireframe / filled polygon rendering mode.
- **Ctrl + F5**: Reload and recompile shaders.
- **Mouse / Camera Keys**: Standard camera orbit and movement handled by `m_cameraManipulator`.

## Shaders

- `Shaders/Vert_PosCol.vert` — transforms vertex positions using `viewProj * world`.
- `Shaders/Frag_PosCol.frag` — outputs interpolated vertex colors.
