# Godot 4 porting: web/CSS ideas to Godot 4.7 C#

Names checked against the GodotSharp 4.7.2 docs and 4.7 engine source (2026-11-24).


Web/CSS → Godot 4.7 C#. Names were verified against the GodotSharp 4.7.2 XML docs or the 4.7 class reference.

| Web / CSS | Godot 4 C# |
|---|---|
| px at 1080p | With `canvas_items` stretch on the 1920x1080 base, 1 unit is 1 px at 1080p. |
| `font-size`, rem base | `theme.SetFontSize("font_size", "Label", 18)`, `Theme.DefaultFontSize`; project theme in `gui/theme/custom`; one-off: `AddThemeFontSizeOverride("font_size", n)` (overrides beat the Theme, so keep them rare). |
| UI scale / browser zoom | `GetWindow().ContentScaleFactor` (base scale of content); stretch via `ContentScaleMode` / `ContentScaleAspect` (`Window.ContentScaleAspectEnum.Expand`). |
| media queries | Anchors + containers; react to `Control.Resized` or the viewport's `SizeChanged`. |
| `font-weight` | Separate weight files, or a variable font via `FontVariation.VariationOpentype` with a `wght` axis; `VariationEmbolden` is fake bold. |
| `font-variant-numeric: tabular-nums` | `new FontVariation { BaseFont = f, OpentypeFeatures = new Godot.Collections.Dictionary { { "tnum", 1 } } }`. String keys work (the text server converts them with `name_to_tag`). The font must contain `tnum`; project-wide: `FontFile.OpentypeFeatureOverrides`. |
| `letter-spacing` | `FontVariation.SpacingGlyph` (whole px, so -0.02em at 48 px ≈ -1). |
| `line-height` | Label constant `line_spacing`, or `LabelSettings.LineSpacing` (extra px, not a multiplier); `FontVariation.SpacingTop` / `SpacingBottom`. |
| `max-width: 60ch`, wrapping | `AutowrapMode = TextServer.AutowrapMode.WordSmart` + a width from `CustomMinimumSize` or the container. |
| `text-overflow: ellipsis` | `TextOverrunBehavior = TextServer.OverrunBehavior.TrimEllipsis`; `ClipText`, `MaxLinesVisible`. |
| `text-shadow`, text stroke | Label theme `font_outline_color` + `outline_size`, `font_shadow_color` + `shadow_offset_x/y` + `shadow_outline_size`; or `LabelSettings.OutlineSize` / `OutlineColor` / `ShadowSize` / `ShadowColor` / `ShadowOffset`. With MSDF fonts, keep the pixel range at least 2× the outline size. |
| crisp text at any scale | `FontFile.MultichannelSignedDistanceField` (less crisp at small sizes: no hinting). |
| OKLCH tokens | `Color.FromOkHsl(h, s, l, a)` (all 0-1, perceptual); read back with `OkHslH` / `OkHslS` / `OkHslL`. Keep tokens in one static class. |
| contrast check | `c.SrgbToLinear().Luminance` (0.2126/0.7152/0.0722 on linear), then `(L1 + 0.05) / (L2 + 0.05)`. |
| `opacity` | `Modulate.A` (includes children), `SelfModulate` (this node only). |
| background, border, `border-radius` | `StyleBoxFlat`: `BgColor`, `SetBorderWidthAll`, `BorderColor`, `SetCornerRadiusAll`, `CornerDetail` (4-5 below r10, 8-12 below r30), `AntiAliasing`. |
| `padding` | `StyleBox.SetContentMarginAll(px)` / `ContentMarginLeft`…; `MarginContainer` constants `margin_left/top/right/bottom`. |
| `gap` | BoxContainer constant `separation`; GridContainer `h_separation` / `v_separation`. |
| flex / grid | `HBoxContainer`, `VBoxContainer`, `GridContainer`, `FlowContainer`; `SizeFlagsHorizontal = Control.SizeFlags.ExpandFill`; `SizeFlagsStretchRatio`. |
| `position: absolute/fixed` | `SetAnchorsAndOffsetsPreset(Control.LayoutPreset.FullRect)`. Setting anchors alone keeps the old offsets. |
| `overflow: auto`, sticky header | `ScrollContainer`, with the header and Back placed outside it. |
| `box-shadow` | `StyleBoxFlat.ShadowColor`, `ShadowSize` (px), `ShadowOffset`. There is no inset shadow: fake one with a border, `BorderBlend` or a second StyleBox. |
| `outline` + `outline-offset` | `"focus"` StyleBoxFlat with `DrawCenter = false`, a border, and `SetExpandMarginAll(2)`. |
| `:hover` / `:active` / `:disabled` | Button styleboxes `normal` / `hover` / `pressed` / `hover_pressed` / `disabled` + `font_*_color`; `MouseEntered`; `Disabled`. |
| `:focus-visible` | `FocusMode = Control.FocusModeEnum.All` + a `focus` stylebox. Setting `gui/common/show_focus_state_on_pointer_event` defaults to 1 (only text inputs show focus after a mouse click, like browsers). `GrabFocus(true)` focuses without showing it. |
| `tabindex`, focus order | `FocusNeighborTop/Bottom/Left/Right`, `FocusNext` / `FocusPrevious` (NodePaths); set them only where the geometry guess fails. |
| `inert`, focus trap | On the screen beneath: `FocusBehaviorRecursive = Control.FocusBehaviorRecursiveEnum.Disabled` and `MouseBehaviorRecursive = Control.MouseBehaviorRecursiveEnum.Disabled` (4.5+). Disabling input processing doesn't block GUI input. |
| `pointer-events: none` | `MouseFilter = Control.MouseFilterEnum.Ignore`. |
| `cursor` | `MouseDefaultCursorShape`. |
| `z-index` | `CanvasLayer.Layer` (HUD < menus < modal < toasts); within a layer: tree order, `MoveToFront()`, `ZIndex`, `TopLevel`. |
| `transition` | `CreateTween().TweenProperty(n, "modulate:a", 1f, 0.2).SetTrans(Tween.TransitionType.Quart).SetEase(Tween.EaseType.Out)`. |
| easing curves | ease-out-quart / quint / expo = `TransitionType.Quart` / `Quint` / `Expo` + `EaseType.Out`; exits use `EaseType.In`; there-and-back uses `Sine` + `InOut`; overshoot = `Back`; `Spring` and `Elastic` exist. |
| `transition-delay`, stagger | `.SetDelay(i * 0.05)` per tweener, `TweenInterval`, `SetParallel(true)`, `Chain()`. |
| `@keyframes … infinite` | `SetLoops()` (no argument = infinite) or an `AnimationPlayer`. |
| `transform: scale` | `Scale` + `PivotOffset` / `PivotOffsetRatio`. Inside containers use `OffsetTransformEnabled` + `OffsetTransformScale` / `OffsetTransformPosition` (4.7; visual-only by default, so input hits the untransformed rect). |
| `will-change`, layout thrash | Animate `Modulate` / `OffsetTransform*`, not `Size` or `CustomMinimumSize` inside containers. |
| `prefers-reduced-motion` | An in-game setting, seeded from `DisplayServer.AccessibilityShouldReduceAnimation()` (1, 0, or -1 for unknown; Windows and macOS only). |
| `prefers-contrast` | `DisplayServer.AccessibilityShouldIncreaseContrast()`. |
| `aria-live`, `aria-label` | `AccessibilityLive = AccessibilityServer.AccessibilityLiveMode.Polite`; `AccessibilityName`, `AccessibilityDescription`. |
| `title` tooltip | `TooltipText`; the delay is `gui/timers/tooltip_delay_sec` (default 0.5). |
| `setTimeout` | `GetTree().CreateTimer(sec, processAlways, processInPhysics, ignoreTimeScale)`. |
| pause-proof / hit-stop-proof UI | Overlay `ProcessMode = ProcessModeEnum.Always`; `tween.SetPauseMode(Tween.TweenPauseMode.Process)`; `tween.SetIgnoreTimeScale(true)`. |
| `linear-gradient` | `GradientTexture2D` (`Fill`, `FillFrom`, `FillTo`) in a `TextureRect` or `StyleBoxTexture`. |
| `keydown` + `stopPropagation` | `_UnhandledInput` + InputMap actions (`ui_cancel`); `GetViewport().SetInputAsHandled()` so one Escape closes one layer. |

